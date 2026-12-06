"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, MapPin, ShieldCheck, Users } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Logo from "@/components/Logo";

export default function WelcomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace("/home/");
    }
  }, [loading, user, router]);

  if (loading || user) {
    return (
      <div className="min-h-screen bg-navy flex flex-col items-center justify-center p-6">
        <div className="w-12 h-12 rounded-full border-4 border-white/20 border-t-amber animate-spin mb-4" />
        <p className="text-sm font-medium text-white/75">Loading ShareE...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-navy text-white flex flex-col justify-between px-6 py-8 sm:py-12 lg:px-10">
      <div className="w-full max-w-md lg:max-w-6xl mx-auto flex-1 flex flex-col justify-between lg:justify-center">
        {/* Mobile Top Logo */}
        <div className="flex items-center justify-center pt-2 lg:hidden">
          <Logo dark size="lg" />
        </div>

        {/* Responsive Hero Grid */}
        <div className="my-8 lg:my-0 grid grid-cols-1 lg:grid-cols-12 lg:gap-12 items-center">
          {/* Left Column (Desktop Copy + CTAs) */}
          <div className="lg:col-span-7 flex flex-col items-center text-center lg:items-start lg:text-left">
            <div className="hidden lg:block mb-8">
              <Logo dark size="lg" />
            </div>

            {/* Mobile Illustration */}
            <div
              className="lg:hidden w-40 h-40 sm:w-44 sm:h-44 rounded-full bg-white/10 border border-white/10 flex items-center justify-center mb-8 shadow-inner"
              aria-hidden="true"
            >
              <span className="text-7xl sm:text-8xl leading-none select-none">
                🛺
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mb-3 lg:mb-4">
              Welcome =)
            </h1>
            <p className="text-base sm:text-lg lg:text-xl text-white/80 max-w-xs lg:max-w-lg leading-relaxed lg:mb-8">
              Share your auto, split the fare
            </p>

            {/* Desktop Highlights */}
            <div className="hidden lg:grid grid-cols-3 gap-4 w-full max-w-xl mb-9">
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <MapPin className="w-5 h-5 text-amber mb-2" />
                <p className="text-sm font-semibold text-white">Same Route</p>
                <p className="text-xs text-white/65 mt-0.5">
                  Pick your stops &amp; travel date
                </p>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <Clock className="w-5 h-5 text-amber mb-2" />
                <p className="text-sm font-semibold text-white">Flexible Time</p>
                <p className="text-xs text-white/65 mt-0.5">
                  Overlap windows auto-match
                </p>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <Users className="w-5 h-5 text-amber mb-2" />
                <p className="text-sm font-semibold text-white">Split Fare</p>
                <p className="text-xs text-white/65 mt-0.5">
                  Travel together &amp; save
                </p>
              </div>
            </div>

            {/* Desktop CTAs */}
            <div className="hidden lg:flex items-center gap-4 w-full max-w-md">
              <Link
                href="/signup/"
                className="flex-1 h-14 rounded-2xl bg-amber text-navy font-bold text-base flex items-center justify-center hover:brightness-95 active:scale-[0.99] transition"
              >
                Create Account
              </Link>
              <Link
                href="/login/"
                className="flex-1 h-14 rounded-2xl border-[1.5px] border-white/80 bg-transparent text-white font-semibold text-base flex items-center justify-center hover:bg-white/10 active:scale-[0.99] transition"
              >
                Log In
              </Link>
            </div>
          </div>

          {/* Right Column (Desktop Showcase Card) */}
          <div className="hidden lg:flex lg:col-span-5 justify-center">
            <div className="w-full max-w-md rounded-3xl bg-white/10 border border-white/15 p-7 backdrop-blur-xs shadow-2xl">
              <div className="flex flex-col items-center text-center mb-6">
                <div
                  className="w-36 h-36 rounded-full bg-white/10 border border-white/15 flex items-center justify-center mb-5 shadow-inner"
                  aria-hidden="true"
                >
                  <span className="text-7xl leading-none select-none">🛺</span>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber/20 text-amber text-xs font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Live Auto-Match
                </span>
              </div>

              <div className="bg-white rounded-2xl p-4 text-ink space-y-3 shadow-md">
                <div className="flex items-center justify-between text-xs font-semibold text-grey-text">
                  <span>Sample Match</span>
                  <span className="text-green-dot">Buddy found! 🎉</span>
                </div>
                <div className="space-y-1.5 text-sm font-bold text-navy">
                  <div className="flex items-center gap-2.5">
                    <span className="w-3 h-3 rounded-full border-[3px] border-green-dot bg-white shrink-0" />
                    <span>Railway Station</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <MapPin className="w-3.5 h-3.5 text-amber shrink-0" />
                    <span>College Campus</span>
                  </div>
                </div>
                <div className="h-px bg-divider" />
                <div className="flex items-center justify-between text-xs text-grey-text font-medium">
                  <span>Overlapping window</span>
                  <span className="text-navy font-semibold">
                    9:00 AM – 9:30 AM
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Bottom CTAs */}
        <div className="lg:hidden space-y-3.5 pb-2">
          <Link
            href="/signup/"
            className="w-full h-14 rounded-2xl bg-amber text-navy font-bold text-base flex items-center justify-center hover:brightness-95 active:scale-[0.99] transition"
          >
            Create Account
          </Link>

          <Link
            href="/login/"
            className="w-full h-14 rounded-2xl border-[1.5px] border-white/80 bg-transparent text-white font-semibold text-base flex items-center justify-center hover:bg-white/10 active:scale-[0.99] transition"
          >
            Log In
          </Link>
        </div>
      </div>
    </main>
  );
}
