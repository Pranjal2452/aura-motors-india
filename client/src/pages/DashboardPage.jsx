import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  CalendarCheck,
  Printer,
  XCircle,
  Star,
  Car,
  Loader2,
  AlertCircle,
  Calendar,
  CreditCard,
  ArrowRight
} from 'lucide-react';
import InvoiceModal from '../components/InvoiceModal';
import ReviewModal from '../components/ReviewModal';

export default function DashboardPage({ navigate, openBookingModal }) {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [selectedReviewBooking, setSelectedReviewBooking] = useState(null);

  const fetchBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.bookings.getMy();
      if (res.success) {
        setBookings(res.data);
      } else {
        setError(res.error || 'Failed to load bookings.');
      }
    } catch (err) {
      setError(err.message || 'Error connecting to server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this reservation? A full refund will be credited back to your account.')) {
      return;
    }

    try {
      const res = await api.bookings.cancel(bookingId, 'Cancelled by driver');
      if (res.success) {
        setActionMessage('Booking cancelled and refund processed successfully.');
        fetchBookings();
        setTimeout(() => setActionMessage(''), 4000);
      } else {
        alert(res.error || 'Failed to cancel booking.');
      }
    } catch (err) {
      alert(err.message || 'Error processing cancellation.');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">Confirmed</span>;
      case 'completed':
        return <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider bg-stone-100 text-stone-800 border border-stone-200">Completed</span>;
      case 'pending':
        return <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200">Pending</span>;
      case 'cancelled':
        return <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider bg-rose-50 text-rose-800 border border-rose-200">Cancelled</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider bg-stone-100 text-stone-700">{status}</span>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 bg-[#faf8f5]">
      
      {/* Customer Header Banner */}
      <div className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-stone-100 border border-stone-300 text-stone-800 flex items-center justify-center font-bold text-xl shadow-sm">
            {user?.full_name?.charAt(0) || 'U'}
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold text-stone-500 uppercase tracking-wider">Driver Hub</span>
            <h1 className="text-2xl font-black text-stone-900 tracking-tight">{user?.full_name}</h1>
            <p className="text-xs text-stone-500 mt-0.5">{user?.email} • {user?.phone || '+91 98201 12345'}</p>
          </div>
        </div>

        <button
          onClick={() => navigate('catalog')}
          className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-stone-50 bg-stone-900 hover:bg-stone-800 rounded-xl shadow-sm transition-all transform hover:scale-105 active:scale-95"
        >
          <Car className="w-4 h-4 text-stone-50" />
          <span>Rent Another Vehicle</span>
        </button>
      </div>

      {actionMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-medium">
          {actionMessage}
        </div>
      )}

      {/* Bookings Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarCheck className="w-5 h-5 text-stone-700" />
            <h2 className="text-lg font-bold text-stone-900">My Trips & Reservations</h2>
          </div>
          <span className="text-xs font-mono text-stone-500">{bookings.length} reservations on file</span>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="p-16 text-center text-xs text-stone-500 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-stone-600" />
            <span className="font-mono">Loading your trip history...</span>
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center max-w-md mx-auto space-y-4 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-stone-100 border border-stone-200 flex items-center justify-center mx-auto text-stone-700">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-base text-stone-900">No Trips Booked Yet</h3>
              <p className="text-xs text-stone-500 mt-1">
                Explore our Indian fleet and embark on your next trip!
              </p>
            </div>
            <button
              onClick={() => navigate('catalog')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-stone-50 bg-stone-900 hover:bg-stone-800 rounded-xl shadow-sm"
            >
              <span>Explore Fleet</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div
                key={booking.booking_id}
                className="bg-white rounded-3xl border border-stone-200 hover:border-stone-300 p-5 sm:p-6 transition-all duration-200 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm"
              >
                
                <div className="flex items-start gap-4">
                  <img
                    src={booking.image_url}
                    alt={booking.car_name}
                    referrerPolicy="no-referrer"
                    className="w-24 h-20 sm:w-28 sm:h-20 rounded-2xl object-cover bg-[#f7f4ee] border border-stone-200 shrink-0"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/cars/thar.jpg';
                    }}
                  />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {getStatusBadge(booking.booking_status)}
                      <span className="font-mono text-xs font-bold text-stone-700">{booking.booking_code}</span>
                    </div>

                    <h3 className="font-bold text-base text-stone-900 leading-tight">
                      {booking.car_name}
                    </h3>

                    <p className="text-xs text-stone-500 font-medium">
                      {booking.category_name} • <span className="font-mono text-stone-700">{booking.license_plate}</span>
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs border-y lg:border-y-0 lg:border-x border-stone-100 py-3 lg:py-0 lg:px-6">
                  <div>
                    <span className="text-stone-400 block text-[10px] font-mono uppercase font-bold">Schedule</span>
                    <span className="font-bold text-stone-800 block mt-0.5">{booking.start_date}</span>
                    <span className="text-[11px] text-stone-500">to {booking.end_date}</span>
                  </div>

                  <div>
                    <span className="text-stone-400 block text-[10px] font-mono uppercase font-bold">Duration</span>
                    <span className="font-bold text-stone-800 block mt-0.5">{booking.total_days} Days</span>
                    <span className="text-[11px] font-mono text-stone-500">₹{Number(booking.daily_rate).toLocaleString('en-IN')}/day</span>
                  </div>

                  <div>
                    <span className="text-stone-400 block text-[10px] font-mono uppercase font-bold">Total Settled</span>
                    <span className="font-bold text-stone-900 block mt-0.5 text-sm font-mono">₹{Number(booking.total_amount).toLocaleString('en-IN')}</span>
                    <span className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
                      <CreditCard className="w-3 h-3" />
                      <span>{booking.payment_method || 'UPI'}</span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 lg:self-center">
                  <button
                    onClick={() => setSelectedInvoice(booking)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-stone-700 bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-xl transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5 text-stone-600" />
                    <span>GST Receipt</span>
                  </button>

                  {booking.booking_status !== 'cancelled' && (
                    <button
                      onClick={() => setSelectedReviewBooking(booking)}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl transition-colors"
                    >
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      <span>{booking.review_rating ? 'Review Sent' : 'Rate Drive'}</span>
                    </button>
                  )}

                  {['pending', 'confirmed'].includes(booking.booking_status) && (
                    <button
                      onClick={() => handleCancelBooking(booking.booking_id)}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-xl transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Cancel</span>
                    </button>
                  )}
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

      {selectedInvoice && (
        <InvoiceModal
          booking={selectedInvoice}
          isOpen={!!selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
        />
      )}

      {selectedReviewBooking && (
        <ReviewModal
          booking={selectedReviewBooking}
          isOpen={!!selectedReviewBooking}
          onClose={() => setSelectedReviewBooking(null)}
          onReviewSubmitted={() => {
            fetchBookings();
            setActionMessage('Thank you! Your verified review has been published.');
            setTimeout(() => setActionMessage(''), 4000);
          }}
        />
      )}

    </div>
  );
}
