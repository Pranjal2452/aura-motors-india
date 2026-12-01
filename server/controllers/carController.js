/**
 * Car Fleet Controller
 * Handles car catalog listing, multi-parameter search/filters,
 * date-availability collision check, details retrieval, and admin CRUD.
 */
const { query } = require('../config/db');

// GET /api/cars
async function getCars(req, res, next) {
  try {
    const {
      category,
      search,
      min_price,
      max_price,
      transmission,
      fuel_type,
      seats,
      start_date,
      end_date,
      sort,
      is_active
    } = req.query;

    let sql = `
      SELECT
        c.id,
        c.category_id,
        cat.name AS category_name,
        cat.slug AS category_slug,
        c.make,
        c.model,
        CONCAT(c.make, ' ', c.model) AS car_name,
        c.year,
        c.license_plate,
        c.daily_rate,
        c.seats,
        c.transmission,
        c.fuel_type,
        c.mileage_km,
        c.image_url,
        c.features,
        c.is_active,
        COALESCE(ROUND(AVG(r.rating), 1), 0.0) AS avg_rating,
        COUNT(DISTINCT r.id) AS total_reviews
      FROM cars c
      INNER JOIN categories cat ON c.category_id = cat.id
      LEFT JOIN reviews r ON c.id = r.car_id
      WHERE 1=1
    `;

    const params = [];

    // Filter by active status (default to active for public catalog)
    if (is_active !== undefined) {
      sql += ' AND c.is_active = ?';
      params.push(is_active === 'true' || is_active === '1');
    } else {
      sql += ' AND c.is_active = TRUE';
    }

    // Filter by Category (by slug or ID)
    if (category) {
      if (!isNaN(category)) {
        sql += ' AND c.category_id = ?';
        params.push(parseInt(category, 10));
      } else {
        sql += ' AND cat.slug = ?';
        params.push(category.toLowerCase());
      }
    }

    // Search by Make or Model keyword
    if (search && search.trim() !== '') {
      sql += ' AND (c.make LIKE ? OR c.model LIKE ? OR CONCAT(c.make, " ", c.model) LIKE ?)';
      const keyword = `%${search.trim()}%`;
      params.push(keyword, keyword, keyword);
    }

    // Price range filters
    if (min_price && !isNaN(min_price)) {
      sql += ' AND c.daily_rate >= ?';
      params.push(parseFloat(min_price));
    }
    if (max_price && !isNaN(max_price)) {
      sql += ' AND c.daily_rate <= ?';
      params.push(parseFloat(max_price));
    }

    // Transmission filter
    if (transmission && ['Automatic', 'Manual'].includes(transmission)) {
      sql += ' AND c.transmission = ?';
      params.push(transmission);
    }

    // Fuel Type filter
    if (fuel_type) {
      sql += ' AND c.fuel_type = ?';
      params.push(fuel_type);
    }

    // Minimum Seats filter
    if (seats && !isNaN(seats)) {
      sql += ' AND c.seats >= ?';
      params.push(parseInt(seats, 10));
    }

    // Date Availability Filter: Exclude cars booked during requested interval
    if (start_date && end_date) {
      sql += `
        AND c.id NOT IN (
          SELECT DISTINCT b.car_id
          FROM bookings b
          WHERE b.status IN ('pending', 'confirmed')
            AND (b.start_date <= ? AND b.end_date >= ?)
        )
      `;
      params.push(end_date, start_date);
    }

    sql += ' GROUP BY c.id, cat.name, cat.slug';

    // Sorting
    switch (sort) {
      case 'price_asc':
        sql += ' ORDER BY c.daily_rate ASC';
        break;
      case 'price_desc':
        sql += ' ORDER BY c.daily_rate DESC';
        break;
      case 'rating_desc':
        sql += ' ORDER BY avg_rating DESC, total_reviews DESC';
        break;
      case 'newest':
        sql += ' ORDER BY c.year DESC, c.id DESC';
        break;
      default:
        sql += ' ORDER BY c.id ASC';
        break;
    }

    const cars = await query(sql, params);

    // Parse features if stored as JSON string
    const parsedCars = cars.map(car => ({
      ...car,
      daily_rate: parseFloat(car.daily_rate),
      avg_rating: parseFloat(car.avg_rating),
      features: typeof car.features === 'string' ? JSON.parse(car.features) : car.features
    }));

    res.json({
      success: true,
      count: parsedCars.length,
      data: parsedCars
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/cars/:id
async function getCarById(req, res, next) {
  try {
    const { id } = req.params;

    const cars = await query(
      `SELECT
        c.*,
        cat.name AS category_name,
        cat.slug AS category_slug,
        COALESCE(ROUND(AVG(r.rating), 1), 0.0) AS avg_rating,
        COUNT(DISTINCT r.id) AS total_reviews
      FROM cars c
      INNER JOIN categories cat ON c.category_id = cat.id
      LEFT JOIN reviews r ON c.id = r.car_id
      WHERE c.id = ?
      GROUP BY c.id, cat.name, cat.slug`,
      [id]
    );

    if (cars.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Car not found.'
      });
    }

    const car = cars[0];
    car.daily_rate = parseFloat(car.daily_rate);
    car.avg_rating = parseFloat(car.avg_rating);
    car.features = typeof car.features === 'string' ? JSON.parse(car.features) : car.features;

    // Fetch verified customer reviews for this car
    const reviews = await query(
      `SELECT
        r.id,
        r.rating,
        r.comment,
        r.created_at,
        u.full_name AS customer_name
      FROM reviews r
      INNER JOIN users u ON r.user_id = u.id
      WHERE r.car_id = ?
      ORDER BY r.created_at DESC`,
      [id]
    );

    // Fetch existing confirmed bookings for date-picker disabling
    const bookedRanges = await query(
      `SELECT start_date, end_date
       FROM bookings
       WHERE car_id = ?
         AND status IN ('pending', 'confirmed')
         AND end_date >= CURDATE()
       ORDER BY start_date ASC`,
      [id]
    );

    res.json({
      success: true,
      data: {
        ...car,
        reviews,
        bookedRanges
      }
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/categories
async function getCategories(req, res, next) {
  try {
    const categories = await query(
      `SELECT
        cat.id,
        cat.name,
        cat.slug,
        cat.description,
        COUNT(c.id) AS total_cars
      FROM categories cat
      LEFT JOIN cars c ON cat.id = c.category_id AND c.is_active = TRUE
      GROUP BY cat.id
      ORDER BY cat.id ASC`
    );

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/cars (Admin only)
async function createCar(req, res, next) {
  try {
    const {
      category_id,
      make,
      model,
      year,
      license_plate,
      daily_rate,
      seats,
      transmission,
      fuel_type,
      mileage_km,
      image_url,
      features,
      is_active
    } = req.body;

    if (!category_id || !make || !model || !year || !license_plate || !daily_rate || !image_url) {
      return res.status(400).json({
        success: false,
        error: 'Missing required vehicle fields (make, model, year, plate, daily_rate, category_id, image_url).'
      });
    }

    const jsonFeatures = Array.isArray(features) ? JSON.stringify(features) : (features || null);

    const result = await query(
      `INSERT INTO cars
       (category_id, make, model, year, license_plate, daily_rate, seats, transmission, fuel_type, mileage_km, image_url, features, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        category_id,
        make.trim(),
        model.trim(),
        year,
        license_plate.trim().toUpperCase(),
        daily_rate,
        seats || 5,
        transmission || 'Automatic',
        fuel_type || 'Petrol',
        mileage_km || 0,
        image_url.trim(),
        jsonFeatures,
        is_active !== undefined ? is_active : true
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Vehicle added to fleet successfully.',
      carId: result.insertId
    });
  } catch (error) {
    next(error);
  }
}

// PUT /api/cars/:id (Admin only)
async function updateCar(req, res, next) {
  try {
    const { id } = req.params;
    const {
      category_id,
      make,
      model,
      year,
      license_plate,
      daily_rate,
      seats,
      transmission,
      fuel_type,
      mileage_km,
      image_url,
      features,
      is_active
    } = req.body;

    const jsonFeatures = Array.isArray(features) ? JSON.stringify(features) : (features || null);

    await query(
      `UPDATE cars
       SET category_id = COALESCE(?, category_id),
           make = COALESCE(?, make),
           model = COALESCE(?, model),
           year = COALESCE(?, year),
           license_plate = COALESCE(?, license_plate),
           daily_rate = COALESCE(?, daily_rate),
           seats = COALESCE(?, seats),
           transmission = COALESCE(?, transmission),
           fuel_type = COALESCE(?, fuel_type),
           mileage_km = COALESCE(?, mileage_km),
           image_url = COALESCE(?, image_url),
           features = COALESCE(?, features),
           is_active = COALESCE(?, is_active)
       WHERE id = ?`,
      [
        category_id || null,
        make ? make.trim() : null,
        model ? model.trim() : null,
        year || null,
        license_plate ? license_plate.trim().toUpperCase() : null,
        daily_rate || null,
        seats || null,
        transmission || null,
        fuel_type || null,
        mileage_km || null,
        image_url || null,
        jsonFeatures,
        is_active !== undefined ? is_active : null,
        id
      ]
    );

    res.json({
      success: true,
      message: 'Vehicle details updated successfully.'
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/cars/:id (Admin only)
async function deleteCar(req, res, next) {
  try {
    const { id } = req.params;

    // Check if car has active bookings
    const activeBookings = await query(
      `SELECT id FROM bookings WHERE car_id = ? AND status IN ('pending', 'confirmed')`,
      [id]
    );

    if (activeBookings.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete car: Vehicle currently has active reservations. Consider setting is_active to false instead.'
      });
    }

    await query('DELETE FROM cars WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Vehicle removed from fleet successfully.'
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getCars,
  getCarById,
  getCategories,
  createCar,
  updateCar,
  deleteCar
};
