import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  ShieldCheck,
  DollarSign,
  Car,
  CalendarCheck,
  Users,
  Plus,
  Trash2,
  Edit2,
  Loader2,
  AlertCircle,
  TrendingUp,
  X
} from 'lucide-react';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('fleet');
  const [stats, setStats] = useState(null);
  const [cars, setCars] = useState([]);
  const [categories, setCategories] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [usersList, setUsersList] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Car Modal State (Create or Edit)
  const [carModalOpen, setCarModalOpen] = useState(false);
  const [editingCar, setEditingCar] = useState(null);
  const [carFormData, setCarFormData] = useState({
    make: '',
    model: '',
    year: 2024,
    category_id: 1,
    license_plate: '',
    daily_rate: 2800,
    seats: 5,
    transmission: 'Automatic',
    fuel_type: 'Diesel',
    image_url: '',
    features: 'FASTag, Panoramic Sunroof, ADAS, 360 Camera',
    is_active: true
  });

  const loadAdminData = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, carsRes, catRes, bookingsRes, usersRes] = await Promise.all([
        api.admin.getStats(),
        api.cars.getAll({ is_active: undefined }),
        api.cars.getCategories(),
        api.bookings.getAll(),
        api.admin.getUsers()
      ]);

      if (statsRes.success) setStats(statsRes.data);
      if (carsRes.success) setCars(carsRes.data);
      if (catRes.success) setCategories(catRes.data);
      if (bookingsRes.success) setAllBookings(bookingsRes.data);
      if (usersRes.success) setUsersList(usersRes.data);
    } catch (err) {
      setError(err.message || 'Error fetching admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleOpenCarModal = (car = null) => {
    if (car) {
      setEditingCar(car);
      setCarFormData({
        make: car.make,
        model: car.model,
        year: car.year,
        category_id: car.category_id,
        license_plate: car.license_plate,
        daily_rate: car.daily_rate,
        seats: car.seats,
        transmission: car.transmission,
        fuel_type: car.fuel_type,
        image_url: car.image_url,
        features: Array.isArray(car.features) ? car.features.join(', ') : '',
        is_active: !!car.is_active
      });
    } else {
      setEditingCar(null);
      setCarFormData({
        make: 'Mahindra',
        model: 'Thar ROXX 4x4',
        year: 2024,
        category_id: categories[1]?.id || 2,
        license_plate: 'MH-02-RX-9999',
        daily_rate: 3500,
        seats: 5,
        transmission: 'Automatic',
        fuel_type: 'Diesel',
        image_url: '/cars/thar.jpg',
        features: 'FASTag, Panoramic Sunroof, 4x4 Shift, Harman Kardon',
        is_active: true
      });
    }
    setCarModalOpen(true);
  };

  const handleSaveCar = async (e) => {
    e.preventDefault();
    try {
      const featuresArray = carFormData.features
        ? carFormData.features.split(',').map(s => s.trim()).filter(Boolean)
        : [];

      const payload = {
        ...carFormData,
        daily_rate: parseFloat(carFormData.daily_rate),
        seats: parseInt(carFormData.seats, 10),
        year: parseInt(carFormData.year, 10),
        category_id: parseInt(carFormData.category_id, 10),
        features: featuresArray
      };

      if (editingCar) {
        await api.cars.update(editingCar.id, payload);
        setActionSuccess('Vehicle updated successfully.');
      } else {
        await api.cars.create(payload);
        setActionSuccess('New vehicle added to fleet.');
      }

      setCarModalOpen(false);
      loadAdminData();
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err) {
      alert(err.message || 'Error saving vehicle record.');
    }
  };

  const handleDeleteCar = async (carId) => {
    if (!window.confirm('Are you sure you want to delete this car? This will fail if active bookings exist.')) {
      return;
    }
    try {
      await api.cars.delete(carId);
      setActionSuccess('Vehicle removed from fleet.');
      loadAdminData();
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err) {
      alert(err.message || 'Cannot delete car.');
    }
  };

  const handleUpdateBookingStatus = async (bookingId, newStatus) => {
    try {
      await api.bookings.updateStatus(bookingId, newStatus);
      setActionSuccess(`Booking updated to ${newStatus}.`);
      loadAdminData();
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err) {
      alert(err.message || 'Failed to update status.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 bg-[#faf8f5]">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center font-bold shadow-sm">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold text-stone-500 uppercase tracking-wider">Administration</span>
            <h1 className="text-2xl font-black text-stone-900 tracking-tight">Operations Dashboard</h1>
          </div>
        </div>

        <button
          onClick={() => handleOpenCarModal()}
          className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-stone-50 bg-stone-900 hover:bg-stone-800 rounded-xl shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add Vehicle</span>
        </button>
      </div>

      {actionSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-medium">
          {actionSuccess}
        </div>
      )}
      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-medium">
          {error}
        </div>
      )}

      {/* KPI Cards in INR */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white p-5 rounded-3xl border border-stone-200 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-medium">Gross Revenue (INR)</span>
            <DollarSign className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="text-2xl font-black text-stone-900 font-mono">
            ₹{stats?.totalRevenue ? stats.totalRevenue.toLocaleString('en-IN') : '0'}
          </p>
          <span className="text-[10px] text-emerald-700 font-mono">UPI & Card Settled</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-stone-200 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-medium">Total Bookings</span>
            <CalendarCheck className="w-4 h-4 text-stone-600" />
          </div>
          <p className="text-2xl font-black text-stone-900 font-mono">
            {stats?.bookings?.total_bookings || 0}
          </p>
          <span className="text-[10px] text-stone-500 font-medium">
            {stats?.bookings?.active_bookings || 0} active • {stats?.bookings?.completed_bookings || 0} completed
          </span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-stone-200 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-medium">Active Fleet</span>
            <Car className="w-4 h-4 text-stone-600" />
          </div>
          <p className="text-2xl font-black text-stone-900 font-mono">
            {stats?.fleet?.total_cars || cars.length}
          </p>
          <span className="text-[10px] text-stone-600 font-mono font-medium">
            {stats?.fleet?.active_cars || cars.length} in active service
          </span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-stone-200 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-medium">Registered Users</span>
            <Users className="w-4 h-4 text-amber-700" />
          </div>
          <p className="text-2xl font-black text-stone-900 font-mono">
            {stats?.users?.total_users || usersList.length}
          </p>
          <span className="text-[10px] text-stone-500 font-medium">
            {stats?.users?.total_customers || usersList.length} customer accounts
          </span>
        </div>

      </div>

      {/* Tabs */}
      <div className="border-b border-stone-200 flex items-center gap-6 text-xs font-bold font-mono">
        <button
          onClick={() => setActiveTab('fleet')}
          className={`pb-3 transition-colors ${
            activeTab === 'fleet'
              ? 'text-stone-900 border-b-2 border-stone-900'
              : 'text-stone-400 hover:text-stone-700'
          }`}
        >
          Fleet Inventory ({cars.length})
        </button>
        <button
          onClick={() => setActiveTab('bookings')}
          className={`pb-3 transition-colors ${
            activeTab === 'bookings'
              ? 'text-stone-900 border-b-2 border-stone-900'
              : 'text-stone-400 hover:text-stone-700'
          }`}
        >
          Reservations ({allBookings.length})
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 transition-colors ${
            activeTab === 'users'
              ? 'text-stone-900 border-b-2 border-stone-900'
              : 'text-stone-400 hover:text-stone-700'
          }`}
        >
          User Directory ({usersList.length})
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={`pb-3 transition-colors ${
            activeTab === 'analytics'
              ? 'text-stone-900 border-b-2 border-stone-900'
              : 'text-stone-400 hover:text-stone-700'
          }`}
        >
          Analytics & Reports
        </button>
      </div>

      {/* TAB 1: FLEET MANAGEMENT */}
      {activeTab === 'fleet' && (
        <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#faf8f5] text-stone-600 border-b border-stone-200 font-mono text-[10px] uppercase">
                <tr>
                  <th className="py-3 px-4">Vehicle Model</th>
                  <th className="py-3 px-4">Segment</th>
                  <th className="py-3 px-4">Registration</th>
                  <th className="py-3 px-4">Daily Rate</th>
                  <th className="py-3 px-4">Gear / Seats</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-700">
                {cars.map((car) => (
                  <tr key={car.id} className="hover:bg-[#faf8f5] transition-colors">
                    <td className="py-3 px-4 font-bold text-stone-900 flex items-center gap-2">
                      <img
                        src={car.image_url}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-10 h-7 rounded-lg object-contain bg-[#f7f4ee] border border-stone-200 shrink-0"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = '/cars/thar.jpg';
                        }}
                      />
                      <span>{car.make} {car.model} ({car.year})</span>
                    </td>
                    <td className="py-3 px-4">{car.category_name}</td>
                    <td className="py-3 px-4 font-mono font-bold text-stone-800">{car.license_plate}</td>
                    <td className="py-3 px-4 font-bold font-mono text-stone-900">₹{Number(car.daily_rate).toLocaleString('en-IN')}</td>
                    <td className="py-3 px-4 text-stone-500">{car.transmission} • {car.seats}p</td>
                    <td className="py-3 px-4">
                      {car.is_active ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-stone-500 bg-stone-100 px-2 py-0.5 rounded-lg">
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right space-x-1">
                      <button
                        onClick={() => handleOpenCarModal(car)}
                        className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteCar(car.id)}
                        className="p-1.5 text-stone-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: RESERVATIONS */}
      {activeTab === 'bookings' && (
        <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#faf8f5] text-stone-600 border-b border-stone-200 font-mono text-[10px] uppercase">
                <tr>
                  <th className="py-3 px-4">Booking Code</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Vehicle</th>
                  <th className="py-3 px-4">Rental Dates</th>
                  <th className="py-3 px-4">Total Settled</th>
                  <th className="py-3 px-4">Status & Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-700">
                {allBookings.map((b) => (
                  <tr key={b.booking_id} className="hover:bg-[#faf8f5] transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-stone-900">{b.booking_code}</td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-stone-900">{b.customer_name}</p>
                      <p className="text-[10px] text-stone-500">{b.customer_email}</p>
                    </td>
                    <td className="py-3 px-4 font-medium text-stone-800">{b.car_name}</td>
                    <td className="py-3 px-4 text-stone-600">
                      {b.start_date} → {b.end_date}
                      <span className="block text-[10px] font-mono text-stone-400">{b.total_days} days</span>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-stone-900">₹{Number(b.total_amount).toLocaleString('en-IN')}</td>
                    <td className="py-3 px-4">
                      <select
                        value={b.booking_status}
                        onChange={(e) => handleUpdateBookingStatus(b.booking_id, e.target.value)}
                        className="bg-white border border-stone-300 text-xs font-mono font-bold px-2 py-1 rounded-lg text-stone-800 focus:outline-none"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: USER DIRECTORY */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#faf8f5] text-stone-600 border-b border-stone-200 font-mono text-[10px] uppercase">
                <tr>
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">City / Contact</th>
                  <th className="py-3 px-4 text-center">Reservations</th>
                  <th className="py-3 px-4">Registered</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-700">
                {usersList.map((u) => (
                  <tr key={u.id} className="hover:bg-[#faf8f5] transition-colors">
                    <td className="py-3 px-4 font-mono text-stone-500">#{u.id}</td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-stone-900">{u.full_name}</p>
                      <p className="text-stone-500 text-[10px]">{u.email}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-lg text-[9px] font-mono font-bold uppercase tracking-wider ${
                        u.role === 'admin' ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-stone-100 text-stone-700'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-stone-600 text-[11px]">{u.address || u.phone || 'Mumbai, MH'}</td>
                    <td className="py-3 px-4 text-center font-bold text-stone-900 font-mono">{u.total_bookings || 0}</td>
                    <td className="py-3 px-4 text-stone-500 font-mono text-[10px]">{new Date(u.created_at).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl border border-stone-200 p-6 space-y-4 shadow-sm">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-stone-700" />
              <div>
                <h3 className="font-bold text-sm text-stone-900">Monthly Revenue</h3>
                <p className="text-[10px] font-mono text-stone-500">Monthly revenue breakdown by segment in INR</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#faf8f5] border-b border-stone-200 text-stone-600 text-[10px] font-mono uppercase">
                  <tr>
                    <th className="py-2.5 px-3">Month</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3 text-center">Bookings</th>
                    <th className="py-2.5 px-3 text-right">Revenue (INR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-700">
                  {stats?.monthlyRevenue?.map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-2 px-3 font-mono font-bold text-stone-900">{row.booking_month}</td>
                      <td className="py-2 px-3">{row.category_name}</td>
                      <td className="py-2 px-3 text-center font-mono">{row.successful_bookings}</td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-emerald-700">₹{Number(row.total_revenue).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-stone-200 p-6 space-y-4 shadow-sm">
            <div className="flex items-center gap-2">
              <Car className="w-5 h-5 text-stone-700" />
              <div>
                <h3 className="font-bold text-sm text-stone-900">Popular Models</h3>
                <p className="text-[10px] font-mono text-stone-500">Top vehicles by rental demand</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#faf8f5] border-b border-stone-200 text-stone-600 text-[10px] font-mono uppercase">
                  <tr>
                    <th className="py-2.5 px-3">Car Model</th>
                    <th className="py-2.5 px-3 text-center">Trips</th>
                    <th className="py-2.5 px-3 text-center">Rating</th>
                    <th className="py-2.5 px-3 text-right">Gross Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-700">
                  {stats?.topCars?.map((c, idx) => (
                    <tr key={idx}>
                      <td className="py-2 px-3 font-bold text-stone-900">{c.car_name}</td>
                      <td className="py-2 px-3 text-center font-mono">{c.total_reservations}</td>
                      <td className="py-2 px-3 text-center text-amber-500 font-bold">{c.avg_rating || '5.0'}★</td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-stone-900">₹{Number(c.total_revenue_generated).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Car Modal */}
      {carModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-xl border border-stone-200 overflow-hidden my-8">
            <div className="flex items-center justify-between p-5 border-b border-stone-200 bg-[#faf8f5]">
              <h3 className="font-bold text-base text-stone-900">
                {editingCar ? `Edit ${editingCar.make} ${editingCar.model}` : 'Add New Vehicle'}
              </h3>
              <button onClick={() => setCarModalOpen(false)} className="p-1.5 text-stone-400 hover:text-stone-900">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCar} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Make</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mahindra, Tata, Toyota"
                    value={carFormData.make}
                    onChange={(e) => setCarFormData({ ...carFormData, make: e.target.value })}
                    className="w-full px-3 py-2 bg-[#faf8f5] border border-stone-300 rounded-xl text-stone-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Model</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Thar 4x4, Fortuner, Nexon EV"
                    value={carFormData.model}
                    onChange={(e) => setCarFormData({ ...carFormData, model: e.target.value })}
                    className="w-full px-3 py-2 bg-[#faf8f5] border border-stone-300 rounded-xl text-stone-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Segment</label>
                  <select
                    value={carFormData.category_id}
                    onChange={(e) => setCarFormData({ ...carFormData, category_id: e.target.value })}
                    className="w-full px-2.5 py-2 bg-[#faf8f5] border border-stone-300 rounded-xl text-stone-900"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Year</label>
                  <input
                    type="number"
                    min="2018"
                    max="2030"
                    required
                    value={carFormData.year}
                    onChange={(e) => setCarFormData({ ...carFormData, year: e.target.value })}
                    className="w-full px-3 py-2 bg-[#faf8f5] border border-stone-300 rounded-xl text-stone-900"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Registration (RTO)</label>
                  <input
                    type="text"
                    required
                    placeholder="MH-02-CB-1234"
                    value={carFormData.license_plate}
                    onChange={(e) => setCarFormData({ ...carFormData, license_plate: e.target.value })}
                    className="w-full px-3 py-2 bg-[#faf8f5] border border-stone-300 rounded-xl text-stone-900 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Daily Rate (INR)</label>
                  <input
                    type="number"
                    step="100"
                    required
                    value={carFormData.daily_rate}
                    onChange={(e) => setCarFormData({ ...carFormData, daily_rate: e.target.value })}
                    className="w-full px-3 py-2 bg-[#faf8f5] border border-stone-300 rounded-xl text-stone-900 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Gearbox</label>
                  <select
                    value={carFormData.transmission}
                    onChange={(e) => setCarFormData({ ...carFormData, transmission: e.target.value })}
                    className="w-full px-2.5 py-2 bg-[#faf8f5] border border-stone-300 rounded-xl text-stone-900"
                  >
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Fuel</label>
                  <select
                    value={carFormData.fuel_type}
                    onChange={(e) => setCarFormData({ ...carFormData, fuel_type: e.target.value })}
                    className="w-full px-2.5 py-2 bg-[#faf8f5] border border-stone-300 rounded-xl text-stone-900"
                  >
                    <option value="Diesel">Diesel</option>
                    <option value="Petrol">Petrol</option>
                    <option value="Electric">Electric</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">Image URL</label>
                <input
                  type="text"
                  required
                  value={carFormData.image_url}
                  onChange={(e) => setCarFormData({ ...carFormData, image_url: e.target.value })}
                  className="w-full px-3 py-2 bg-[#faf8f5] border border-stone-300 rounded-xl text-stone-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">Features (comma separated)</label>
                <input
                  type="text"
                  value={carFormData.features}
                  onChange={(e) => setCarFormData({ ...carFormData, features: e.target.value })}
                  className="w-full px-3 py-2 bg-[#faf8f5] border border-stone-300 rounded-xl text-stone-900"
                />
              </div>

              <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCarModalOpen(false)}
                  className="px-4 py-2 border border-stone-300 rounded-xl text-stone-600 hover:text-stone-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-stone-900 hover:bg-stone-800 text-stone-50 font-bold rounded-xl shadow-sm"
                >
                  {editingCar ? 'Update Model' : 'Save Vehicle'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
