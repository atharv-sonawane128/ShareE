"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-page-bg flex flex-col items-center justify-center p-6">
        <div className="w-12 h-12 rounded-full border-4 border-divider border-t-amber animate-spin mb-4" />
        <p className="text-sm font-medium text-grey-text">
          Loading your ShareE session...
        </p>
      </div>
    );
  }

  return children;
}
