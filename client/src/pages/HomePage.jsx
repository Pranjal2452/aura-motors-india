import React, { useState } from 'react';
import { ArrowRight, ShieldCheck, Zap, Sparkles, Car, MapPin, Flame, LayoutGrid } from 'lucide-react';
import Hero3DCanvas from '../components/Hero3DCanvas';
import CarCard from '../components/CarCard';
import JesperInventoryReel from '../components/JesperInventoryReel';
import JesperCarDetailModal from '../components/JesperCarDetailModal';

export default function HomePage({
  featuredCars = [],
  categories = [],
  navigate,
  onSelectCar,
  onBookNow
}) {
  const [selectedJesperCar, setSelectedJesperCar] = useState(null);
  const [inventoryViewMode, setInventoryViewMode] = useState('reel'); // 'reel' or 'grid'

  const indianHubs = [
    { city: 'Mumbai', hub: 'BKC & T2 International Airport', cars: 'Thar, Fortuner, XUV700' },
    { city: 'Bengaluru', hub: 'Indiranagar 100ft & Kempegowda Airport', cars: 'Nexon.ev, Creta, BMW' },
    { city: 'Delhi NCR', hub: 'Aerocity Terminal 3 & Cyber City', cars: 'Fortuner, Verna, Harrier' },
    { city: 'Goa', hub: 'Dabolim & Mopa Airport / Candolim', cars: 'Thar Open Top, Swift, Slavia' }
  ];

  const handleCardClick = (carOrId) => {
    if (typeof carOrId === 'object' && carOrId !== null) {
      setSelectedJesperCar(carOrId);
    } else {
      const found = featuredCars.find((c) => c.id === carOrId);
      setSelectedJesperCar(found || null);
    }
  };

  return (
    <div className="space-y-16 pb-20 overflow-hidden bg-[#faf8f5]">
      
      {/* 1. Header & Inventory Carousel / Grid */}
      <section className="pt-6 sm:pt-10 px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto space-y-6">
        
        {/* Top Editorial Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 pb-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-stone-500 font-mono text-[11px] font-bold uppercase tracking-widest">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>AURA MOTORS / PAN-INDIA FLEET</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-stone-900 tracking-tight">
              Self-Drive Rental Inventory
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 max-w-xl font-normal">
              Browse our curated collection of Indian SUVs, 4x4s, sedans, and luxury vehicles with upfront pricing.
            </p>
          </div>

          {/* View Mode Switcher (Featured Reel vs Full Grid) */}
          <div className="flex items-center gap-2 self-start md:self-auto bg-stone-100 p-1.5 rounded-2xl border border-stone-200">
            <button
              onClick={() => setInventoryViewMode('reel')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono font-bold tracking-wider transition-all ${
                inventoryViewMode === 'reel'
                  ? 'bg-stone-900 text-stone-50 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <span>Featured Carousel</span>
            </button>

            <button
              onClick={() => setInventoryViewMode('grid')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono font-bold tracking-wider transition-all ${
                inventoryViewMode === 'grid'
                  ? 'bg-stone-900 text-stone-50 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Full Grid</span>
            </button>
          </div>
        </div>

        {/* Dynamic Inventory Display: Reel vs Grid */}
        {inventoryViewMode === 'reel' ? (
          <JesperInventoryReel
            cars={featuredCars}
            onSelectCar={handleCardClick}
            onBookNow={onBookNow}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pt-4">
            {featuredCars.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                onSelectCar={() => handleCardClick(car)}
                onBookNow={onBookNow}
              />
            ))}
          </div>
        )}

      </section>

      {/* 2. 3D Interactive Showroom */}
      <section className="relative pt-4 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
        
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-stone-200 text-xs font-semibold text-stone-700 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-stone-600" />
            <span>3D INTERACTIVE SHOWROOM</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-stone-900 tracking-tight leading-tight">
            Explore iconic Indian <span className="text-stone-800 underline decoration-stone-300">4x4s, EVs & Luxury</span> in 3D.
          </h2>

          <p className="text-xs sm:text-sm text-stone-600 max-w-2xl mx-auto font-normal leading-relaxed">
            Orbit 360°, preview factory paint options, test audio acoustics, and inspect specifications before booking.
          </p>
        </div>

        {/* Three.js Interactive Stage */}
        <Hero3DCanvas onExplore={() => navigate('catalog')} onSelectCar={handleCardClick} />

      </section>

      {/* 3. Indian Pickup Hubs Strip */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {indianHubs.map((hub, idx) => (
            <div
              key={idx}
              onClick={() => navigate('catalog')}
              className="p-5 rounded-2xl bg-white border border-stone-200 hover:border-stone-300 hover:shadow-md transition-all duration-200 cursor-pointer group shadow-sm"
            >
              <div className="flex items-center gap-2 text-stone-500 mb-2 font-mono text-xs font-bold uppercase">
                <MapPin className="w-4 h-4 text-stone-600" />
                <span>{hub.city} Hub</span>
              </div>
              <h3 className="font-bold text-sm text-stone-900 group-hover:text-stone-700 transition-colors">{hub.hub}</h3>
              <p className="text-[11px] text-stone-500 mt-1">Available: {hub.cars}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Category Matrix */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="p-8 sm:p-12 rounded-3xl bg-white border border-stone-200 space-y-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-mono font-bold text-stone-500 uppercase tracking-wider">Fleet Segmentation</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight mt-1">Built for Indian Terrains</h2>
            </div>
            <button
              onClick={() => navigate('catalog')}
              className="text-xs font-bold text-stone-700 hover:text-stone-950 hover:underline"
            >
              See all segments →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {categories.map((cat) => (
              <div
                key={cat.id}
                onClick={() => navigate('catalog', { category: cat.slug })}
                className="p-5 rounded-2xl bg-[#f7f4ee] border border-stone-200 hover:border-stone-300 hover:shadow-sm cursor-pointer transition-all duration-200 group"
              >
                <div className="w-10 h-10 rounded-xl bg-white border border-stone-200 flex items-center justify-center text-stone-700 mb-3 shadow-sm">
                  <Car className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-stone-900 group-hover:text-stone-700 transition-colors">{cat.name}</h3>
                <p className="text-[11px] text-stone-500 mt-1 line-clamp-2 leading-relaxed">{cat.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Key Highlights */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="p-6 rounded-2xl bg-white border border-stone-200 space-y-3 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-700">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-stone-900">Instant UPI & FASTag Ready</h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Pay seamlessly via UPI (GPay, PhonePe, Paytm) or Cards. Every car comes equipped with activated FASTag for frictionless toll plazas on Indian expressways.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-stone-200 space-y-3 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-700">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-stone-900">Guaranteed Availability</h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Our real-time fleet management system ensures your reserved vehicle is thoroughly inspected, sanitized, and ready at your chosen pickup hub.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-stone-200 space-y-3 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-700">
              <Flame className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-stone-900">All-Terrain & Mountain Ready</h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              True 4x4 low-ratio gearing on our Mahindra Thar and Toyota Fortuner fleet for Leh-Ladakh, Spiti, and Western Ghats drives.
            </p>
          </div>

        </div>
      </section>

      {/* Editorial Car Detail Modal */}
      <JesperCarDetailModal
        car={selectedJesperCar}
        isOpen={Boolean(selectedJesperCar)}
        onClose={() => setSelectedJesperCar(null)}
        onBookNow={onBookNow}
      />

    </div>
  );
}
