import React, { useState } from 'react';
import { X, Star, Check, ArrowRight } from 'lucide-react';

export default function JesperCarDetailModal({ car, isOpen, onClose, onBookNow }) {
  if (!isOpen || !car) return null;

  const [selectedDays, setSelectedDays] = useState(3);
  const [selectedColor, setSelectedColor] = useState(0);

  const colorSwatches = [
    { name: 'Factory Spec', hex: '#1c1917' },
    { name: 'Everest White', hex: '#f5f5f4' },
    { name: 'Rage Red / Blaze', hex: '#b91c1c' },
    { name: 'Attitude Black', hex: '#292524' },
    { name: 'Cyber Teal', hex: '#0f766e' }
  ];

  const dailyRate = Number(car.daily_rate);
  const baseTotal = dailyRate * selectedDays;
  const gstAmount = Math.round(baseTotal * 0.18);
  const totalAmount = baseTotal + gstAmount;

  const featuresList = Array.isArray(car.features)
    ? car.features
    : (typeof car.features === 'string' ? JSON.parse(car.features || '[]') : []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-stone-900/40 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      
      <div className="relative w-full max-w-5xl bg-white border border-stone-200 rounded-[2.5rem] shadow-xl overflow-hidden my-auto flex flex-col max-h-[92vh]">
        
        {/* Top Minimalist Header */}
        <div className="flex items-center justify-between px-6 sm:px-10 py-5 border-b border-stone-200 bg-[#faf8f5]">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-stone-100 border border-stone-200 text-stone-700 font-mono text-[10px] font-bold uppercase tracking-widest">
              {car.category_name}
            </span>
            <span className="text-stone-500 font-mono text-xs hidden sm:inline">
              RTO: <strong className="text-stone-800">{car.license_plate || 'MH 02 TH 4444'}</strong>
            </span>
          </div>

          <div className="flex items-center gap-4">
            {car.avg_rating > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-mono font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span>{car.avg_rating.toFixed(1)}</span>
                <span className="text-stone-500 font-normal">({car.total_reviews} reviews)</span>
              </div>
            )}

            <button
              onClick={onClose}
              className="p-2 text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-full transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body Content */}
        <div className="overflow-y-auto px-6 sm:px-10 py-8 space-y-8 flex-1">
          
          {/* Hero Banner: Image & Headline */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-stone-500">
                {car.year} Indian Fleet Edition
              </span>
              <h1 className="text-3xl sm:text-5xl font-black text-stone-900 tracking-tight leading-[1.1]">
                {car.make} <span className="text-stone-700">{car.model}</span>
              </h1>
              <p className="text-sm text-stone-600 font-normal leading-relaxed">
                Engineered for Indian highways, coastal corridors, and mountain passes. Featuring an all-inclusive self-drive package with <strong>zero security deposit</strong>, verified FASTag tolling, and comprehensive bumper-to-bumper insurance.
              </p>

              {/* Color swatches */}
              <div className="pt-2 flex items-center gap-3">
                <span className="text-[11px] font-mono text-stone-500 uppercase tracking-wider">Paint:</span>
                <div className="flex items-center gap-2">
                  {colorSwatches.map((color, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedColor(idx)}
                      className={`w-6 h-6 rounded-full border-2 transition-transform ${
                        selectedColor === idx
                          ? 'scale-125 border-stone-900 shadow-sm'
                          : 'border-stone-300 hover:scale-110'
                      }`}
                      style={{ backgroundColor: color.hex }}
                      title={color.name}
                    />
                  ))}
                </div>
                <span className="text-xs font-mono text-stone-700 font-medium">{colorSwatches[selectedColor].name}</span>
              </div>
            </div>

            {/* Vehicle Showcase Render */}
            <div className="lg:col-span-5 relative flex items-center justify-center p-4 rounded-3xl bg-[#f7f4ee] border border-stone-200">
              <img
                src={car.image_url}
                alt={`${car.make} ${car.model}`}
                referrerPolicy="no-referrer"
                className="w-full max-h-[260px] object-contain drop-shadow-md transition-transform hover:scale-105 duration-300"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/cars/thar.jpg';
                }}
              />
            </div>

          </div>

          {/* Technical Specifications Matrix */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-[#faf8f5] border border-stone-200">
              <span className="text-[10px] font-mono text-stone-500 uppercase block">TRANSMISSION</span>
              <span className="text-sm font-bold text-stone-900 mt-1 block">{car.transmission}</span>
            </div>

            <div className="p-4 rounded-2xl bg-[#faf8f5] border border-stone-200">
              <span className="text-[10px] font-mono text-stone-500 uppercase block">POWERTRAIN</span>
              <span className="text-sm font-bold text-stone-900 mt-1 block">{car.fuel_type}</span>
            </div>

            <div className="p-4 rounded-2xl bg-[#faf8f5] border border-stone-200">
              <span className="text-[10px] font-mono text-stone-500 uppercase block">CAPACITY</span>
              <span className="text-sm font-bold text-stone-900 mt-1 block">{car.seats} Adult Seats</span>
            </div>

            <div className="p-4 rounded-2xl bg-[#faf8f5] border border-stone-200">
              <span className="text-[10px] font-mono text-stone-500 uppercase block">ODOMETER MILEAGE</span>
              <span className="text-sm font-bold text-stone-900 mt-1 block">{(car.mileage_km || 11500).toLocaleString('en-IN')} km</span>
            </div>
          </div>

          {/* Key Features Chips */}
          <div className="space-y-3">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-stone-600 block">
              Flagship Equipment & Features
            </span>
            <div className="flex flex-wrap gap-2">
              {featuresList.map((feat, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-stone-100 border border-stone-200 text-xs font-medium text-stone-800"
                >
                  <Check className="w-3.5 h-3.5 text-stone-600 shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Pricing Calculation Breakdown */}
          <div className="p-6 rounded-3xl bg-[#f7f4ee] border border-stone-200 space-y-4">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-500">
                  Transparent Rental Estimation
                </span>
                <h3 className="text-lg font-bold text-stone-900">Select Trip Duration</h3>
              </div>

              {/* Days selector pill */}
              <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-stone-200 shadow-sm">
                {[1, 3, 5, 7, 14].map((d) => (
                  <button
                    key={d}
                    onClick={() => setSelectedDays(d)}
                    className={`px-3 py-1 text-xs font-mono font-bold rounded-lg transition-all ${
                      selectedDays === d
                        ? 'bg-stone-900 text-stone-50 shadow-sm'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {d} {d === 1 ? 'Day' : 'Days'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
              <div className="space-y-1">
                <span className="text-stone-500">BASE TARIFF ({selectedDays} DAYS)</span>
                <p className="text-sm font-bold text-stone-900">₹{dailyRate.toLocaleString('en-IN')} × {selectedDays} = ₹{baseTotal.toLocaleString('en-IN')}</p>
              </div>

              <div className="space-y-1">
                <span className="text-stone-500">GST (18% SAC 9966)</span>
                <p className="text-sm font-bold text-stone-900">₹{gstAmount.toLocaleString('en-IN')}</p>
              </div>

              <div className="space-y-1">
                <span className="text-stone-500">SECURITY DEPOSIT</span>
                <p className="text-sm font-bold text-emerald-700">₹0 (Zero Deposit Policy)</p>
              </div>
            </div>

          </div>

        </div>

        {/* Bottom Fixed Action Footer */}
        <div className="px-6 sm:px-10 py-5 border-t border-stone-200 bg-[#faf8f5] flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <div className="flex items-baseline gap-2">
            <span className="text-stone-500 text-xs font-mono">ESTIMATED TOTAL:</span>
            <span className="text-2xl sm:text-3xl font-black text-stone-900 font-mono">
              ₹{totalAmount.toLocaleString('en-IN')}
            </span>
            <span className="text-stone-500 text-xs font-mono">({selectedDays} days incl. GST)</span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="flex-1 sm:flex-initial px-5 py-3 rounded-xl border border-stone-300 text-xs font-bold text-stone-700 hover:bg-stone-100 transition-colors"
            >
              Close
            </button>
            <button
              onClick={() => {
                onClose();
                onBookNow(car);
              }}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-50 font-bold text-xs sm:text-sm shadow-sm transition-all transform hover:scale-105 active:scale-95"
            >
              <span>Instant Reserve</span>
              <ArrowRight className="w-4 h-4 text-stone-50" />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
