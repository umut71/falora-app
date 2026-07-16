import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import MysticBackground from './components/MysticBackground';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import HoroscopePage from './pages/HoroscopePage';
import UploadFortunePage from './pages/UploadFortunePage';
import FortuneResultPage from './pages/FortuneResultPage';
import SubscriptionPage from './pages/SubscriptionPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import StarMapPage from './pages/StarMapPage';

export default function App() {
  return (
    <div className="min-h-screen relative bg-gradient-to-br from-mystic-950 via-mystic-800 to-mystic-950 text-gold-100">
      <MysticBackground />
      <div className="relative z-10">
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/horoscope" element={<HoroscopePage />} />
          <Route path="/star-map" element={<StarMapPage />} />
          <Route
            path="/upload"
            element={
              <ProtectedRoute>
                <UploadFortunePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/fortune/:id"
            element={
              <ProtectedRoute>
                <FortuneResultPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/subscription"
            element={
              <ProtectedRoute>
                <SubscriptionPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </div>
  );
}
