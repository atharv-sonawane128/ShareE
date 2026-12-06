"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, Compass, Home, User } from "lucide-react";
import Logo from "./Logo";

const NAV_ITEMS = [
  { href: "/home/", label: "Home", icon: Home },
  { href: "/explore/", label: "Explore", icon: Compass },
  { href: "/rides/", label: "My Rides", icon: Clock },
  { href: "/profile/", label: "Profile", icon: User },
];

export default function NavBar() {
  const pathname = usePathname() || "/";
  const normalizedPath = pathname.replace(/\/$/, "") || "/";

  const isActive = (href) => {
    const normalizedHref = href.replace(/\/$/, "");
    return (
      normalizedPath === normalizedHref ||
      normalizedPath.startsWith(`${normalizedHref}/`)
    );
  };

  return (
    <>
      {/* Desktop Top Navigation */}
      <header className="hidden md:block sticky top-0 z-40 bg-page-bg/95 backdrop-blur border-b border-divider">
        <div className="max-w-6xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/home/" aria-label="ShareE Home">
            <Logo />
          </Link>

          <nav className="flex items-center gap-2" aria-label="Main navigation">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-colors ${
                    active
                      ? "text-navy font-semibold bg-navy/5"
                      : "text-inactive-nav font-medium hover:text-navy hover:bg-navy/5"
                  }`}
                >
                  <Icon className="w-4 h-4" strokeWidth={active ? 2.4 : 2} />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Mobile Fixed Bottom Navigation */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-page-bg border-t border-divider px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-4 max-w-md mx-auto">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-colors ${
                  active
                    ? "text-navy font-semibold"
                    : "text-inactive-nav font-medium"
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 2} />
                <span className="text-[11px] leading-none">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
