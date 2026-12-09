"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { LogOut, Mail, Phone, User as UserIcon } from "lucide-react";
import toast from "react-hot-toast";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { ProfileSkeleton } from "@/components/Skeleton";

export default function ProfilePage() {
  const router = useRouter();
  const { user, profile, logout } = useAuth();

  const [userDoc, setUserDoc] = useState(profile);
  const [loadingProfile, setLoadingProfile] = useState(!profile);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchOwnProfile() {
      if (!db || !user?.uid) {
        setLoadingProfile(false);
        return;
      }

      try {
        const snap = await getDoc(doc(db, "users", user.uid));
        if (active && snap.exists()) {
          setUserDoc(snap.data());
        }
      } catch (err) {
        console.error("Failed to load profile:", err);
        toast.error("Could not load profile details.");
      } finally {
        if (active) {
          setLoadingProfile(false);
        }
      }
    }

    fetchOwnProfile();
    return () => {
      active = false;
    };
  }, [user?.uid]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      toast.success("Logged out.");
      router.replace("/");
    } catch (err) {
      console.error("Logout error:", err);
      toast.error("Could not log out. Please try again.");
      setLoggingOut(false);
    }
  };

  const displayName =
    userDoc?.name || profile?.name || user?.displayName || "ShareE Rider";
  const displayEmail =
    userDoc?.email || profile?.email || user?.email || "—";
  const displayPhone = userDoc?.phone || profile?.phone || "Not set";

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-navy">Profile</h1>
        <p className="text-sm text-grey-text mt-1">
          Manage your ShareE account details.
        </p>
      </div>

      {loadingProfile ? (
        <ProfileSkeleton />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Left Identity Card */}
          <div className="md:col-span-5 space-y-4">
            <div className="bg-navy rounded-3xl p-6 sm:p-8 text-surface text-center shadow-lg">
              <div
                className="w-20 h-20 rounded-full bg-amber/15 border border-amber/30 flex items-center justify-center mx-auto mb-3 text-amber select-none"
                aria-hidden="true"
              >
                <UserIcon className="w-9 h-9" />
              </div>
              <h2 className="text-xl font-bold text-surface">{displayName}</h2>
              <p className="text-sm text-sage/80 mt-0.5 break-all">
                {displayEmail}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full h-14 rounded-2xl border-[1.5px] border-navy bg-transparent text-navy font-bold text-base flex items-center justify-center gap-2 hover:bg-navy/5 active:scale-[0.99] transition disabled:opacity-60"
            >
              <LogOut className="w-5 h-5" />
              <span>{loggingOut ? "Logging out..." : "Log out"}</span>
            </button>
          </div>

          {/* Right Account Details */}
          <div className="md:col-span-7 bg-surface rounded-3xl border border-divider divide-y divide-divider overflow-hidden">
            <div className="px-6 py-4 bg-page-bg/50">
              <h3 className="text-sm font-bold text-navy">
                Account Information
              </h3>
            </div>

            <div className="flex items-center gap-4 px-6 py-5">
              <div className="w-10 h-10 rounded-xl bg-page-bg flex items-center justify-center text-navy shrink-0">
                <UserIcon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wider text-grey-text">
                  Name
                </p>
                <p className="text-sm sm:text-base font-semibold text-ink truncate">
                  {displayName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 px-6 py-5">
              <div className="w-10 h-10 rounded-xl bg-page-bg flex items-center justify-center text-navy shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wider text-grey-text">
                  Email
                </p>
                <p className="text-sm sm:text-base font-semibold text-ink truncate">
                  {displayEmail}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 px-6 py-5">
              <div className="w-10 h-10 rounded-xl bg-page-bg flex items-center justify-center text-navy shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wider text-grey-text">
                  Phone
                </p>
                <p className="text-sm sm:text-base font-semibold text-ink truncate">
                  {displayPhone}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
