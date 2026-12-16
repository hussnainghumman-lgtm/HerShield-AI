
import React, { useEffect, useRef } from "react";
import { BrowserRouter, Routes, Route, Link, useLocation, useNavigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { RegionProvider, useRegion } from "./context/RegionContext";
import ErrorBoundary from "./components/ErrorBoundary";
import OfflineIndicator from "./components/OfflineIndicator";
import SafetyBanner from "./components/SafetyBanner";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import GlobalSosLauncher from "./components/GlobalSosLauncher";
import SosLiveKeeper from "./components/SosLiveKeeper";
import CheckInWatcher from "./components/CheckInWatcher";
import ChatWidget from "./components/assistant/ChatWidget";
import { ChatProvider } from "./context/ChatContext";

import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import EmergencyContactsPage from "./pages/EmergencyContactsPage";
import SafetyResourcesPage from "./pages/SafetyResourcesPage";
import EducationPage from "./pages/EducationPage";
import EducationLessonPage from "./pages/EducationLessonPage";
import WomensHealthPage from "./pages/WomensHealthPage";
import PcosTrackerPage from "./pages/PcosTrackerPage";
import AiAssistantPage from "./pages/AiAssistantPage";
import LocationSharingPage from "./pages/LocationSharingPage";
import TrackLocationPage from "./pages/TrackLocationPage";
import FocusNotesPage from "./pages/FocusNotesPage";

function AppShell() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const { t } = useRegion();
  const lastEscTimeRef = useRef(0);
  const isDecoyMode = pathname === "/focus-notes";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);

  useEffect(() => {
    if (isDecoyMode) return undefined;
    const handleKeyDown = (event) => {
      if (event.key !== "Escape") return;
      const now = Date.now();
      if (now - lastEscTimeRef.current <= 650) {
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
    <div
      className={`min-h-screen flex flex-col transition-colors ${
        isDecoyMode
          ? "bg-slate-50 text-slate-900"
          : "hershield-canvas text-navy-900 dark:text-slate-100"
      }`}
    >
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
          <Route path="/education/:moduleId" element={<EducationLessonPage />} />
          <Route path="/health" element={<WomensHealthPage />} />
          <Route path="/health/pcos-tracker" element={<PcosTrackerPage />} />
          <Route path="/assistant" element={<AiAssistantPage />} />
          <Route path="/location" element={<LocationSharingPage />} />
          <Route path="/track/:sessionId" element={<TrackLocationPage />} />
          <Route path="/focus-notes" element={<FocusNotesPage />} />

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

          {/* Fallback Route */}
          <Route
            path="*"
            element={
              <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
                <h1 className="text-3xl font-bold text-navy-900 dark:text-slate-100">
                  {t.notFoundTitle}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {t.notFoundDesc}
                </p>
                <Link
                  to="/"
                  className="inline-block px-5 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold transition"
                >
                  {t.notFoundBtn}
                </Link>
              </div>
            }
          />
        </Routes>
      </main>

      {!isDecoyMode && <ChatWidget />}
      <SosLiveKeeper />
      <CheckInWatcher />
      {!isDecoyMode && <GlobalSosLauncher />}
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
            <ChatProvider>
              <AppShell />
            </ChatProvider>
          </BrowserRouter>
        </AuthProvider>
      </RegionProvider>
    </ErrorBoundary>
  );
}
