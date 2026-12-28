"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, Home, ListTodo, User } from "lucide-react";
import Logo from "./Logo";

const NAV_ITEMS = [
  { href: "/home/", label: "Home", icon: Home },
  { href: "/requests/", label: "Requests", icon: ListTodo },
  { href: "/history/", label: "History", icon: Clock },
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
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm transition-colors ${active
                    ? "bg-lime text-[#0E1017] font-semibold"
                    : "text-inactive-nav font-medium hover:text-ink hover:bg-surface-elevated"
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
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface/95 backdrop-blur-md border-t border-divider px-3 pt-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom))]"
        aria-label="Mobile navigation"
      >
        <div className="flex items-center justify-around max-w-md mx-auto">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center justify-center gap-2 py-2 px-4 rounded-full transition-all ${active
                  ? "bg-lime text-[#0E1017] font-semibold shadow-sm"
                  : "text-inactive-nav hover:text-ink"
                  }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 2} />
                {active && <span className="text-xs leading-none">{label}</span>}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
