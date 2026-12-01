import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { ChevronLeft, ChevronRight, Star, ArrowUpRight, X, SlidersHorizontal, Search, Printer, LogOut } from 'lucide-react';
import JesperCarDetailModal from './JesperCarDetailModal';
import InvoiceModal from './InvoiceModal';
import { api } from '../services/api';

export default function JesperShowroomView({
  cars = [],
  categories = [],
  navigate,
  onBookNow
}) {
  const { user, isAdmin, isAuthenticated, login, logout } = useAuth();

  // Navigation mode ('featured' reel or 'full' index)
  const [viewMode, setViewMode] = useState('featured');
  const [selectedCar, setSelectedCar] = useState(null);
  const [hoveredCar, setHoveredCar] = useState(null);

  // Active slide index
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftState, setScrollLeftState] = useState(0);

  // Drawers
  const [profileDrawerOpen, setProfileDrawerOpen] = useState(false);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedTransmission, setSelectedTransmission] = useState('');
  const [maxPrice, setMaxPrice] = useState(10000);

  // Bookings list for Profile drawer
  const [myBookings, setMyBookings] = useState([]);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  // Filtered cars list
  const filteredCars = cars.filter((c) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (!c.make.toLowerCase().includes(q) && !c.model.toLowerCase().includes(q)) return false;
    }
    if (selectedCategory && c.category_slug !== selectedCategory.toLowerCase()) return false;
    if (selectedTransmission && c.transmission !== selectedTransmission) return false;
    if (c.daily_rate > maxPrice) return false;
    return true;
  });

  // Calculate active index on scroll
  const handleScroll = useCallback(() => {
    if (!trackRef.current) return;
    const { scrollLeft, clientWidth } = trackRef.current;
    const cardWidth = clientWidth > 768 ? 540 : clientWidth * 0.85;
    const index = Math.round(scrollLeft / cardWidth);
    setActiveIndex(Math.max(0, Math.min(filteredCars.length - 1, index)));
  }, [filteredCars.length]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  // Reliable Prev / Next slide navigation using element.scrollIntoView
  const scrollToSlide = (idx) => {
    if (!trackRef.current) return;
    const targetIdx = Math.max(0, Math.min(filteredCars.length - 1, idx));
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
    const walk = (x - startX) * 1.6;
    trackRef.current.scrollLeft = scrollLeftState - walk;
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  // Load user bookings when opening profile drawer
  const fetchMyBookings = async () => {
    try {
      const res = await api.bookings.getMy();
      if (res.success) setMyBookings(res.data);
    } catch {}
  };

  useEffect(() => {
    if (profileDrawerOpen && isAuthenticated) {
      fetchMyBookings();
    }
  }, [profileDrawerOpen, isAuthenticated]);

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Cancel this reservation? A full refund will be credited to your account.')) return;
    try {
      await api.bookings.cancel(bookingId, 'Driver request');
      fetchMyBookings();
    } catch {}
  };

  return (
    <div className="fixed inset-0 h-screen w-screen overflow-hidden bg-[#faf8f5] text-stone-800 select-none font-sans">
      
      {/* Subtle warm ambient backdrop */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[60vh] bg-gradient-to-tr from-stone-200/40 via-amber-100/30 to-transparent blur-[120px] pointer-events-none rounded-full" />

      {/* ====================================================================== */}
      {/* 1. FIXED 4-CORNER HUD INTERFACE */}
      {/* ====================================================================== */}
      <div className="pointer-events-none fixed inset-0 z-40 flex flex-col justify-between p-5 sm:p-10 text-stone-800">
        
        {/* TOP ROW */}
        <div className="flex items-start justify-between">
          
          {/* Top-Left: Brand Identity */}
          <div className="pointer-events-auto">
            <button
              onClick={() => { setViewMode('featured'); }}
              className="text-left group cursor-pointer"
            >
              <span className="text-sm sm:text-base font-mono font-black tracking-widest uppercase block text-stone-900 group-hover:text-stone-600 transition-colors">
                AURA MOTORS <span className="text-stone-400">/</span> FLEET
              </span>
              <span className="text-[10px] font-mono text-stone-500 tracking-wider block mt-0.5">
                MUMBAI • BENGALURU • DELHI • GOA
              </span>
            </button>
          </div>

          {/* Top-Right: Driver Hub (Profile & Auth) + Admin */}
          <div className="pointer-events-auto flex items-center gap-3">
            <button
              onClick={() => setProfileDrawerOpen(true)}
              className="px-3.5 py-1.5 rounded-full border border-stone-300 hover:border-stone-500 text-xs font-mono font-bold uppercase tracking-wider text-stone-700 hover:text-stone-900 transition-all bg-white/80 backdrop-blur-md shadow-sm cursor-pointer"
            >
              {isAuthenticated ? `DRIVER (${user?.full_name?.split(' ')[0]})` : 'DRIVER HUB / SIGN IN'}
            </button>

            {isAdmin && (
              <button
                onClick={() => navigate('admin')}
                className="px-3 py-1.5 rounded-full bg-stone-800 text-white text-xs font-mono font-bold uppercase tracking-wider hover:bg-stone-700 transition-all cursor-pointer shadow-sm"
              >
                ADMIN PANEL
              </button>
            )}
          </div>

        </div>

        {/* BOTTOM ROW */}
        <div className="flex items-end justify-between">
          
          {/* Bottom-Left: View Mode Switcher (Featured / Full Index) */}
          <div className="pointer-events-auto flex items-center gap-3 font-mono text-xs uppercase tracking-widest bg-white/90 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-stone-200 shadow-sm">
            <button
              onClick={() => setViewMode('featured')}
              className={`transition-colors cursor-pointer ${
                viewMode === 'featured' ? 'text-stone-900 font-bold' : 'text-stone-400 hover:text-stone-700'
              }`}
            >
              FEATURED REEL
            </button>
            <span className="text-stone-300">/</span>
            <button
              onClick={() => setViewMode('full')}
              className={`transition-colors cursor-pointer ${
                viewMode === 'full' ? 'text-stone-900 font-bold' : 'text-stone-400 hover:text-stone-700'
              }`}
            >
              FULL INDEX
            </button>
          </div>

          {/* Bottom-Center: Minimalist Segmented Progress Pills */}
          {viewMode === 'featured' && (
            <div className="pointer-events-auto hidden md:flex items-center gap-1.5 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full border border-stone-200 shadow-sm">
              {filteredCars.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => scrollToSlide(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === activeIndex
                      ? 'w-8 bg-stone-900'
                      : 'w-3 bg-stone-300 hover:bg-stone-400'
                  }`}
                  aria-label={`Slide ${idx + 1}`}
                />
              ))}
            </div>
          )}

          {/* Bottom-Right: Filter & Fleet Count Pill */}
          <div className="pointer-events-auto">
            <button
              onClick={() => setFilterDrawerOpen(true)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-stone-300 hover:border-stone-500 text-xs font-mono font-bold uppercase tracking-wider text-stone-700 hover:text-stone-900 transition-all bg-white/90 backdrop-blur-md shadow-sm cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-stone-700" />
              <span>FILTER FLEET ({filteredCars.length})</span>
            </button>
          </div>

        </div>

      </div>

      {/* ====================================================================== */}
      {/* 2. DEDICATED PREV / NEXT NAVIGATION CONTROLS */}
      {/* ====================================================================== */}
      {viewMode === 'featured' && (
        <>
          {activeIndex > 0 && (
            <button
              type="button"
              onClick={handlePrev}
              className="fixed left-6 sm:left-10 top-1/2 -translate-y-1/2 z-30 flex items-center justify-center w-12 h-12 rounded-full bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 shadow-md transition-all transform hover:scale-110 active:scale-95 cursor-pointer"
              title="Previous Vehicle"
              aria-label="Previous Vehicle"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          {activeIndex < filteredCars.length - 1 && (
            <button
              type="button"
              onClick={handleNext}
              className="fixed right-6 sm:right-10 top-1/2 -translate-y-1/2 z-30 flex items-center justify-center w-12 h-12 rounded-full bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 shadow-md transition-all transform hover:scale-110 active:scale-95 cursor-pointer"
              title="Next Vehicle"
              aria-label="Next Vehicle"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </>
      )}

      {/* ====================================================================== */}
      {/* 3. CENTER VIEWPORT: FEATURED REEL vs FULL INDEX */}
      {/* ====================================================================== */}
      <main className="fixed inset-0 overflow-hidden flex items-center justify-center">
        
        {viewMode === 'featured' ? (
          
          /* ================================================================== */
          /* FEATURED: FULL-SCREEN HORIZONTAL MOMENTUM CAR REEL */
          /* ================================================================== */
          <div
            ref={trackRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUpOrLeave}
            onMouseLeave={handleMouseUpOrLeave}
            className={`w-full flex items-center gap-8 sm:gap-12 overflow-x-auto px-8 sm:px-24 py-10 scrollbar-none scroll-smooth ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            style={{
              scrollSnapType: isDragging ? 'none' : 'x mandatory',
              WebkitOverflowScrolling: 'touch'
            }}
          >
            {filteredCars.map((car, idx) => {
              const isActive = idx === activeIndex;

              return (
                <article
                  key={car.id}
                  onClick={() => setSelectedCar(car)}
                  style={{ scrollSnapAlign: 'center' }}
                  className={`relative flex-none w-[80vw] sm:w-[540px] h-[54vh] sm:h-[58vh] max-h-[580px] rounded-[2.5rem] bg-white border transition-all duration-300 cursor-pointer overflow-hidden flex flex-col justify-between group shadow-md hover:shadow-lg ${
                    isActive
                      ? 'border-stone-400 scale-[1.01]'
                      : 'border-stone-200 hover:border-stone-300'
                  }`}
                >
                  
                  {/* Top Bar inside Card */}
                  <div className="p-6 flex items-center justify-between z-20">
                    <span className="px-3 py-1 rounded-full bg-stone-100 border border-stone-200 text-stone-700 font-mono text-[10px] font-bold uppercase tracking-widest">
                      {car.category_name}
                    </span>

                    {car.avg_rating > 0 && (
                      <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-stone-50 border border-stone-200 text-amber-700 font-mono text-[11px] font-bold">
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                        <span>{car.avg_rating.toFixed(1)}</span>
                      </div>
                    )}
                  </div>

                  {/* Center Vehicle Studio Image with Warm Pastel Backdrop */}
                  <div className="relative flex-1 flex items-center justify-center px-6 overflow-hidden bg-[#f7f4ee]">
                    <img
                      src={car.image_url}
                      alt={`${car.make} ${car.model}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="max-h-full max-w-full object-contain filter drop-shadow-md group-hover:scale-105 transition-transform duration-500 ease-out"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = '/cars/thar.jpg';
                      }}
                    />
                  </div>

                  {/* Card Bottom Meta */}
                  <div className="p-6 sm:p-8 border-t border-stone-200 bg-white flex items-end justify-between z-20">
                    <div>
                      <span className="text-[10px] font-mono text-stone-500 uppercase tracking-widest block">
                        RTO {car.license_plate} • {car.transmission}
                      </span>
                      <h2 className="text-xl sm:text-2xl font-black text-stone-900 group-hover:text-stone-700 transition-colors tracking-tight mt-0.5">
                        {car.make} {car.model}
                      </h2>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-xl sm:text-2xl font-black text-stone-900 font-mono">
                          ₹{Number(car.daily_rate).toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs text-stone-500 font-mono">/ day</span>
                      </div>
                    </div>

                    {/* Expand Circle Button */}
                    <div className="w-11 h-11 rounded-full bg-stone-100 border border-stone-300 text-stone-800 group-hover:bg-stone-900 group-hover:text-white transition-all flex items-center justify-center shrink-0">
                      <ArrowUpRight className="w-5 h-5" />
                    </div>
                  </div>

                </article>
              );
            })}
          </div>

        ) : (

          /* ================================================================== */
          /* FULL INDEX: JESPER TYPOGRAPHIC CLOUD */
          /* ================================================================== */
          <div className="max-w-5xl mx-auto px-6 py-12 text-center flex flex-col items-center justify-center space-y-8 animate-in fade-in duration-300">
            
            {/* Hovered preview image pill */}
            <div className="h-44 flex items-center justify-center">
              {hoveredCar ? (
                <div className="flex flex-col items-center space-y-2 animate-in fade-in zoom-in-95 duration-200 bg-white p-4 rounded-2xl border border-stone-200 shadow-sm">
                  <img
                    src={hoveredCar.image_url}
                    alt={hoveredCar.model}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/cars/thar.jpg';
                    }}
                    className="h-28 object-contain filter drop-shadow-sm"
                  />
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <span className="text-stone-900 font-bold">{hoveredCar.make} {hoveredCar.model}</span>
                    <span className="text-stone-900 font-bold">₹{Number(hoveredCar.daily_rate).toLocaleString('en-IN')}/day</span>
                    <span className="text-stone-500">({hoveredCar.transmission})</span>
                  </div>
                </div>
              ) : (
                <p className="font-mono text-xs text-stone-500 uppercase tracking-widest">
                  Hover any vehicle name to inspect preview
                </p>
              )}
            </div>

            {/* Typographic Index Cloud */}
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4 max-w-4xl">
              {filteredCars.map((car, idx) => (
                <span key={car.id} className="inline-flex items-center gap-6">
                  <button
                    onMouseEnter={() => setHoveredCar(car)}
                    onMouseLeave={() => setHoveredCar(null)}
                    onClick={() => setSelectedCar(car)}
                    className="text-lg sm:text-2xl font-bold tracking-tight text-stone-700 hover:text-stone-950 hover:scale-105 transition-all cursor-pointer"
                  >
                    {car.make} {car.model}
                  </button>
                  {idx < filteredCars.length - 1 && (
                    <span className="text-stone-300 text-xs select-none">●</span>
                  )}
                </span>
              ))}
            </div>

            <p className="font-mono text-[11px] text-stone-500 uppercase tracking-widest pt-4">
              Click any model to inspect full technical specifications and reserve
            </p>

          </div>

        )}

      </main>

      {/* ====================================================================== */}
      {/* 4. SLIDE-OUT DRIVER HUB / PROFILE DRAWER */}
      {/* ====================================================================== */}
      {profileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-stone-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md h-full bg-[#faf8f5] border-l border-stone-200 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
            
            <div className="space-y-6">
              
              <div className="flex items-center justify-between pb-4 border-b border-stone-200">
                <div>
                  <span className="text-[10px] font-mono text-stone-500 uppercase tracking-widest">Aura Driver Hub</span>
                  <h3 className="text-xl font-black text-stone-900">Driver Account</h3>
                </div>
                <button
                  onClick={() => setProfileDrawerOpen(false)}
                  className="p-1.5 rounded-full text-stone-500 hover:text-stone-900 hover:bg-stone-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {isAuthenticated ? (
                /* Authenticated User Details & Bookings */
                <div className="space-y-6">
                  <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-sm space-y-1">
                    <p className="text-base font-bold text-stone-900">{user?.full_name}</p>
                    <p className="text-xs font-mono text-stone-500">{user?.email}</p>
                    <span className="inline-block mt-2 px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-stone-100 text-stone-700 border border-stone-200">
                      {user?.role}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-stone-500 uppercase">My Reservations ({myBookings.length})</span>
                      <button onClick={fetchMyBookings} className="text-[10px] font-mono text-stone-700 hover:underline">Refresh</button>
                    </div>

                    {myBookings.length === 0 ? (
                      <p className="text-xs text-stone-500 font-mono py-4 text-center">No reservations on file yet.</p>
                    ) : (
                      <div className="space-y-3 max-h-[45vh] overflow-y-auto pr-1">
                        {myBookings.map((b) => (
                          <div key={b.booking_id || b.id} className="p-3.5 rounded-xl bg-white border border-stone-200 shadow-sm space-y-2 text-xs">
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-bold text-stone-900">{b.car_name}</p>
                                <p className="text-[10px] font-mono text-stone-500">{b.booking_code}</p>
                              </div>
                              <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                                b.booking_status === 'confirmed' ? 'bg-stone-100 text-stone-700' : (b.booking_status === 'cancelled' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700')
                              }`}>
                                {b.booking_status || b.status}
                              </span>
                            </div>

                            <div className="flex items-center justify-between text-stone-500 text-[11px] font-mono">
                              <span>{b.start_date} to {b.end_date}</span>
                              <span className="font-bold text-stone-900">₹{Number(b.total_amount).toLocaleString('en-IN')}</span>
                            </div>

                            <div className="flex items-center gap-2 pt-1 border-t border-stone-100">
                              <button
                                onClick={() => setSelectedInvoice(b)}
                                className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-[10px] font-mono text-stone-800 transition-colors"
                              >
                                <Printer className="w-3 h-3" />
                                <span>GST Invoice</span>
                              </button>

                              {b.booking_status !== 'cancelled' && (
                                <button
                                  onClick={() => handleCancelBooking(b.booking_id || b.id)}
                                  className="py-1 px-2.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-mono transition-colors"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* Fast Profile Access */
                <div className="space-y-4">
                  <p className="text-xs text-stone-500 leading-relaxed font-mono">
                    Select an account to access reservations:
                  </p>

                  <button
                    onClick={async () => {
                      await login('aarav.sharma@gmail.com', 'Customer@123');
                      fetchMyBookings();
                    }}
                    className="w-full p-4 rounded-2xl bg-white border border-stone-200 hover:border-stone-400 text-left transition-all group shadow-sm"
                  >
                    <span className="text-[10px] font-mono text-stone-500 block uppercase">Verified Member Account</span>
                    <strong className="text-stone-900 text-sm block">Aarav Sharma</strong>
                    <span className="text-xs text-stone-500 font-mono">aarav.sharma@gmail.com</span>
                  </button>

                  <button
                    onClick={async () => {
                      await login('admin@carrental.com', 'Admin@123');
                      fetchMyBookings();
                    }}
                    className="w-full p-4 rounded-2xl bg-white border border-stone-200 hover:border-stone-400 text-left transition-all group shadow-sm"
                  >
                    <span className="text-[10px] font-mono text-stone-500 block uppercase">Fleet Operations Account</span>
                    <strong className="text-stone-900 text-sm block">System Administrator</strong>
                    <span className="text-xs text-stone-500 font-mono">admin@carrental.com</span>
                  </button>
                </div>
              )}

            </div>

            {/* Logout button */}
            {isAuthenticated && (
              <div className="pt-6 border-t border-stone-200">
                <button
                  onClick={() => { logout(); setMyBookings([]); }}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-stone-200 hover:bg-rose-100 text-stone-800 hover:text-rose-700 font-mono text-xs font-bold transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* ====================================================================== */}
      {/* 5. SLIDE-OUT FILTER DRAWER */}
      {/* ====================================================================== */}
      {filterDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-stone-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md h-full bg-[#faf8f5] border-l border-stone-200 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto space-y-6">
            
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-stone-200">
                <div>
                  <span className="text-[10px] font-mono text-stone-500 uppercase tracking-widest">Fleet Specifications</span>
                  <h3 className="text-xl font-black text-stone-900">Filter Indian Models</h3>
                </div>
                <button
                  onClick={() => setFilterDrawerOpen(false)}
                  className="p-1.5 rounded-full text-stone-500 hover:text-stone-900 hover:bg-stone-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Search */}
              <div className="space-y-2">
                <label className="text-xs font-mono text-stone-500 uppercase">Search Make / Model</label>
                <div className="relative">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Thar, Fortuner, Nexon EV, Creta..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white border border-stone-200 text-stone-800 text-xs font-mono focus:outline-none focus:border-stone-400"
                  />
                </div>
              </div>

              {/* Category selector */}
              <div className="space-y-2">
                <label className="text-xs font-mono text-stone-500 uppercase">Body Style & Segment</label>
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <button
                    onClick={() => setSelectedCategory('')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      !selectedCategory ? 'bg-stone-900 text-white border-stone-900 font-bold' : 'bg-white border-stone-200 text-stone-700 hover:border-stone-400'
                    }`}
                  >
                    All Segments
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.slug)}
                      className={`p-2.5 rounded-xl border text-left transition-all truncate ${
                        selectedCategory === cat.slug ? 'bg-stone-900 text-white border-stone-900 font-bold' : 'bg-white border-stone-200 text-stone-700 hover:border-stone-400'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Gearbox */}
              <div className="space-y-2">
                <label className="text-xs font-mono text-stone-500 uppercase">Transmission Gearbox</label>
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  {['', 'Automatic', 'Manual'].map((t) => (
                    <button
                      key={t}
                      onClick={() => setSelectedTransmission(t)}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        selectedTransmission === t ? 'bg-stone-900 text-white border-stone-900 font-bold' : 'bg-white border-stone-200 text-stone-700 hover:border-stone-400'
                      }`}
                    >
                      {t || 'Any Gearbox'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Max Daily Rate Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-stone-500 uppercase">Max Daily Rate</span>
                  <span className="font-bold text-stone-900">₹{maxPrice.toLocaleString('en-IN')}/day</span>
                </div>
                <input
                  type="range"
                  min="1000"
                  max="10000"
                  step="500"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-stone-700 cursor-pointer"
                />
              </div>

            </div>

            <div className="pt-6 border-t border-stone-200 flex items-center gap-3">
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('');
                  setSelectedTransmission('');
                  setMaxPrice(10000);
                }}
                className="flex-1 py-3 rounded-xl border border-stone-300 text-xs font-mono text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer"
              >
                Reset All
              </button>
              <button
                onClick={() => setFilterDrawerOpen(false)}
                className="flex-1 py-3 rounded-xl bg-stone-900 text-white font-mono text-xs font-bold hover:bg-stone-800 transition-colors cursor-pointer"
              >
                Apply ({filteredCars.length})
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ====================================================================== */}
      {/* 6. EDITORIAL CAR DESCRIPTION & PRICING MODAL */}
      {/* ====================================================================== */}
      <JesperCarDetailModal
        car={selectedCar}
        isOpen={Boolean(selectedCar)}
        onClose={() => setSelectedCar(null)}
        onBookNow={onBookNow}
      />

      {/* GST Invoice Modal */}
      {selectedInvoice && (
        <InvoiceModal
          booking={selectedInvoice}
          isOpen={Boolean(selectedInvoice)}
          onClose={() => setSelectedInvoice(null)}
        />
      )}

    </div>
  );
}
