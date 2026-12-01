import React from 'react';
import { X, Printer, CheckCircle, Car } from 'lucide-react';

export default function InvoiceModal({ booking, isOpen, onClose }) {
  if (!isOpen || !booking) return null;

  const handlePrint = () => {
    window.print();
  };

  const formattedAmount = Number(booking.total_amount).toLocaleString('en-IN');
  const formattedDaily = Number(booking.daily_rate).toLocaleString('en-IN');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8">
        
        {/* Action bar (hidden during print) */}
        <div className="no-print flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/90">
          <span className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono">Tax Invoice & Rental Agreement</span>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-sm transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Download PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Sheet */}
        <div id="printable-invoice" className="p-8 sm:p-10 space-y-8 bg-white text-slate-900">
          
          {/* Header */}
          <div className="flex items-start justify-between border-b border-slate-200 pb-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-stone-900 text-white flex items-center justify-center font-bold">
                  <Car className="w-5 h-5" />
                </div>
                <h1 className="text-xl font-black tracking-tight text-slate-900">AURA MOTORS INDIA</h1>
              </div>
              <p className="text-xs text-slate-500 font-medium">Pan-India Self-Drive & 4x4 Fleet Services</p>
              <p className="text-[11px] text-slate-400">Bandra-Kurla Complex (BKC), Mumbai, MH - 400051 • GSTIN: 27AABCA1234F1Z5</p>
            </div>

            <div className="text-right space-y-1">
              <span className="inline-block px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300">
                Paid via {booking.payment_method || 'UPI'}
              </span>
              <p className="text-xs text-slate-400 mt-1">Booking Reference</p>
              <p className="font-mono font-bold text-sm text-slate-900">{booking.booking_code}</p>
            </div>
          </div>

          {/* Customer & Trip Details */}
          <div className="grid grid-cols-2 gap-6 text-xs">
            <div className="space-y-1">
              <p className="text-slate-400 uppercase tracking-wider font-semibold text-[10px]">Hirer Details</p>
              <p className="font-bold text-slate-900 text-sm">{booking.customer_name || 'Aarav Sharma'}</p>
              <p className="text-slate-600">{booking.customer_email || 'aarav.sharma@gmail.com'}</p>
              <p className="text-slate-600">{booking.customer_phone || '+91 98201 12345'}</p>
            </div>

            <div className="space-y-1 text-right">
              <p className="text-slate-400 uppercase tracking-wider font-semibold text-[10px]">Rental Schedule</p>
              <p className="font-semibold text-slate-900">
                {booking.start_date} <span className="text-slate-400">to</span> {booking.end_date}
              </p>
              <p className="text-slate-500">Duration: <span className="font-bold text-slate-800">{booking.total_days} Days</span></p>
              <p className="text-[11px] text-slate-400 font-mono">Invoice Date: {new Date(booking.booked_at || Date.now()).toLocaleDateString('en-IN')}</p>
            </div>
          </div>

          {/* Reserved Vehicle Itemization */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold">
                <tr>
                  <th className="py-3 px-4">Indian Model Description</th>
                  <th className="py-3 px-4">Registration No.</th>
                  <th className="py-3 px-4 text-center">Days</th>
                  <th className="py-3 px-4 text-right">Daily Rate</th>
                  <th className="py-3 px-4 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                <tr>
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    {booking.car_name || `${booking.make} ${booking.model}`}
                    <span className="block text-[11px] font-normal text-slate-500">{booking.category_name} • Pre-activated FASTag</span>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-700">{booking.license_plate || 'MH-02-TH-4444'}</td>
                  <td className="py-3.5 px-4 text-center font-bold">{booking.total_days}</td>
                  <td className="py-3.5 px-4 text-right font-mono">₹{formattedDaily}</td>
                  <td className="py-3.5 px-4 text-right font-bold text-slate-900 font-mono">₹{formattedAmount}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Financial Summary */}
          <div className="flex justify-between items-start pt-2">
            <div className="text-xs text-slate-500 space-y-1">
              <div className="flex items-center gap-1.5 text-emerald-700 font-bold">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Instant Settlement via {booking.payment_method || 'UPI'}</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Transaction ID: <span className="font-mono text-slate-700 font-bold">{booking.transaction_id || 'UPI-HDFC-9901'}</span>
              </p>
            </div>

            <div className="w-60 space-y-1.5 text-xs text-right">
              <div className="flex justify-between text-slate-500">
                <span>Rental Charges:</span>
                <span className="font-mono">₹{formattedAmount}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>GST (18% Included):</span>
                <span>₹0.00 (All Inclusive)</span>
              </div>
              <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-200">
                <span>Total Paid (INR):</span>
                <span className="font-mono text-stone-900">₹{formattedAmount}</span>
              </div>
            </div>
          </div>

          {/* Footer Terms */}
          <div className="border-t border-slate-100 pt-4 text-[10px] text-slate-400 leading-relaxed text-center">
            Valid Indian Driving License (DL) & Aadhaar required at vehicle handover. FASTag toll deductions will be adjusted post-return. Safe travels across India!
          </div>

        </div>

      </div>
    </div>
  );
}
