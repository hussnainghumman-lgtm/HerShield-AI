import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Shield, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState("");
  const [error, setError] = useState("");
  const { login, resetPassword } = useAuth();
  const { t } = useRegion() || {};
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResetMessage("");
    if (!email.trim() || password.length < 6) {
      setError("Please enter a valid email and a password (6+ characters).");
      return;
    }
    try {
      await login({ email, password });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    setError("");
    setResetMessage("");
    if (!email.trim()) {
      setError("Please enter the email address associated with your account.");
      return;
    }
    setResetLoading(true);
    try {
      await resetPassword(email);
      setResetMessage(
        "If an account exists for that email, a password reset link has been sent."
      );
    } catch (err) {
      setError(err.message || "Unable to send password reset email.");
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-brand-700 text-white flex items-center justify-center mx-auto mb-3">
            <Shield className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-slate-100">
            {resetMode
              ? t?.loginResetTitle || "Reset Password"
              : t?.loginWelcome || "Welcome Back"}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            {resetMode
              ? t?.loginResetSubtitle || "Receive a password reset link via email"
              : t?.loginSubtitle || "Sign in to your HerShield AI workspace"}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-200 text-sm">
            {error}
          </div>
        )}

        {resetMessage && (
          <div className="mb-4 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-sm">
            {resetMessage}
          </div>
        )}

        {resetMode ? (
          <form onSubmit={handlePasswordReset} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-navy-800 dark:text-slate-200 mb-1">
                {t?.authEmailLabel || "Email Address"}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-navy-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
                required
              />
            </div>

            <button
              type="submit"
              disabled={resetLoading}
              className="w-full py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 disabled:opacity-60 text-white font-semibold transition"
            >
              {resetLoading ? "..." : t?.authSendResetBtn || "Send Reset Link"}
            </button>

            <button
              type="button"
              onClick={() => {
                setResetMode(false);
                setError("");
                setResetMessage("");
              }}
              className="w-full py-2 text-xs font-semibold text-navy-700 dark:text-slate-300 hover:text-brand-700 dark:hover:text-brand-300"
            >
              {t?.authBackToSignIn || "Back to Sign In"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-navy-800 dark:text-slate-200 mb-1">
                {t?.authEmailLabel || "Email Address"}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-navy-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-navy-800 dark:text-slate-200">
                  {t?.authPasswordLabel || "Password"}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetMode(true);
                    setError("");
                    setResetMessage("");
                  }}
                  className="text-xs font-semibold text-brand-700 dark:text-brand-300 hover:underline"
                >
                  {t?.authForgotPassword || "Forgot password?"}
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-navy-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500 pe-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute end-3 top-2.5 text-slate-500 dark:text-slate-400 hover:text-navy-800 dark:hover:text-slate-200"
                >
                  {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold transition"
            >
              {t?.authSignInBtn || "Sign In"}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-300">
          {t?.authNoAccount || "Don't have an account?"}{" "}
          <Link to="/register" className="text-brand-700 dark:text-brand-300 font-semibold hover:underline">
            {t?.authCreateOne || "Create one"}
          </Link>
        </p>
      </div>
    </div>
  );
}
