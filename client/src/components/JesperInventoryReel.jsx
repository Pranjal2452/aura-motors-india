import React, { useRef, useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Star, ArrowUpRight, Gauge, Users } from 'lucide-react';

export default function JesperInventoryReel({
  cars = [],
  onSelectCar,
  onBookNow
}) {
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftState, setScrollLeftState] = useState(0);

  // Compute active card index from scroll position
  const handleScroll = useCallback(() => {
    if (!trackRef.current) return;
    const { scrollLeft, clientWidth } = trackRef.current;
    const cardWidth = clientWidth > 768 ? 480 : clientWidth * 0.85;
    const index = Math.round(scrollLeft / cardWidth);
    setActiveIndex(Math.max(0, Math.min(cars.length - 1, index)));
  }, [cars.length]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  // Jump to specific slide index
  const scrollToSlide = (idx) => {
    if (!trackRef.current) return;
    const targetIdx = Math.max(0, Math.min(cars.length - 1, idx));
    const articles = trackRef.current.querySelectorAll('article');
    if (articles[targetIdx]) {
      articles[targetIdx].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      setActiveIndex(targetIdx);
    }
  };

  const handlePrev = () => {
    scrollToSlide(activeIndex - 1);
  };

  const handleNext = () => {
    scrollToSlide(activeIndex + 1);
  };

  // Mouse Drag / Touch Swipe handlers
  const handleMouseDown = (e) => {
    if (!trackRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - trackRef.current.offsetLeft);
    setScrollLeftState(trackRef.current.scrollLeft);
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !trackRef.current) return;
    e.preventDefault();
    const x = e.pageX - trackRef.current.offsetLeft;
    const walk = (x - startX) * 1.5;
    trackRef.current.scrollLeft = scrollLeftState - walk;
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  if (!cars || cars.length === 0) return null;

  return (
    <div className="relative w-full py-4 select-none group">
      
      {/* 1. VISIBLE PREVIOUS BUTTON (Left side) */}
      {activeIndex > 0 && (
        <button
          type="button"
          onClick={handlePrev}
          className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-30 flex items-center justify-center w-11 h-11 rounded-full bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 shadow-md transition-all transform hover:scale-110 active:scale-95"
          title="Previous Vehicle"
          aria-label="Previous Vehicle"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}

      {/* 2. VISIBLE NEXT BUTTON (Right side) */}
      {activeIndex < cars.length - 1 && (
        <button
          type="button"
          onClick={handleNext}
          className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-30 flex items-center justify-center w-11 h-11 rounded-full bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 shadow-md transition-all transform hover:scale-110 active:scale-95"
          title="Next Vehicle"
          aria-label="Next Vehicle"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}

      {/* 3. HORIZONTAL MOMENTUM REEL TRACK */}
      <div
        ref={trackRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        className={`flex items-center gap-6 overflow-x-auto px-6 sm:px-16 scrollbar-none py-4 scroll-smooth ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{
          scrollSnapType: isDragging ? 'none' : 'x mandatory',
          WebkitOverflowScrolling: 'touch'
        }}
      >
        {cars.map((car, idx) => {
          const isActive = idx === activeIndex;

          return (
            <article
              key={car.id}
              onClick={() => onSelectCar(car)}
              style={{ scrollSnapAlign: 'center' }}
              className={`relative flex-none w-[82vw] sm:w-[480px] rounded-[2rem] bg-white border transition-all duration-300 cursor-pointer overflow-hidden shadow-sm hover:shadow-md ${
                isActive
                  ? 'border-stone-400 scale-[1.01]'
                  : 'border-stone-200 hover:border-stone-300'
              }`}
            >
              
              {/* Card Image Container with Neutral Pastel Background */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f7f4ee] flex items-center justify-center p-4">
                <img
                  src={car.image_url}
                  alt={`${car.make} ${car.model}`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain filter drop-shadow-md group-hover:scale-105 transition-transform duration-500 ease-out"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/cars/thar.jpg';
                  }}
                />

                {/* Top-Left Category Badge */}
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] font-mono font-bold text-stone-700 uppercase tracking-wider border border-stone-200 shadow-sm">
                  {car.category_name}
                </div>

                {/* Top-Right Star Rating Badge */}
                {car.avg_rating > 0 && (
                  <div className="absolute top-4 right-4 bg-amber-50 backdrop-blur-sm px-2.5 py-1 rounded-full text-[11px] font-mono font-bold text-amber-800 flex items-center gap-1 border border-amber-200 shadow-sm">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    <span>{car.avg_rating.toFixed(1)}</span>
                  </div>
                )}

                {/* Indian Registration Plate Tag */}
                <div className="absolute bottom-3 left-4 px-2 py-0.5 rounded bg-white/90 backdrop-blur border border-stone-200 font-mono text-[9px] font-bold text-stone-600 shadow-sm">
                  {car.license_plate || 'IND'}
                </div>
              </div>

              {/* Card Bottom Meta */}
              <div className="p-6 space-y-4">
                
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-bold text-stone-900 hover:text-stone-700 transition-colors tracking-tight leading-tight">
                      {car.make} {car.model}
                    </h3>
                    <span className="text-xs font-mono text-stone-500 mt-0.5 block">
                      {car.year} • {car.transmission} • {car.fuel_type}
                    </span>
                  </div>

                  {/* Circular expand button */}
                  <div className="w-9 h-9 rounded-full bg-stone-100 border border-stone-200 text-stone-700 hover:bg-stone-900 hover:text-white hover:border-stone-900 transition-all flex items-center justify-center shrink-0 shadow-sm">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>

                {/* Specs Pill Strip */}
                <div className="flex items-center gap-4 text-xs font-mono text-stone-600 pt-2 border-t border-stone-100">
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-stone-500" />
                    <span>{car.seats} Seats</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Gauge className="w-3.5 h-3.5 text-stone-500" />
                    <span>{(car.mileage_km || 12000).toLocaleString('en-IN')} km</span>
                  </div>
                </div>

                {/* Pricing & Quick Booking Action */}
                <div className="flex items-baseline justify-between pt-1">
                  <div>
                    <span className="text-[10px] font-mono text-stone-500 block uppercase">Daily Rental</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-black text-stone-900 font-mono">
                        ₹{Number(car.daily_rate).toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs text-stone-500 font-mono">/ day</span>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onBookNow(car);
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-stone-50 bg-stone-900 hover:bg-stone-800 shadow-sm transition-all transform hover:scale-105 active:scale-95"
                  >
                    Reserve Now
                  </button>
                </div>

              </div>

            </article>
          );
        })}
      </div>

      {/* 4. SEGMENTED PROGRESS CAPSULE BAR */}
      <div className="mt-5 flex items-center justify-center gap-2">
        {cars.map((_, idx) => (
          <button
            key={idx}
            onClick={() => scrollToSlide(idx)}
            className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
              idx === activeIndex
                ? 'w-8 bg-stone-800'
                : 'w-2.5 bg-stone-300 hover:bg-stone-400'
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>

      {/* Micro-navigation controls with explicit Next & Prev buttons */}
      <div className="flex items-center justify-center gap-4 mt-3">
        <button
          onClick={handlePrev}
          disabled={activeIndex === 0}
          className={`flex items-center gap-1 text-xs font-mono font-bold px-3 py-1 rounded-lg border transition-colors ${
            activeIndex === 0
              ? 'border-stone-200 text-stone-300 cursor-not-allowed'
              : 'border-stone-300 text-stone-700 hover:bg-stone-100'
          }`}
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>PREV</span>
        </button>

        <span className="text-[11px] font-mono text-stone-500">
          {activeIndex + 1} of {cars.length}
        </span>

        <button
          onClick={handleNext}
          disabled={activeIndex >= cars.length - 1}
          className={`flex items-center gap-1 text-xs font-mono font-bold px-3 py-1 rounded-lg border transition-colors ${
            activeIndex >= cars.length - 1
              ? 'border-stone-200 text-stone-300 cursor-not-allowed'
              : 'border-stone-300 text-stone-700 hover:bg-stone-100'
          }`}
        >
          <span>NEXT</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

    </div>
  );
}
