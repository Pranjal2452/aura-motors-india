import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  ArrowLeft,
  Star,
  Users,
  Gauge,
  Fuel,
  Calendar,
  ShieldCheck,
  Check,
  Loader2,
  AlertCircle,
  MessageSquareQuote,
  Zap
} from 'lucide-react';

export default function CarDetailPage({
  carId,
  onBack,
  onBookNow
}) {
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadCar() {
      setLoading(true);
      setError('');
      try {
        const res = await api.cars.getById(carId);
        if (res.success) {
          setCar(res.data);
        } else {
          setError(res.error || 'Vehicle not found.');
        }
      } catch (err) {
        setError(err.message || 'Error fetching vehicle details.');
      } finally {
        setLoading(false);
      }
    }

    if (carId) loadCar();
  }, [carId]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 flex flex-col items-center justify-center space-y-3 bg-[#faf8f5]">
        <Loader2 className="w-8 h-8 animate-spin text-stone-500" />
        <p className="text-xs text-stone-500 font-mono">Loading vehicle specifications...</p>
      </div>
    );
  }

  if (error || !car) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4 bg-[#faf8f5]">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-700 flex items-center justify-center mx-auto border border-rose-200">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-stone-900">Vehicle Record Not Found</h2>
        <p className="text-xs text-stone-500">{error || 'Unable to retrieve vehicle specs.'}</p>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-stone-900 text-stone-50 rounded-xl text-xs font-bold hover:bg-stone-800"
        >
          Return to Indian Fleet
        </button>
      </div>
    );
  }

  const featuresList = Array.isArray(car.features)
    ? car.features
    : (typeof car.features === 'string' ? JSON.parse(car.features || '[]') : []);

  const formattedRate = Number(car.daily_rate).toLocaleString('en-IN');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 bg-[#faf8f5]">
      
      {/* Back button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-stone-900 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to all Indian models</span>
      </button>

      {/* Main Grid: Left side Imagery + Specs, Right side Booking card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Cols: Showcase, Specs, Features, Reviews */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Header Title */}
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider bg-stone-100 text-stone-700 border border-stone-200">
                {car.category_name}
              </span>
              <span className="text-xs font-mono text-stone-500">Year {car.year}</span>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-white border border-stone-200 text-stone-700 shadow-sm">
                Plate: {car.license_plate}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
              {car.make} {car.model}
            </h1>

            {/* Aggregate rating */}
            <div className="flex items-center gap-2 mt-2 text-xs">
              <div className="flex items-center text-amber-500">
                <Star className="w-4 h-4 fill-amber-500" />
                <span className="font-bold text-stone-900 ml-1">{car.avg_rating > 0 ? car.avg_rating.toFixed(1) : 'New'}</span>
              </div>
              <span className="text-stone-300">•</span>
              <span className="text-stone-500">{car.total_reviews} verified trips across India</span>
            </div>
          </div>

          {/* Large Image Showcase */}
          <div className="relative aspect-[16/10] bg-[#f7f4ee] rounded-3xl overflow-hidden border border-stone-200 shadow-sm flex items-center justify-center p-6">
            <img
              src={car.image_url}
              alt={`${car.make} ${car.model}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain filter drop-shadow-md"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/cars/thar.jpg';
              }}
            />
          </div>

          {/* Specifications Grid */}
          <div className="bg-white rounded-3xl border border-stone-200 p-6 space-y-4 shadow-sm">
            <h3 className="font-mono text-xs font-bold text-stone-600 uppercase tracking-wider">Specifications</h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="bg-[#faf8f5] p-3.5 rounded-2xl border border-stone-200 space-y-1">
                <div className="flex items-center gap-1.5 text-stone-500">
                  <Gauge className="w-4 h-4 text-stone-600" />
                  <span>Gearbox</span>
                </div>
                <p className="font-bold text-stone-900 text-sm">{car.transmission}</p>
              </div>

              <div className="bg-[#faf8f5] p-3.5 rounded-2xl border border-stone-200 space-y-1">
                <div className="flex items-center gap-1.5 text-stone-500">
                  <Fuel className="w-4 h-4 text-stone-600" />
                  <span>Fuel / Engine</span>
                </div>
                <p className="font-bold text-stone-900 text-sm">{car.fuel_type}</p>
              </div>

              <div className="bg-[#faf8f5] p-3.5 rounded-2xl border border-stone-200 space-y-1">
                <div className="flex items-center gap-1.5 text-stone-500">
                  <Users className="w-4 h-4 text-stone-600" />
                  <span>Capacity</span>
                </div>
                <p className="font-bold text-stone-900 text-sm">{car.seats} Passengers</p>
              </div>

              <div className="bg-[#faf8f5] p-3.5 rounded-2xl border border-stone-200 space-y-1">
                <div className="flex items-center gap-1.5 text-stone-500">
                  <Calendar className="w-4 h-4 text-stone-600" />
                  <span>Odometer</span>
                </div>
                <p className="font-bold text-stone-900 text-sm font-mono">{(car.mileage_km || 12000).toLocaleString('en-IN')} km</p>
              </div>
            </div>
          </div>

          {/* Included Features */}
          {featuresList.length > 0 && (
            <div className="bg-white rounded-3xl border border-stone-200 p-6 space-y-4 shadow-sm">
              <h3 className="font-mono text-xs font-bold text-stone-600 uppercase tracking-wider">Features & Equipment</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-stone-700">
                {featuresList.map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#faf8f5] border border-stone-200">
                    <Check className="w-3.5 h-3.5 text-stone-600 shrink-0" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Customer Reviews Section */}
          <div className="bg-white rounded-3xl border border-stone-200 p-6 space-y-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <div className="flex items-center gap-2">
                <MessageSquareQuote className="w-4 h-4 text-stone-700" />
                <h3 className="font-bold text-base text-stone-900">Verified Driver Reviews</h3>
              </div>
              <span className="text-xs font-mono text-stone-500">{car.reviews?.length || 0} reviews</span>
            </div>

            {car.reviews && car.reviews.length > 0 ? (
              <div className="space-y-4 divide-y divide-stone-100">
                {car.reviews.map((rev) => (
                  <div key={rev.id} className="pt-4 first:pt-0 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-xl bg-stone-200 text-stone-800 font-bold flex items-center justify-center text-xs">
                          {rev.customer_name?.charAt(0) || 'C'}
                        </div>
                        <span className="font-bold text-stone-900">{rev.customer_name}</span>
                      </div>
                      <div className="flex items-center text-amber-500">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-500" />
                        ))}
                      </div>
                    </div>
                    <p className="text-stone-700 leading-relaxed">{rev.comment}</p>
                    <span className="text-[10px] font-mono text-stone-400 block">
                      Verified trip on {new Date(rev.created_at).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-stone-500 text-center py-4">
                No reviews published yet for this vehicle. Be the first to rent and leave feedback!
              </p>
            )}
          </div>

        </div>

        {/* Right 1 Col: Sticky Booking CTA Card */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-6">
            
            {/* Price tag */}
            <div className="border-b border-stone-200 pb-4">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black text-stone-900 font-mono tracking-tight">₹{formattedRate}</span>
                <span className="text-xs text-stone-500 font-medium">/ day</span>
              </div>
              <p className="text-[11px] text-stone-500 mt-1">Pre-activated FASTag included • Unlimited KMs available</p>
            </div>

            {/* Existing Reserved Dates Warning */}
            {car.bookedRanges && car.bookedRanges.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-[11px] text-amber-900 space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-amber-700" />
                  <span>Existing Trip Reservations</span>
                </p>
                <p className="text-amber-800 leading-snug">
                  Car is booked on: {car.bookedRanges.map(r => `${r.start_date} to ${r.end_date}`).join(', ')}. Please select open dates.
                </p>
              </div>
            )}

            {/* Instant Reserve CTA */}
            <button
              onClick={() => onBookNow(car)}
              className="w-full py-4 px-4 text-xs font-bold text-stone-50 bg-stone-900 hover:bg-stone-800 rounded-2xl shadow-sm transition-all transform hover:scale-102 active:scale-98"
            >
              Configure Dates & Pay via UPI / Card
            </button>

            {/* Indian Rental Guarantees */}
            <div className="space-y-2.5 text-xs text-stone-600 pt-2 border-t border-stone-200">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-stone-600" />
                <span>Zero Security Deposit on verified ID</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-stone-600" />
                <span>Instant UPI & QR Code Confirmation</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-stone-600" />
                <span>Printable GST Invoice & Receipt</span>
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
