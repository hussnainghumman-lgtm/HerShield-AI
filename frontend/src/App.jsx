
import React from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import SafetyBanner from "./components/SafetyBanner";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import EmergencyContactsPage from "./pages/EmergencyContactsPage";
import SafetyResourcesPage from "./pages/SafetyResourcesPage";
import EducationPage from "./pages/EducationPage";
import WomensHealthPage from "./pages/WomensHealthPage";
import AiAssistantPage from "./pages/AiAssistantPage";
import LocationSharingPage from "./pages/LocationSharingPage";
import UserDatabasePage from "./pages/UserDatabasePage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-slate-50">
          <SafetyBanner />
          <Navbar />

          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/resources" element={<SafetyResourcesPage />} />
              <Route path="/education" element={<EducationPage />} />
              <Route path="/health" element={<WomensHealthPage />} />
              <Route path="/assistant" element={<AiAssistantPage />} />

              {/* Authenticated Member Pages */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/contacts"
                element={
                  <ProtectedRoute>
                    <EmergencyContactsPage />
                  </ProtectedRoute>
                }
              />

              {/* Location Sharing */}
              <Route
                path="/location"
                element={
                  <ProtectedRoute>
                    <LocationSharingPage />
                  </ProtectedRoute>
                }
              />

              {/* Validated 100-User Database */}
              <Route path="/database" element={<UserDatabasePage />} />

              {/* Fallback Route */}
              <Route
                path="*"
                element={
                  <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
                    <h1 className="text-3xl font-bold text-navy-900">
                      Page Not Found
                    </h1>
                    <p className="text-sm text-slate-600">
                      The page you requested could not be found.
                    </p>
                    <Link
                      to="/"
                      className="inline-block px-5 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold transition"
                    >
                      Return to Home
                    </Link>
                  </div>
                }
              />
            </Routes>
          </main>

          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
