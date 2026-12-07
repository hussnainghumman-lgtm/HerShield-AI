import React, { useEffect, useRef } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { RegionProvider } from "./context/RegionContext";
import ErrorBoundary from "./components/ErrorBoundary";
import OfflineIndicator from "./components/OfflineIndicator";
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
import FocusNotesPage from "./pages/FocusNotesPage";
import TrackLocationPage from "./pages/TrackLocationPage";

function AppShell() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const lastEscTimeRef = useRef(0);
  const isDecoyMode = pathname === "/focus-notes";

  // Double-Esc Quick Exit shortcut anywhere outside decoy notes view
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key !== "Escape" || isDecoyMode) return;
      const now = Date.now();
      if (now - lastEscTimeRef.current <= 800) {
        lastEscTimeRef.current = 0;
        navigate("/focus-notes", { replace: true });
      } else {
        lastEscTimeRef.current = now;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDecoyMode, navigate]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {!isDecoyMode && <OfflineIndicator />}
      {!isDecoyMode && <SafetyBanner />}
      {!isDecoyMode && <Navbar />}

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/resources" element={<SafetyResourcesPage />} />
          <Route path="/education" element={<EducationPage />} />
          <Route path="/health" element={<WomensHealthPage />} />
          <Route path="/assistant" element={<AiAssistantPage />} />
          <Route path="/focus-notes" element={<FocusNotesPage />} />
          <Route path="/track/:sessionId" element={<TrackLocationPage />} />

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

      {!isDecoyMode && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <RegionProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppShell />
          </BrowserRouter>
        </AuthProvider>
      </RegionProvider>
    </ErrorBoundary>
  );
}
