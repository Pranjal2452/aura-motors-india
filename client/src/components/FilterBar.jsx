import React, { useState } from 'react';
import { Search, Calendar, SlidersHorizontal, RotateCcw } from 'lucide-react';

export default function FilterBar({
  categories = [],
  filters,
  onFilterChange,
  onResetFilters
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleInputChange = (field, value) => {
    onFilterChange({ ...filters, [field]: value });
  };

  const hasActiveFilters = 
    filters.search || 
    filters.category || 
    filters.start_date || 
    filters.end_date || 
    filters.transmission || 
    filters.seats || 
    (filters.max_price && filters.max_price < 10000);

  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-4">
      
      {/* Top Search & Category Pills */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
        
        {/* Search input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search Thar, Fortuner, Nexon EV, Creta, City, Scorpio..."
            value={filters.search || ''}
            onChange={(e) => handleInputChange('search', e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#faf8f5] border border-stone-300 rounded-xl text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-1 focus:ring-stone-400 transition-all"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
          <button
            onClick={() => handleInputChange('category', '')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              !filters.category
                ? 'bg-stone-900 text-stone-50 shadow-sm'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200 border border-stone-200'
            }`}
          >
            All Indian Fleet
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleInputChange('category', cat.slug)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                filters.category === cat.slug
                  ? 'bg-stone-900 text-stone-50 shadow-sm'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200 border border-stone-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Advanced Filters Toggle & Reset */}
        <div className="flex items-center gap-2 self-end lg:self-auto">
          {hasActiveFilters && (
            <button
              onClick={onResetFilters}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-rose-700 hover:bg-rose-50 rounded-xl transition-colors font-medium border border-rose-200"
              title="Reset all filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}

          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              showAdvanced || hasActiveFilters
                ? 'bg-stone-900 text-stone-50 border-stone-900 shadow-sm'
                : 'bg-stone-100 text-stone-700 border-stone-200 hover:bg-stone-200'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
          </button>
        </div>

      </div>

      {/* Advanced Filter Drawer */}
      {showAdvanced && (
        <div className="pt-4 border-t border-stone-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          
          {/* Pickup Date */}
          <div>
            <label className="block font-semibold text-stone-700 mb-1 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-stone-500" />
              <span>Available From (Date)</span>
            </label>
            <input
              type="date"
              value={filters.start_date || ''}
              onChange={(e) => handleInputChange('start_date', e.target.value)}
              className="w-full px-3 py-2 bg-[#faf8f5] border border-stone-300 rounded-xl text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400"
            />
          </div>

          {/* Return Date */}
          <div>
            <label className="block font-semibold text-stone-700 mb-1 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-stone-500" />
              <span>Available Until (Date)</span>
            </label>
            <input
              type="date"
              min={filters.start_date || ''}
              value={filters.end_date || ''}
              onChange={(e) => handleInputChange('end_date', e.target.value)}
              className="w-full px-3 py-2 bg-[#faf8f5] border border-stone-300 rounded-xl text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400"
            />
          </div>

          {/* Transmission & Minimum Seats */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Gearbox</label>
              <select
                value={filters.transmission || ''}
                onChange={(e) => handleInputChange('transmission', e.target.value)}
                className="w-full px-2.5 py-2 bg-[#faf8f5] border border-stone-300 rounded-xl text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400"
              >
                <option value="">Any</option>
                <option value="Automatic">Automatic</option>
                <option value="Manual">Manual</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1">Seats</label>
              <select
                value={filters.seats || ''}
                onChange={(e) => handleInputChange('seats', e.target.value)}
                className="w-full px-2.5 py-2 bg-[#faf8f5] border border-stone-300 rounded-xl text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400"
              >
                <option value="">Any</option>
                <option value="4">4+ seats</option>
                <option value="5">5+ seats</option>
                <option value="7">7+ seats</option>
              </select>
            </div>
          </div>

          {/* Max Daily Rate Slider in INR */}
          <div>
            <div className="flex items-center justify-between font-semibold text-stone-700 mb-1">
              <span>Max Daily Rate</span>
              <span className="font-bold text-stone-900 font-mono">₹{(filters.max_price || 10000).toLocaleString('en-IN')}/day</span>
            </div>
            <input
              type="range"
              min="1000"
              max="10000"
              step="500"
              value={filters.max_price || 10000}
              onChange={(e) => handleInputChange('max_price', e.target.value)}
              className="w-full accent-stone-900 cursor-pointer"
            />
          </div>

        </div>
      )}

    </div>
  );
}
