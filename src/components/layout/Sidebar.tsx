"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";

const navSections = [
  {
    label: "Platform",
    items: [
      { label: "Dashboard", path: "/dashboard", icon: "grid" },
      { label: "Proof Library", path: "/dashboard/proofs", icon: "file" },
      { label: "Data Sources", path: "/dashboard/sources", icon: "users" },
      { label: "Upload Transcript", path: "/dashboard/upload", icon: "upload" },
    ],
  },
  {
    label: "Generate",
    items: [
      { label: "Asset Generator", path: "/dashboard/generate", icon: "sparkles" },
      { label: "Assets", path: "/dashboard/assets", icon: "file" },
    ],
  },
];

const icons: Record<string, React.ReactNode> = {
  grid: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="5" height="5" rx="1" /><rect x="9" y="3" width="5" height="5" rx="1" />
      <rect x="2" y="10" width="5" height="4" rx="1" /><rect x="9" y="10" width="5" height="4" rx="1" />
    </svg>
  ),
  file: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3v10a1 1 0 001 1h8a1 1 0 001-1V5l-3-3H4a1 1 0 00-1 1z" /><path d="M9 2v3h3" />
    </svg>
  ),
  users: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8" cy="4" r="2" /><path d="M5 12a3 3 0 016 0" /><path d="M2 14c0-2.5 2.5-4 6-4s6 1.5 6 4" />
    </svg>
  ),
  sparkles: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 2L3 14" /><path d="M3 2l10 12" />
    </svg>
  ),
  upload: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 1v9M4 5l4-4 4 4" /><path d="M2 12v2a1 1 0 001 1h10a1 1 0 001-1v-2" />
    </svg>
  ),
};

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <nav className="w-60 bg-surface-sidebar flex flex-col gap-6 px-3 py-5 overflow-y-auto" aria-label="Main navigation">
      {navSections.map((section) => (
        <div key={section.label}>
          <p className="text-[0.6875rem] font-semibold text-text-sidebar/50 uppercase tracking-wider px-2 mb-1">
            {section.label}
          </p>
          <ul className="flex flex-col gap-1">
            {section.items.map((item) => {
              const active = pathname.startsWith(item.path);
              return (
                <li key={item.path}>
                  <button
                    onClick={() => router.push(item.path)}
                    className={cn(
                      "flex items-center gap-3 w-full px-3 py-2 rounded-md text-sm font-normal transition",
                      active
                        ? "bg-amber-500/15 text-amber-300"
                        : "text-text-sidebar hover:bg-white/5 hover:text-text-sidebar-active"
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    <span className="w-4 h-4 shrink-0 opacity-70">{icons[item.icon]}</span>
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      <div className="mt-auto pt-4 border-t border-white/5">
        <p className="text-[0.6875rem] font-semibold text-text-sidebar/50 uppercase tracking-wider px-2 mb-1">
          Settings
        </p>
        <button
          onClick={() => router.push("/dashboard/settings")}
          className={cn(
            "flex items-center gap-3 w-full px-3 py-2 rounded-md text-sm font-normal transition",
            pathname === "/dashboard/settings"
              ? "bg-amber-500/15 text-amber-300"
              : "text-text-sidebar hover:bg-white/5 hover:text-text-sidebar-active"
          )}
        >
          <span className="w-4 h-4 shrink-0 opacity-70">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="8" cy="8" r="2"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.05 3.05l1.41 1.41M11.54 11.54l1.41 1.41M3.05 12.95l1.41-1.41M11.54 4.46l1.41-1.41"/></svg>
          </span>
          Settings
        </button>
      </div>
    </nav>
  );
}

export function Topbar({ email }: { email: string }) {
  const router = useRouter();
  const supabase = createClient();

  async function handleSignout() {
    await supabase.auth.signOut();
    router.push("/auth/login");
    router.refresh();
  }

  return (
    <header className="h-14 flex items-center justify-between px-6 bg-surface-elevated border-b border-border-light shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-7 h-7 bg-amber-500 rounded-md flex items-center justify-center text-white font-bold text-xs shrink-0">
          P
        </div>
        <span className="font-semibold text-sm tracking-tight">Proof Engine</span>
        <span className="text-xs text-text-tertiary hidden sm:inline">— mine customer conversations for proof</span>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-teal-500 flex items-center justify-center text-white text-[0.6875rem] font-semibold">
            {email.charAt(0).toUpperCase()}
          </div>
          <span className="text-xs text-text-secondary hidden sm:inline">{email}</span>
        </div>
        <button
          onClick={handleSignout}
          className="text-xs text-text-tertiary hover:text-text-secondary transition"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
