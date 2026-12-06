"use client";

import ProtectedRoute from "@/components/ProtectedRoute";
import NavBar from "@/components/NavBar";

export default function AppGroupLayout({ children }) {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-page-bg flex flex-col">
        <NavBar />
        <main className="flex-1 pb-24 md:pb-10">{children}</main>
      </div>
    </ProtectedRoute>
  );
}
