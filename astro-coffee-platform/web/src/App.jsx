import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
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
import StarMapResultPage from './pages/StarMapResultPage';
import HistoryPage from './pages/HistoryPage';
import PrivacyPage from './pages/PrivacyPage';
import TermsPage from './pages/TermsPage';
import ContactPage from './pages/ContactPage';
import AboutPage from './pages/AboutPage';
import ProfilePage from './pages/ProfilePage';
import SalesAgreementPage from './pages/SalesAgreementPage';
import RefundPolicyPage from './pages/RefundPolicyPage';

export default function App() {
  return (
    <div className="min-h-screen relative bg-gradient-to-br from-mystic-950 via-mystic-800 to-mystic-950 text-gold-100 flex flex-col">
      <MysticBackground />
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/horoscope" element={<HoroscopePage />} />
            <Route path="/star-map" element={<StarMapPage />} />
            <Route path="/star-map/:id" element={
              <ProtectedRoute>
                <StarMapResultPage />
              </ProtectedRoute>
            } />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/sales-agreement" element={<SalesAgreementPage />} />
            <Route path="/refund-policy" element={<RefundPolicyPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/about" element={<AboutPage />} />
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
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/history"
              element={
                <ProtectedRoute>
                  <HistoryPage />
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
        </main>
        <Footer />
      </div>
    </div>
  );
}
