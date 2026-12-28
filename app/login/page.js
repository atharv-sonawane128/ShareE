"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { ArrowLeft, Car, Eye, EyeOff, Loader2 } from "lucide-react";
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
      <div className="min-h-screen bg-[#0E1017] flex flex-col items-center justify-center p-6">
        <div className="w-11 h-11 rounded-full border-[3px] border-[#2A2E3D] border-t-[#D4F639] animate-spin mb-4" />
        <p className="text-sm font-medium text-[#9499AB]">Loading ShareE...</p>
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
    <div className="relative min-h-screen overflow-x-hidden bg-[#0E1017] text-[#F4F6FA] flex flex-col lg:items-center lg:justify-center lg:p-8">
      {/* Subtle background lighting & gradient depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(220,227,212,0.6),transparent_70%)]" />
        <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[#D4F639]/[0.08] blur-3xl" />
        <div className="absolute bottom-0 right-0 h-[28rem] w-[28rem] rounded-full bg-[#232836]/50 blur-3xl" />
      </div>

      {/* Mobile top bar */}
      <div className="relative z-10 px-6 pt-6 pb-6 max-w-md w-full mx-auto lg:hidden flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[#F4F6FA] font-medium text-sm hover:text-[#D4F639] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </Link>
        <Logo size="md" />
      </div>

      {/* Responsive Wrapper: mobile rounded-top sheet / PC split card */}
      <div className="relative z-10 flex-1 lg:flex-none w-full lg:max-w-5xl bg-[#181B24] border border-[#2A2E3D] rounded-t-3xl lg:rounded-3xl shadow-[0_24px_60px_-15px_rgba(18,59,45,0.2)] overflow-hidden lg:grid lg:grid-cols-12">
        {/* Desktop Left Branding Panel */}
        <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-b from-[#F4F6FA] to-[#0D2B21] text-[#181B24] p-10 flex-col justify-between border-r border-[#F4F6FA]">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-[#232836] font-medium text-sm hover:text-[#D4F639] transition-colors mb-10"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Welcome</span>
            </Link>

            <Logo dark size="lg" />

            <h2 className="text-2xl font-bold text-[#181B24] mt-8 mb-2">
              Share your ride,{" "}
              <span className="text-[#D4F639]">split the fare</span>
            </h2>
            <p className="text-sm text-[#232836]/85 leading-relaxed">
              Log in to post your route, match with nearby riders on an
              overlapping schedule, and save on every trip.
            </p>
          </div>

          <div className="flex items-center gap-4 pt-8 border-t border-[#181B24]/15">
            <div
              className="w-12 h-12 rounded-2xl bg-[#D4F639]/15 border border-[#D4F639]/30 flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <Car className="w-5 h-5 text-[#D4F639]" />
            </div>
            <p className="text-xs text-[#232836]/85 leading-relaxed">
              Synced with your ShareE account so your active requests and ride
              history stay up to date across phone and PC.
            </p>
          </div>
        </div>

        {/* Form Panel */}
        <div className="lg:col-span-7 px-6 pt-8 pb-10 sm:px-10 sm:py-12 bg-[#181B24]">
          <div className="max-w-md mx-auto">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#F4F6FA] mb-1.5">
              Welcome Back
            </h1>
            <p className="text-sm text-[#9499AB] mb-7">
              Log in to find your travel buddy
            </p>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="bg-[#0E1017]/55 rounded-2xl border border-[#2A2E3D] divide-y divide-[#2A2E3D] overflow-hidden focus-within:border-[#F4F6FA]/40 transition-colors">
                <div className="px-4 py-3.5">
                  <label
                    htmlFor="login-email"
                    className="block text-[11px] font-medium uppercase tracking-wider text-[#9499AB] mb-1"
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
                    className="w-full bg-transparent text-sm sm:text-base font-medium text-[#F4F6FA] placeholder:text-[#9499AB]/65 focus:outline-none"
                    required
                  />
                </div>

                <div className="px-4 py-3.5">
                  <label
                    htmlFor="login-password"
                    className="block text-[11px] font-medium uppercase tracking-wider text-[#9499AB] mb-1"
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
                      className="w-full bg-transparent text-sm sm:text-base font-medium text-[#F4F6FA] placeholder:text-[#9499AB]/65 focus:outline-none"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="p-1 text-[#9499AB] hover:text-[#F4F6FA] transition-colors"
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
                  className="text-sm font-semibold text-[#F4F6FA] hover:text-[#D4F639] transition-colors disabled:opacity-60"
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
                className="w-full h-[52px] rounded-xl bg-[#D4F639] text-[#181B24] font-semibold text-base flex items-center justify-center gap-2 shadow-[0_10px_30px_-10px_rgba(229,104,53,0.4)] hover:bg-[#d65b29] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4F639] focus-visible:ring-offset-2 focus-visible:ring-offset-[#181B24] transition-all duration-200 disabled:opacity-70"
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

            <p className="mt-7 text-center text-sm text-[#9499AB]">
              Don&apos;t have an account?{" "}
              <Link
                href="/signup/"
                className="font-bold text-[#F4F6FA] hover:text-[#D4F639] transition-colors"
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
