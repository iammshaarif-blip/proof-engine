"use client";

import { useEffect, useState } from "react";
import { Sidebar, Topbar } from "./Sidebar";
import { createClient } from "@/lib/supabase/client";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [email, setEmail] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        setEmail(user?.email || "");
      } catch (e) {
        console.error("DashboardShell error:", e);
      }
    })();
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Topbar email={email} />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-6 overflow-y-auto max-w-6xl flex flex-col gap-6">
          {children}
        </main>
      </div>
    </div>
  );
}
