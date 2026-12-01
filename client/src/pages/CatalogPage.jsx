import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import FilterBar from '../components/FilterBar';
import CarCard from '../components/CarCard';
import { Car, AlertCircle, ArrowUpDown, Sparkles } from 'lucide-react';

export default function CatalogPage({
  initialFilters = {},
  onSelectCar,
  onBookNow
}) {
  const [cars, setCars] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await api.cars.getCategories();
        if (res.success) setCategories(res.data);
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    }
    loadCategories();
  }, []);

  useEffect(() => {
    let isMounted = true;
    async function loadCars() {
      setLoading(true);
      setError('');
      try {
        const res = await api.cars.getAll(filters);
        if (isMounted) {
          if (res.success) {
            setCars(res.data);
          } else {
            setError(res.error || 'Failed to fetch vehicles.');
          }
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Error connecting to fleet catalog.');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    const timer = setTimeout(() => {
      loadCars();
    }, 120);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [filters]);

  const handleResetFilters = () => {
    setFilters({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 bg-[#faf8f5]">
      
      {/* Title & Sorting */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-stone-500 font-mono text-xs font-bold uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Pan-India Self Drive Lineup</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">Available Indian Fleet</h1>
          <p className="text-xs text-stone-500 mt-1">
            Real-time availability across Mumbai, Bengaluru, Delhi NCR, Goa, Pune & Hyderabad.
          </p>
        </div>

        {/* Sort selector */}
        <div className="flex items-center gap-2 self-start sm:self-auto bg-white px-3 py-1.5 rounded-xl border border-stone-200 shadow-sm">
          <ArrowUpDown className="w-3.5 h-3.5 text-stone-500" />
          <span className="text-xs font-medium text-stone-500">Sort:</span>
          <select
            value={filters.sort || ''}
            onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
            className="bg-transparent text-xs font-bold text-stone-800 focus:outline-none cursor-pointer"
          >
            <option value="">Recommended</option>
            <option value="price_asc">Price: Low to High (INR)</option>
            <option value="price_desc">Price: High to Low (INR)</option>
            <option value="rating_desc">Highest Rated</option>
            <option value="newest">Newest Year</option>
          </select>
        </div>
      </div>

      {/* Filter Component */}
      <FilterBar
        categories={categories}
        filters={filters}
        onFilterChange={setFilters}
        onResetFilters={handleResetFilters}
      />

      {/* Status summary */}
      <div className="flex items-center justify-between text-xs text-stone-500 font-mono px-1">
        <span>
          Showing <strong className="text-stone-900 font-bold">{cars.length}</strong> vehicles
          {filters.start_date && filters.end_date && ` verified for ${filters.start_date} to ${filters.end_date}`}
        </span>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
          <button
            onClick={() => setFilters({ ...filters })}
            className="px-3 py-1 bg-white border border-rose-300 rounded-lg text-xs font-bold hover:bg-stone-50 text-stone-800 shadow-sm"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3 animate-pulse shadow-sm">
              <div className="aspect-[16/10] bg-[#f7f4ee] rounded-xl"></div>
              <div className="h-4 bg-stone-200 rounded w-3/4"></div>
              <div className="h-3 bg-stone-200 rounded w-1/2"></div>
              <div className="h-8 bg-stone-200 rounded mt-4"></div>
            </div>
          ))}
        </div>
      ) : cars.length === 0 ? (
        /* Empty State */
        <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center max-w-md mx-auto my-12 space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-stone-100 border border-stone-200 flex items-center justify-center mx-auto text-stone-700">
            <Car className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-base text-stone-900">No Vehicles Match Filters</h3>
            <p className="text-xs text-stone-500 mt-1">
              Try adjusting your daily budget range, category, or trip dates.
            </p>
          </div>
          <button
            onClick={handleResetFilters}
            className="px-4 py-2 text-xs font-bold text-stone-50 bg-stone-900 hover:bg-stone-800 rounded-xl shadow-sm transition-all"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        /* Cars Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {cars.map((car) => (
            <CarCard
              key={car.id}
              car={car}
              onSelectCar={onSelectCar}
              onBookNow={onBookNow}
            />
          ))}
        </div>
      )}

    </div>
  );
}
