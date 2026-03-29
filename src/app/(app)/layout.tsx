"use client";

import { AuthProvider } from "@/components/auth/auth-provider";
import { DemoBanner } from "@/components/auth/demo-banner";
import { Sidebar } from "@/components/layout/sidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <DemoBanner />
      <div className="flex h-screen pt-9">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </AuthProvider>
  );
}
