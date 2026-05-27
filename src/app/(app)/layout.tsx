"use client";

import { AppNav } from "@/components/nav/AppNav";
import { AppProvider } from "@/components/providers/AppProvider";
import { AuthSessionProvider } from "@/components/providers/AuthSessionProvider";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { DemoBanner } from "@/components/demo/DemoBanner";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthSessionProvider>
      <QueryProvider>
        <AppProvider>
          <div className="app">
            <AppNav />
            <div className="app__main">
              <DemoBanner />
              {children}
            </div>
          </div>
        </AppProvider>
      </QueryProvider>
    </AuthSessionProvider>
  );
}
