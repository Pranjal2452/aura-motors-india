import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { X, Calendar, CreditCard, CheckCircle2, AlertCircle, Loader2, QrCode, Smartphone } from 'lucide-react';

export default function BookingModal({ car, isOpen, onClose, onBookingSuccess, openAuthModal }) {
  const { isAuthenticated } = useAuth();

  const getTomorrow = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  };

  const getDayAfter = (dateStr, days) => {
    const d = new Date(dateStr);
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
  };

  const [startDate, setStartDate] = useState(getTomorrow());
  const [endDate, setEndDate] = useState(getDayAfter(getTomorrow(), 3));
  const [paymentMode, setPaymentMode] = useState('upi'); // 'upi' or 'card'
  const [upiId, setUpiId] = useState('aarav@okhdfcbank');
  const [cardNumber, setCardNumber] = useState('4532 8901 2345 6789');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvc, setCardCvc] = useState('789');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successData, setSuccessData] = useState(null);

  if (!isOpen || !car) return null;

  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = end.getTime() - start.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const totalDays = isNaN(diffDays) || diffDays <= 0 ? 1 : diffDays;
  const dailyRate = Number(car.daily_rate);
  const totalAmount = (totalDays * dailyRate).toFixed(2);
  const formattedTotal = Number(totalAmount).toLocaleString('en-IN');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onClose();
      openAuthModal('login');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await api.bookings.create({
        car_id: car.id,
        start_date: startDate,
        end_date: endDate,
        payment_method: paymentMode === 'upi' ? 'UPI' : 'Credit Card',
        card_number: cardNumber
      });

      if (response.success) {
        setSuccessData(response.data);
        if (onBookingSuccess) onBookingSuccess(response.data);
      } else {
        setError(response.error || 'Failed to complete reservation.');
      }
    } catch (err) {
      setError(err.message || 'Booking conflict or server error. Please try different dates.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-xl border border-stone-200 overflow-hidden my-8 animate-in fade-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-stone-200 bg-[#faf8f5]">
          <div>
            <span className="text-[10px] font-mono font-bold tracking-wider text-stone-500 uppercase">Self-Drive Reservation</span>
            <h2 className="text-lg font-bold text-stone-900 leading-tight">
              {car.make} {car.model}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success State */}
        {successData ? (
          <div className="p-8 text-center space-y-5">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-stone-900">Self-Drive Confirmed!</h3>
              <p className="text-xs text-stone-600 mt-1">
                Your vehicle is reserved with zero security deposit and FASTag pre-activated.
              </p>
            </div>

            <div className="bg-[#f7f4ee] border border-stone-200 rounded-2xl p-4 text-left text-xs space-y-2.5">
              <div className="flex justify-between py-1 border-b border-stone-200">
                <span className="text-stone-500">Booking Reference</span>
                <span className="font-mono font-bold text-stone-900">{successData.booking_code}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-stone-200">
                <span className="text-stone-500">Trip Schedule</span>
                <span className="font-medium text-stone-800">{successData.start_date} to {successData.end_date} ({successData.total_days} days)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-stone-200">
                <span className="text-stone-500">Total Settled (INR)</span>
                <span className="font-bold text-stone-900 font-mono text-sm">₹{Number(successData.total_amount).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-stone-500">Transaction ID</span>
                <span className="font-mono text-stone-700">{successData.payment?.transaction_id}</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 text-xs font-bold text-stone-50 bg-stone-900 hover:bg-stone-800 rounded-xl shadow-sm transition-all"
            >
              Done & Return to Fleet
            </button>
          </div>
        ) : (
          /* Booking Form */
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <p className="leading-relaxed">{error}</p>
              </div>
            )}

            {/* Date Pickers */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-stone-500" />
                  <span>Pickup Date</span>
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 bg-[#faf8f5] border border-stone-300 rounded-xl text-xs font-medium text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-stone-500" />
                  <span>Return Date</span>
                </label>
                <input
                  type="date"
                  required
                  min={startDate}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 bg-[#faf8f5] border border-stone-300 rounded-xl text-xs font-medium text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400"
                />
              </div>
            </div>

            {/* Price Breakdown in INR */}
            <div className="bg-[#f7f4ee] border border-stone-200 rounded-2xl p-4 text-xs space-y-2">
              <div className="flex justify-between text-stone-600">
                <span>Daily Rental</span>
                <span className="font-mono text-stone-800">₹{dailyRate.toLocaleString('en-IN')} / day</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Duration</span>
                <span>{totalDays} {totalDays === 1 ? 'day' : 'days'}</span>
              </div>
              <div className="flex justify-between font-bold text-stone-900 text-sm pt-2 border-t border-stone-200">
                <span>Total Amount (INR)</span>
                <span className="text-stone-900 font-mono text-base font-extrabold">₹{formattedTotal}</span>
              </div>
            </div>

            {/* Payment Mode Selector: UPI vs Card */}
            <div className="border border-stone-200 rounded-2xl p-4 bg-[#faf8f5] space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-stone-200">
                <span className="text-xs font-bold text-stone-800 uppercase tracking-wider">Payment Method</span>
                <div className="flex items-center gap-1 bg-stone-200/80 p-1 rounded-xl text-xs">
                  <button
                    type="button"
                    onClick={() => setPaymentMode('upi')}
                    className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      paymentMode === 'upi'
                        ? 'bg-stone-900 text-stone-50 shadow-sm'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    <Smartphone className="w-3 h-3" />
                    <span>UPI (GPay/PhonePe)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMode('card')}
                    className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      paymentMode === 'card'
                        ? 'bg-stone-900 text-stone-50 shadow-sm'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    <CreditCard className="w-3 h-3" />
                    <span>Card</span>
                  </button>
                </div>
              </div>

              {paymentMode === 'upi' ? (
                <div className="space-y-3">
                  <div className="p-3 bg-white rounded-xl border border-stone-200 flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-mono text-stone-900 font-bold">UPI Instant Payment (BHIM / GPay / PhonePe)</p>
                      <p className="text-[10px] text-stone-500">Scan QR or authorize via your VPA</p>
                    </div>
                    <QrCode className="w-8 h-8 text-stone-700" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700 mb-1">Enter UPI ID / VPA</label>
                    <input
                      type="text"
                      required
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="e.g. mobile@upi or user@okhdfcbank"
                      className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs font-mono text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-medium text-stone-700 mb-1">Card Number</label>
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4532 8901 2345 6789"
                      className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs font-mono text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-medium text-stone-700 mb-1">Expiry (MM/YY)</label>
                      <input
                        type="text"
                        required
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs font-mono text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-stone-700 mb-1">CVV</label>
                      <input
                        type="text"
                        required
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs font-mono text-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-400"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Confirm CTA */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 text-xs font-bold text-stone-50 bg-stone-900 hover:bg-stone-800 rounded-xl shadow-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-stone-50" />
                  <span>Processing ₹{formattedTotal}...</span>
                </>
              ) : (
                <span>Pay ₹{formattedTotal} & Book Instantly</span>
              )}
            </button>

          </form>
        )}

      </div>
    </div>
  );
}
