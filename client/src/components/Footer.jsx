import React from 'react';
import { Car, Database, Shield, Cpu, MapPin } from 'lucide-react';

export default function Footer({ navigate }) {
  return (
    <footer className="bg-[#f4f1ea] border-t border-stone-200 mt-auto text-stone-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-stone-900 text-stone-100 flex items-center justify-center font-bold shadow-sm">
                <Car className="w-4 h-4 text-stone-100" />
              </div>
              <span className="text-base font-black tracking-tight text-stone-900">AURA MOTORS INDIA</span>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              India's premier self-drive car rental platform. Featuring Mahindra Thar 4x4, Toyota Fortuner, Tata Nexon.ev, and luxury sedans across Mumbai, Bengaluru, Delhi NCR, and Goa.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-xs font-mono font-bold text-stone-800 uppercase tracking-wider mb-3">Indian Hubs</h4>
            <ul className="space-y-2 text-xs text-stone-600">
              <li className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-stone-500" /> Mumbai (BKC & Airport T2)</li>
              <li className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-stone-500" /> Bengaluru (Indiranagar & KIA)</li>
              <li className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-stone-500" /> Delhi NCR (Aerocity T3 & CyberCity)</li>
              <li className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-stone-500" /> Goa (Dabolim & Candolim)</li>
            </ul>
          </div>

          {/* AURA Advantage */}
          <div>
            <h4 className="text-xs font-mono font-bold text-stone-800 uppercase tracking-wider mb-3">AURA Advantage</h4>
            <ul className="space-y-2 text-xs text-stone-600">
              <li className="flex items-center gap-1.5"><Shield className="w-3.5 h-3.5 text-stone-500" /> Comprehensive Insurance Included</li>
              <li className="flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5 text-stone-500" /> 100% Sanitized Doorstep Delivery</li>
              <li className="flex items-center gap-1.5"><Database className="w-3.5 h-3.5 text-stone-500" /> Zero Security Deposit on Select Fleet</li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h4 className="text-xs font-mono font-bold text-stone-800 uppercase tracking-wider mb-3">Customer Support</h4>
            <div className="bg-white p-3.5 rounded-2xl border border-stone-200 text-xs text-stone-700 space-y-1 shadow-sm">
              <p className="font-bold text-stone-900">24/7 Concierge & Assistance</p>
              <p className="text-[11px] text-stone-600">Toll-Free: <span className="font-mono text-stone-900 font-bold">1800-209-AURA</span></p>
              <p className="text-[11px] text-stone-600">Support: <span className="font-mono text-stone-900 font-bold">support@auramotors.in</span></p>
            </div>
          </div>

        </div>

        <div className="border-t border-stone-200 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-3 font-mono">
          <p>© {new Date().getFullYear()} AURA Motors India Private Limited. All Rights Reserved.</p>
          <p className="flex items-center gap-3 text-stone-600">
            <span className="hover:text-stone-900 cursor-pointer">Privacy Policy</span>
            <span>•</span>
            <span className="hover:text-stone-900 cursor-pointer">Terms of Service</span>
            <span>•</span>
            <span className="hover:text-stone-900 cursor-pointer">Rental Agreement</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
