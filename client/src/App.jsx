import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { api } from './services/api';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BookingModal from './components/BookingModal';
import AuthModal from './components/AuthModal';

import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import CarDetailPage from './pages/CarDetailPage';
import DashboardPage from './pages/DashboardPage';
import AdminPage from './pages/AdminPage';
import JesperShowroomView from './components/JesperShowroomView';

function AppContent() {
  const { user, isAdmin, isAuthenticated } = useAuth();

  // Navigation view state
  const [currentView, setCurrentView] = useState('home');
  const [selectedCarId, setSelectedCarId] = useState(null);
  const [catalogFilters, setCatalogFilters] = useState({});

  // Shared Featured Cars & Categories
  const [featuredCars, setFeaturedCars] = useState([]);
  const [categories, setCategories] = useState([]);

  // Modal triggers
  const [bookingModalCar, setBookingModalCar] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');

  // Load initial fleet on start
  useEffect(() => {
    async function loadInitial() {
      try {
        const [carsRes, catRes] = await Promise.all([
          api.cars.getAll({ sort: 'rating_desc' }),
          api.cars.getCategories()
        ]);
        if (carsRes.success) setFeaturedCars(carsRes.data);
        if (catRes.success) setCategories(catRes.data);
      } catch (err) {
        console.error('Initial data fetch notice:', err.message);
      }
    }
    loadInitial();
  }, []);

  // Hash-based URL synchronizer
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '') || 'home';
      if (hash.startsWith('car/')) {
        const id = hash.split('/')[1];
        setSelectedCarId(parseInt(id, 10));
        setCurrentView('car-details');
      } else if (['home', 'catalog', 'dashboard', 'admin', 'showroom'].includes(hash)) {
        setCurrentView(hash);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = (view, extra = {}) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (view === 'car-details' && extra.carId) {
      setSelectedCarId(extra.carId);
      window.location.hash = `car/${extra.carId}`;
      setCurrentView('car-details');
      return;
    }

    if (view === 'catalog' && extra.category) {
      setCatalogFilters({ category: extra.category });
    }

    window.location.hash = view;
    setCurrentView(view);
  };

  const handleSelectCar = (carId) => {
    navigate('car-details', { carId });
  };

  const handleBookNow = (car) => {
    if (!isAuthenticated) {
      setBookingModalCar(car);
      setAuthModalMode('login');
      setAuthModalOpen(true);
      return;
    }
    setBookingModalCar(car);
  };

  const openAuthModal = (mode = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  // Optional Standalone Full-Screen Jesper Showroom View (accessed via #showroom)
  if (currentView === 'showroom') {
    return (
      <div className="fixed inset-0 h-screen w-screen overflow-hidden bg-[#faf8f5] text-stone-800 font-sans selection:bg-stone-200 selection:text-stone-900">
        <JesperShowroomView
          cars={featuredCars}
          categories={categories}
          navigate={navigate}
          onBookNow={handleBookNow}
        />

        <BookingModal
          car={bookingModalCar}
          isOpen={Boolean(bookingModalCar)}
          onClose={() => setBookingModalCar(null)}
          openAuthModal={openAuthModal}
        />

        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          initialMode={authModalMode}
        />
      </div>
    );
  }

  // 2. STANDARD SUBPAGES (Catalog, Details, Dashboard, Admin)
  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f5] text-stone-800 font-sans selection:bg-stone-200 selection:text-stone-900">
      
      {/* Navigation Header */}
      <Navbar
        currentView={currentView}
        navigate={navigate}
        openAuthModal={openAuthModal}
      />

      {/* Main Dynamic View */}
      <main className="flex-1">
        {currentView === 'home' && (
          <HomePage
            featuredCars={featuredCars}
            categories={categories}
            navigate={navigate}
            onSelectCar={handleSelectCar}
            onBookNow={handleBookNow}
          />
        )}

        {currentView === 'catalog' && (
          <CatalogPage
            initialFilters={catalogFilters}
            onSelectCar={handleSelectCar}
            onBookNow={handleBookNow}
          />
        )}

        {currentView === 'car-details' && (
          <CarDetailPage
            carId={selectedCarId}
            onBack={() => navigate('catalog')}
            onBookNow={handleBookNow}
          />
        )}

        {currentView === 'dashboard' && (
          <DashboardPage
            navigate={navigate}
            openBookingModal={handleBookNow}
          />
        )}

        {currentView === 'admin' && (
          isAdmin ? (
            <AdminPage />
          ) : (
            <div className="max-w-md mx-auto my-20 p-8 bg-white rounded-3xl border border-stone-200 text-center space-y-4 shadow-sm">
              <h2 className="text-xl font-bold text-stone-900">Admin Privileges Required</h2>
              <p className="text-xs text-stone-500">
                You must be logged in as an administrator to access the system operations panel.
              </p>
              <button
                onClick={() => openAuthModal('login')}
                className="px-5 py-2.5 bg-stone-900 hover:bg-stone-800 text-stone-50 font-bold rounded-xl text-xs transition-colors shadow-sm"
              >
                Sign In as Admin
              </button>
            </div>
          )
        )}
      </main>

      {/* Global Footer */}
      <Footer />

      {/* Global Booking Modal */}
      <BookingModal
        car={bookingModalCar}
        isOpen={Boolean(bookingModalCar)}
        onClose={() => setBookingModalCar(null)}
        openAuthModal={openAuthModal}
      />

      {/* Global Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authModalMode}
      />

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
