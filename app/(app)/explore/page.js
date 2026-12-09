"use client";

import Link from "next/link";
import { Compass, IndianRupee, MapPin, Sparkles, Timer } from "lucide-react";

const UPCOMING_FEATURES = [
  {
    icon: MapPin,
    title: "Popular Corridors",
    description:
      "See high-frequency auto routes like Railway Station to College Campus at a glance.",
  },
  {
    icon: IndianRupee,
    title: "Fare Split Estimator",
    description:
      "Preview estimated per-person auto fares before posting your trip request.",
  },
  {
    icon: Timer,
    title: "Peak Commute Windows",
    description:
      "Discover the busiest departure times for faster buddy matching.",
  },
];

export default function ExplorePage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-navy">Explore</h1>
        <p className="text-sm text-grey-text mt-1">
          Discover routes, fare estimates, and commute trends.
        </p>
      </div>

      <div className="bg-navy rounded-3xl p-6 sm:p-8 lg:p-10 text-surface shadow-lg mb-6">
        <div className="bg-surface rounded-2xl p-6 sm:p-8 text-ink flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex items-start gap-4 sm:gap-5 max-w-xl">
            <div className="w-14 h-14 rounded-2xl bg-amber/15 text-amber flex items-center justify-center shrink-0">
              <Compass className="w-7 h-7" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy/5 text-navy text-xs font-semibold mb-2.5">
                <Sparkles className="w-3.5 h-3.5 text-amber" />
                Coming soon
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-navy mb-1.5">
                Popular Routes &amp; Fare Estimates
              </h2>
              <p className="text-sm text-grey-text leading-relaxed">
                Soon you&apos;ll be able to browse busy auto-rickshaw corridors,
                estimated split fares, and campus commute hotspots right here.
              </p>
            </div>
          </div>

          <Link
            href="/home/"
            className="w-full lg:w-auto lg:px-8 h-14 rounded-2xl bg-amber text-surface font-bold text-base inline-flex items-center justify-center hover:brightness-95 transition shrink-0"
          >
            Back to Home
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {UPCOMING_FEATURES.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="bg-surface rounded-2xl border border-divider p-5 flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-page-bg text-navy flex items-center justify-center mb-3.5">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-navy mb-1">{title}</h3>
              <p className="text-xs sm:text-sm text-grey-text leading-relaxed">
                {description}
              </p>
            </div>
            <span className="mt-4 inline-block text-[11px] font-semibold uppercase tracking-wider text-inactive-nav">
              Coming soon
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
