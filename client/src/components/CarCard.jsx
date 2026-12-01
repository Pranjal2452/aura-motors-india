import React, { useState, useRef } from 'react';
import { Users, Fuel, Gauge, Star, ArrowRight } from 'lucide-react';

export default function CarCard({ car, onSelectCar, onBookNow }) {
  const {
    id,
    make,
    model,
    year,
    category_name,
    daily_rate,
    seats,
    transmission,
    fuel_type,
    image_url,
    license_plate,
    avg_rating,
    total_reviews
  } = car;

  const cardRef = useRef(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);

  // Subtle tilt on mouse movement
  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const degX = ((y - centerY) / centerY) * -5;
    const degY = ((x - centerX) / centerX) * 5;
    setRotateX(degX);
    setRotateY(degY);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  const formattedRate = Number(daily_rate).toLocaleString('en-IN');

  return (
    <div style={{ perspective: 1000 }} className="group transition-transform duration-200 ease-out">
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1, 1, 1)`,
          transformStyle: 'preserve-3d',
          transition: 'transform 0.15s ease-out'
        }}
        className="relative bg-white rounded-2xl border border-stone-200 hover:border-stone-300 hover:shadow-md shadow-sm overflow-hidden flex flex-col justify-between transition-all duration-200"
      >
        {/* Vehicle Image Container */}
        <div
          className="relative aspect-[16/10] bg-[#f7f4ee] overflow-hidden cursor-pointer flex items-center justify-center p-3"
          onClick={() => onSelectCar(id)}
        >
          <img
            src={image_url}
            alt={`${make} ${model}`}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = '/cars/thar.jpg';
            }}
          />

          {/* Category Pill */}
          <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-lg text-[10px] font-bold text-stone-700 tracking-wider uppercase border border-stone-200 shadow-sm">
            {category_name}
          </div>

          {/* Star Rating Badge */}
          {avg_rating > 0 && (
            <div className="absolute top-3 right-3 bg-amber-50 backdrop-blur-sm px-2.5 py-1 rounded-lg text-[11px] font-bold text-amber-800 flex items-center gap-1 border border-amber-200 shadow-sm">
              <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
              <span>{avg_rating.toFixed(1)}</span>
              <span className="text-stone-400 font-normal text-[10px]">({total_reviews})</span>
            </div>
          )}

          {/* Indian Registration Plate Tag */}
          <div className="absolute bottom-2.5 left-3 px-2 py-0.5 rounded bg-white/90 backdrop-blur border border-stone-200 font-mono text-[10px] font-bold text-stone-600 shadow-sm">
            {license_plate || 'IND'}
          </div>
        </div>

        {/* Card Body Details */}
        <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h3
                onClick={() => onSelectCar(id)}
                className="font-bold text-base text-stone-900 hover:text-stone-700 transition-colors cursor-pointer tracking-tight"
              >
                {make} {model}
              </h3>
              <span className="text-[11px] font-mono text-stone-500">{year}</span>
            </div>

            {/* Specifications Chips */}
            <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-stone-100 text-stone-600 text-xs">
              <div className="flex items-center gap-1.5" title="Seating Capacity">
                <Users className="w-3.5 h-3.5 text-stone-500" />
                <span className="text-[11px] font-medium">{seats} Seats</span>
              </div>
              <div className="flex items-center gap-1.5" title="Gearbox">
                <Gauge className="w-3.5 h-3.5 text-stone-500" />
                <span className="text-[11px] font-medium truncate">{transmission}</span>
              </div>
              <div className="flex items-center gap-1.5" title="Fuel / Powertrain">
                <Fuel className="w-3.5 h-3.5 text-stone-500" />
                <span className="text-[11px] font-medium truncate">{fuel_type}</span>
              </div>
            </div>
          </div>

          {/* Pricing & Call to Actions */}
          <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-bold text-stone-900 font-mono tracking-tight">
                  ₹{formattedRate}
                </span>
                <span className="text-[10px] text-stone-500 font-medium">/ day</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onSelectCar(id)}
                className="px-3 py-1.5 text-xs font-semibold text-stone-700 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors border border-stone-200"
              >
                Specs
              </button>

              <button
                onClick={() => onBookNow(car)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-stone-50 bg-stone-900 hover:bg-stone-800 rounded-xl shadow-sm transition-all transform hover:scale-105 active:scale-95"
              >
                <span>Book</span>
                <ArrowRight className="w-3 h-3 text-stone-50" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
