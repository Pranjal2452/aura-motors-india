import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Car, User, LogOut, ShieldCheck, CalendarCheck, Menu, X } from 'lucide-react';

export default function Navbar({ currentView, navigate, openAuthModal }) {
  const { user, isAdmin, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#faf8f5]/90 backdrop-blur-md border-b border-stone-200/90 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo */}
          <button
            onClick={() => { navigate('home'); setMobileMenuOpen(false); }}
            className="flex items-center gap-2.5 group text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-stone-900 text-stone-100 flex items-center justify-center font-bold shadow-sm transition-transform group-hover:scale-105">
              <Car className="w-5 h-5 text-stone-100" />
            </div>
            <div>
              <span className="text-lg font-black tracking-tight text-stone-900 block leading-tight group-hover:text-stone-700 transition-colors">
                AURA <span className="text-stone-500 font-mono text-xs font-bold uppercase tracking-widest">INDIA</span>
              </span>
              <span className="text-[10px] tracking-wider text-stone-500 font-mono block">Self-Drive & 4x4 Fleet</span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1.5">
            <button
              onClick={() => navigate('home')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                currentView === 'home'
                  ? 'bg-stone-200/90 text-stone-900 font-bold border border-stone-300 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => navigate('catalog')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                currentView === 'catalog'
                  ? 'bg-stone-200/90 text-stone-900 font-bold border border-stone-300 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
              }`}
            >
              Indian Fleet
            </button>

            {isAuthenticated && (
              <button
                onClick={() => navigate('dashboard')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                  currentView === 'dashboard'
                    ? 'bg-stone-200/90 text-stone-900 font-bold border border-stone-300 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                }`}
              >
                <CalendarCheck className="w-3.5 h-3.5 text-stone-700" />
                <span>My Bookings</span>
              </button>
            )}

            {isAdmin && (
              <button
                onClick={() => navigate('admin')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                  currentView === 'admin'
                    ? 'bg-amber-100 text-amber-900 font-bold border border-amber-300 shadow-sm'
                    : 'text-stone-600 hover:text-amber-900 hover:bg-amber-50'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                <span>Admin Panel</span>
              </button>
            )}
          </nav>

          {/* User Controls & Auth Action */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3 pl-3 border-l border-stone-200">
                <div className="flex items-center gap-2 text-left">
                  <div className="w-8 h-8 rounded-xl bg-stone-200 border border-stone-300 text-stone-800 flex items-center justify-center font-bold text-xs shadow-sm">
                    {user?.full_name?.charAt(0) || 'U'}
                  </div>
                  <div className="text-xs">
                    <p className="font-bold text-stone-900 truncate max-w-[120px]">{user?.full_name}</p>
                    <span className={`inline-block px-1.5 py-0.2 rounded text-[9px] font-mono font-bold uppercase tracking-wider ${
                      isAdmin ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-stone-200 text-stone-700 border border-stone-300'
                    }`}>
                      {user?.role}
                    </span>
                  </div>
                </div>
                <button
                  onClick={logout}
                  title="Log out"
                  className="p-2 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openAuthModal('login')}
                  className="px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:text-stone-950 hover:bg-stone-100 rounded-xl transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => openAuthModal('register')}
                  className="px-4 py-2 text-xs font-bold text-stone-50 bg-stone-900 hover:bg-stone-800 rounded-xl shadow-sm transition-all transform hover:scale-105"
                >
                  Book Self-Drive
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu trigger */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-xl"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-stone-200 bg-[#faf8f5] px-4 pt-2 pb-4 space-y-1">
          <button
            onClick={() => { navigate('home'); setMobileMenuOpen(false); }}
            className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-stone-700 hover:bg-stone-100"
          >
            Home
          </button>
          <button
            onClick={() => { navigate('catalog'); setMobileMenuOpen(false); }}
            className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-stone-700 hover:bg-stone-100"
          >
            Indian Fleet
          </button>
          {isAuthenticated && (
            <button
              onClick={() => { navigate('dashboard'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-stone-700 hover:bg-stone-100"
            >
              My Bookings
            </button>
          )}
          {isAdmin && (
            <button
              onClick={() => { navigate('admin'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-amber-800 hover:bg-amber-50"
            >
              Admin Panel
            </button>
          )}

          <div className="pt-3 border-t border-stone-200 mt-2">
            {isAuthenticated ? (
              <div className="flex items-center justify-between px-3 py-2">
                <div>
                  <p className="text-xs font-bold text-stone-900">{user?.full_name}</p>
                  <p className="text-[10px] text-stone-500">{user?.email}</p>
                </div>
                <button
                  onClick={() => { logout(); setMobileMenuOpen(false); }}
                  className="px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 px-1 pt-1">
                <button
                  onClick={() => { openAuthModal('login'); setMobileMenuOpen(false); }}
                  className="w-full py-2 text-center text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-xl"
                >
                  Sign In
                </button>
                <button
                  onClick={() => { openAuthModal('register'); setMobileMenuOpen(false); }}
                  className="w-full py-2 text-center text-xs font-bold text-stone-50 bg-stone-900 hover:bg-stone-800 rounded-xl shadow-sm"
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
