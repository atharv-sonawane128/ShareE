"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Clock,
  Route,
  Sparkles,
  User,
  Wallet,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Logo from "@/components/Logo";

const FEATURES = [
  {
    icon: Route,
    title: "Smart Routes",
    description: "Connect with people travelling your way.",
  },
  {
    icon: Clock,
    title: "Flexible Timing",
    description: "Find rides that match your schedule.",
  },
  {
    icon: Wallet,
    title: "Shared Fare",
    description: "Travel together and reduce costs.",
  },
];

export default function WelcomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace("/home/");
    }
  }, [loading, user, router]);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  if (loading || user) {
    return (
      <div className="min-h-screen bg-[#F2EAD7] flex flex-col items-center justify-center p-6">
        <div className="w-11 h-11 rounded-full border-[3px] border-[#DED6C4] border-t-[#E56835] animate-spin mb-4" />
        <p className="text-sm font-medium text-[#77745E]">Loading ShareE...</p>
      </div>
    );
  }

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#F2EAD7] text-[#123B2D] flex flex-col">
      {/* Subtle background lighting & gradient depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(220,227,212,0.6),transparent_70%)]" />
        <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[#E56835]/[0.08] blur-3xl" />
        <div className="absolute bottom-0 right-0 h-[28rem] w-[28rem] rounded-full bg-[#DCE3D4]/50 blur-3xl" />
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 w-full max-w-6xl mx-auto flex-1 flex flex-col justify-center px-5 py-8 sm:px-8 sm:py-12 lg:px-10 lg:py-16">
        {/* Top Brand Bar */}
        <header
          className={`flex items-center justify-between mb-10 sm:mb-12 lg:mb-14 transition-all duration-500 ease-out motion-reduce:transition-none ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
          }`}
        >
          <Logo size="lg" />
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#DED6C4] bg-[#FAF7EE] px-3.5 py-1.5 text-xs font-medium text-[#123B2D]">
            <Sparkles className="w-3.5 h-3.5 text-[#E56835]" aria-hidden="true" />
            Smart Ride Sharing
          </span>
        </header>

        {/* Two-Column Hero Grid */}
        <section
          aria-labelledby="hero-heading"
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
        >
          {/* Left Column: Copy, CTAs, Feature Cards */}
          <div
            className={`lg:col-span-7 flex flex-col items-start text-left transition-all duration-700 ease-out motion-reduce:transition-none ${
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
            }`}
          >
            <h1
              id="hero-heading"
              className="text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight leading-[1.1] text-[#123B2D] mb-5"
            >
              Your Route.{" "}
              <span className="block sm:inline">Your People.</span>{" "}
              <span className="block text-[#E56835] mt-1 sm:mt-1.5">
                Your Savings.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#77745E] max-w-xl leading-relaxed mb-8">
              Find people travelling your way. Share your ride, split the fare,
              and make every journey more affordable.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto mb-10 lg:mb-12">
              <Link
                href="/signup/"
                className="group inline-flex items-center justify-center gap-2 h-[52px] px-7 rounded-xl bg-[#E56835] text-[#FAF7EE] font-semibold text-base shadow-[0_10px_30px_-10px_rgba(229,104,53,0.4)] hover:bg-[#d65b29] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E56835] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F2EAD7] transition-all duration-200"
              >
                <span>Get Started</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>

              <Link
                href="/login/"
                className="inline-flex items-center justify-center h-[52px] px-7 rounded-xl border border-[#123B2D]/35 bg-transparent text-[#123B2D] font-semibold text-base hover:bg-[#123B2D]/[0.06] hover:border-[#123B2D]/60 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123B2D]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F2EAD7] transition-all duration-200"
              >
                Log In
              </Link>
            </div>

            {/* Feature Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 w-full">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="h-full flex flex-col rounded-2xl bg-[#FAF7EE] border border-[#DED6C4] p-4 shadow-sm hover:border-[#123B2D]/25 transition-all duration-200"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#E56835]/10 border border-[#E56835]/20 flex items-center justify-center mb-3 shrink-0">
                    <Icon
                      className="w-[18px] h-[18px] text-[#E56835]"
                      aria-hidden="true"
                    />
                  </div>
                  <h2 className="text-sm font-semibold text-[#123B2D] mb-1">
                    {title}
                  </h2>
                  <p className="text-xs text-[#77745E] leading-relaxed">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Ride Matching Preview Card */}
          <div
            className={`lg:col-span-5 flex justify-center lg:justify-end transition-all duration-700 delay-100 ease-out motion-reduce:transition-none ${
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            <div className="relative w-full max-w-md">
              {/* Soft orange ambient glow behind preview card */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 rounded-3xl bg-[#E56835]/[0.09] blur-2xl"
              />

              <div className="relative rounded-3xl bg-gradient-to-b from-[#123B2D] to-[#0D2B21] border border-[#123B2D] p-5 sm:p-6 shadow-[0_24px_60px_-15px_rgba(18,59,45,0.35)]">
                {/* Preview Header */}
                <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[#FAF7EE]/15">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-2 h-2 rounded-full bg-[#E56835]"
                      aria-hidden="true"
                    />
                    <span className="text-sm font-semibold text-[#FAF7EE] tracking-tight">
                      Live Route Matching
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCE3D4]/15 border border-[#DCE3D4]/30 px-2.5 py-1 text-[11px] font-semibold text-[#DCE3D4]">
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-[#DCE3D4]"
                      aria-hidden="true"
                    />
                    Demo Preview
                  </span>
                </div>

                {/* Route Information */}
                <div className="rounded-2xl bg-[#FAF7EE] border border-[#DED6C4] p-4 mb-4">
                  <div className="relative flex flex-col gap-5">
                    {/* Vertical connecting route line */}
                    <div
                      aria-hidden="true"
                      className="absolute left-[9px] top-4 bottom-4 w-px bg-gradient-to-b from-[#123B2D]/50 via-[#DED6C4] to-[#E56835]/80"
                    />

                    {/* Starting Location */}
                    <div className="relative flex items-center gap-3.5">
                      <span
                        className="relative z-10 w-5 h-5 rounded-full bg-[#123B2D]/15 border border-[#123B2D]/40 flex items-center justify-center shrink-0"
                        aria-hidden="true"
                      >
                        <span className="w-2 h-2 rounded-full bg-[#123B2D]" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] uppercase tracking-wider font-medium text-[#77745E]">
                          Pickup
                        </p>
                        <p className="text-sm font-semibold text-[#123B2D] truncate">
                          Railway Station
                        </p>
                      </div>
                    </div>

                    {/* Destination */}
                    <div className="relative flex items-center gap-3.5">
                      <span
                        className="relative z-10 w-5 h-5 rounded-full bg-[#E56835]/15 border border-[#E56835]/45 flex items-center justify-center shrink-0"
                        aria-hidden="true"
                      >
                        <span className="w-2 h-2 rounded-full bg-[#E56835]" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] uppercase tracking-wider font-medium text-[#77745E]">
                          Destination
                        </p>
                        <p className="text-sm font-semibold text-[#123B2D] truncate">
                          College Campus
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Matching Information */}
                <div className="rounded-2xl bg-[#F2EAD7] border border-[#DED6C4] p-4 mb-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-[#77745E]">
                      Suggested Match
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#123B2D]">
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#E56835]"
                        aria-hidden="true"
                      />
                      Match Found
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-full bg-[#E56835]/15 border border-[#E56835]/30 flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      <User className="w-5 h-5 text-[#E56835]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#123B2D]">
                        Travel Buddy
                      </p>
                      <p className="text-xs text-[#77745E]">Shared route</p>
                    </div>
                  </div>
                </div>

                {/* Fare Section */}
                <div className="flex items-center justify-between rounded-2xl bg-[#FAF7EE] border border-[#DED6C4] px-4 py-3">
                  <span className="text-xs font-medium text-[#77745E]">
                    Fare Sharing
                  </span>
                  <span className="text-sm font-bold text-[#E56835]">
                    Split Fairly
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
