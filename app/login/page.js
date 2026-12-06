"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { auth, isFirebaseConfigured } from "@/lib/firebase";
import { getFriendlyAuthError } from "@/lib/firebaseErrors";
import { useAuth } from "@/context/AuthContext";
import Logo from "@/components/Logo";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!authLoading && user) {
      router.replace("/home/");
    }
  }, [authLoading, user, router]);

  if (authLoading || user) {
    return (
      <div className="min-h-screen bg-navy flex flex-col items-center justify-center p-6">
        <div className="w-12 h-12 rounded-full border-4 border-white/20 border-t-amber animate-spin mb-4" />
        <p className="text-sm font-medium text-white/75">Loading ShareE...</p>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!isFirebaseConfigured || !auth) {
      const msg =
        "Firebase is not configured yet. Add your NEXT_PUBLIC_FIREBASE_* values in .env.local.";
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMsg("Please enter both your email and password.");
      return;
    }

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      const msg =
        "No internet connection. Please check your network and try again.";
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, trimmedEmail, password);
      toast.success("Welcome back!");
      router.replace("/home/");
    } catch (err) {
      const friendly = getFriendlyAuthError(err);
      setErrorMsg(friendly);
      toast.error(friendly);
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrorMsg("");
    if (!isFirebaseConfigured || !auth) {
      toast.error("Firebase is not configured yet.");
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      const msg = "Enter your email address above first to reset your password.";
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }

    setResetting(true);
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      toast.success("Password reset email sent! Check your inbox.");
    } catch (err) {
      const friendly = getFriendlyAuthError(err);
      setErrorMsg(friendly);
      toast.error(friendly);
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy flex flex-col lg:items-center lg:justify-center lg:p-8">
      {/* Mobile top navy bar */}
      <div className="px-6 pt-6 pb-8 max-w-md w-full mx-auto lg:hidden">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-white font-medium text-sm hover:text-amber transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </Link>
      </div>

      {/* Responsive Wrapper: mobile rounded-top sheet / PC split card */}
      <div className="flex-1 lg:flex-none w-full lg:max-w-5xl bg-white rounded-t-3xl lg:rounded-3xl shadow-2xl overflow-hidden lg:grid lg:grid-cols-12">
        {/* Desktop Left Branding Panel */}
        <div className="hidden lg:flex lg:col-span-5 bg-[#0C162B] text-white p-10 flex-col justify-between border-r border-white/10">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-white/80 font-medium text-sm hover:text-amber transition-colors mb-10"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Welcome</span>
            </Link>

            <Logo dark size="lg" />

            <h2 className="text-2xl font-bold mt-8 mb-2">
              Share your auto, split the fare
            </h2>
            <p className="text-sm text-white/70 leading-relaxed">
              Log in to post your route, match with nearby riders on an
              overlapping schedule, and save on every trip.
            </p>
          </div>

          <div className="flex items-center gap-4 pt-8 border-t border-white/10">
            <div
              className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-3xl shrink-0"
              aria-hidden="true"
            >
              🛺
            </div>
            <p className="text-xs text-white/75 leading-relaxed">
              Synced with your ShareE account so your active requests and ride
              history stay up to date across phone and PC.
            </p>
          </div>
        </div>

        {/* Form Panel */}
        <div className="lg:col-span-7 px-6 pt-8 pb-10 sm:px-10 sm:py-12">
          <div className="max-w-md mx-auto">
            <h1 className="text-2xl sm:text-3xl font-bold text-navy mb-1.5">
              Welcome Back
            </h1>
            <p className="text-sm text-grey-text mb-7">
              Log in to find your auto-rickshaw buddy
            </p>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="bg-white rounded-2xl border border-divider divide-y divide-divider overflow-hidden">
                <div className="px-4 py-3.5">
                  <label
                    htmlFor="login-email"
                    className="block text-[11px] font-medium uppercase tracking-wider text-grey-text mb-1"
                  >
                    Email
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-transparent text-sm sm:text-base font-medium text-ink placeholder:text-grey-text/60 focus:outline-none"
                    required
                  />
                </div>

                <div className="px-4 py-3.5">
                  <label
                    htmlFor="login-password"
                    className="block text-[11px] font-medium uppercase tracking-wider text-grey-text mb-1"
                  >
                    Password
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full bg-transparent text-sm sm:text-base font-medium text-ink placeholder:text-grey-text/60 focus:outline-none"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="p-1 text-grey-text hover:text-navy transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={resetting}
                  className="text-sm font-semibold text-navy hover:text-amber transition-colors disabled:opacity-60"
                >
                  {resetting ? "Sending reset link..." : "Forgot password?"}
                </button>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-14 rounded-2xl bg-amber text-navy font-bold text-base flex items-center justify-center gap-2 hover:brightness-95 active:scale-[0.99] transition disabled:opacity-70"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Logging in...</span>
                  </>
                ) : (
                  "Log In"
                )}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-grey-text">
              Don&apos;t have an account?{" "}
              <Link
                href="/signup/"
                className="font-bold text-navy hover:text-amber transition-colors"
              >
                Sign Up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
