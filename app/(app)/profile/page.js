"use client";

import { useState } from "react";
import Link from "next/link";
import { FileText, Hash, LogOut, Mail, Phone, ShieldCheck, Trash2, User } from "lucide-react";
import toast from "react-hot-toast";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { leaveLobby } from "@/lib/lobby";

export default function ProfilePage() {
  const { user, profile, logout } = useAuth();
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const displayName =
    profile?.name || user?.displayName || user?.email?.split("@")[0] || "Rishita";
  const email = user?.email || profile?.email || "—";
  const phone = profile?.phone || "—";
  const enrollmentNo = profile?.enrollmentNo || "—";
  const initial = displayName.charAt(0).toUpperCase() || "R";

  const handleLogout = async () => {
    try {
      await logout?.();
      toast.success("Logged out.");
    } catch {
      toast.error("Could not log out.");
    }
  };

  const handleDeleteAccount = async () => {
    if (!user?.uid) return;
    setDeleting(true);
    try {
      if (db) {
        // 1. Leave any lobbies the user is part of
        const lobbiesQ = query(
          collection(db, "lobbies"),
          where("members", "array-contains", user.uid)
        );
        const lobbiesSnap = await getDocs(lobbiesQ);
        await Promise.all(
          lobbiesSnap.docs.map((d) =>
            leaveLobby({ lobbyId: d.id, uid: user.uid })
          )
        );

        // 2. Delete enrollment claim if present
        if (profile?.enrollmentNo) {
          const normId = String(profile.enrollmentNo)
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, "");
          if (normId) {
            await deleteDoc(doc(db, "enrollments", normId)).catch(() => {});
          }
        }

        // 3. Delete user profile document
        await deleteDoc(doc(db, "users", user.uid));
      }

      // 4. Delete Firebase Auth user
      if (user.delete) {
        await user.delete();
      }
      await logout?.();
      setConfirmDeleteOpen(false);
      toast.success("Account and all user details deleted.");
    } catch {
      toast.error("Please re-authenticate before deleting your account.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-md md:max-w-2xl mx-auto px-4 md:px-6 pt-6 md:pt-8 pb-28 md:pb-12 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Profile</h1>
        <p className="text-xs text-grey-text mt-0.5">
          Your account details and preferences
        </p>
      </div>

      {/* Profile Card */}
      <div className="rounded-3xl bg-surface border border-divider p-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-lime text-[#0E1017] font-extrabold text-xl flex items-center justify-center shrink-0">
          {initial}
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-ink truncate">{displayName}</h2>
          <p className="text-xs text-grey-text truncate">{email}</p>
        </div>
      </div>

      {/* Profile Details */}
      <div className="rounded-3xl bg-surface border border-divider p-4 space-y-3.5 text-sm">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-grey-text">
            <User className="w-4 h-4 text-lime" />
            Name
          </span>
          <span className="font-semibold text-ink">{displayName}</span>
        </div>
        <div className="h-px bg-divider" />
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-grey-text">
            <Mail className="w-4 h-4 text-lime" />
            Email
          </span>
          <span className="font-semibold text-ink truncate max-w-[200px]">
            {email}
          </span>
        </div>
        <div className="h-px bg-divider" />
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-grey-text">
            <Phone className="w-4 h-4 text-lime" />
            Phone
          </span>
          <span className="font-semibold text-ink">{phone}</span>
        </div>
        <div className="h-px bg-divider" />
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-grey-text">
            <Hash className="w-4 h-4 text-lime" />
            Enrollment No.
          </span>
          <span className="font-semibold text-ink">{enrollmentNo}</span>
        </div>
        <div className="h-px bg-divider" />
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-grey-text">
            <ShieldCheck className="w-4 h-4 text-lime" />
            Status
          </span>
          <span className="font-semibold text-emerald-400">
            {profile?.verified ? "Verified" : "Active"}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-3 pt-2">
        <Link
          href="/privacy-policy/"
          className="w-full py-3.5 rounded-full bg-surface border border-divider text-ink font-semibold text-sm flex items-center justify-center gap-2 hover:bg-surface-elevated transition-colors"
        >
          <FileText className="w-4 h-4 text-lime" />
          <span>Privacy Policy</span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full py-3.5 rounded-full bg-surface border border-divider text-ink font-semibold text-sm flex items-center justify-center gap-2 hover:bg-surface-elevated transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>

        <button
          type="button"
          onClick={() => setConfirmDeleteOpen(true)}
          className="w-full py-3.5 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-red-500/20 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          <span>Delete account</span>
        </button>
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDeleteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm px-4"
          onClick={() => !deleting && setConfirmDeleteOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-surface border border-divider p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-ink">Delete account?</h3>
            <p className="text-xs text-grey-text leading-relaxed">
              This will permanently delete your profile, enrollment claim,
              active lobby memberships, and account. This action cannot be
              undone.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDeleteOpen(false)}
                className="flex-1 h-11 rounded-full bg-surface-elevated text-ink text-sm font-semibold hover:bg-divider transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteAccount}
                className="flex-1 h-11 rounded-full bg-red-500 text-white text-sm font-bold hover:bg-red-600 transition-colors disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
