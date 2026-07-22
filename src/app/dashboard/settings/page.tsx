"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/client";

export default function SettingsPage() {
  const [info, setInfo] = useState({ role: "", email: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setError("Not authenticated"); return; }

        const { data: profile } = await supabase.from("profiles").select("role, email").eq("id", user.id).maybeSingle();
        if (profile) setInfo({ role: profile.role, email: profile.email });
      } catch (err: any) {
        setError(err?.message || "Failed to load");
      }
    })();
  }, []);

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
          <p className="text-sm text-text-secondary max-w-lg mt-1">Configure extraction rules, approval workflows, and team access.</p>
        </div>
      </div>
      {error ? (
        <Card className="p-8 text-center"><p className="text-sm text-text-secondary">{error}</p></Card>
      ) : (
        <>
          <Card className="p-6">
            <span className="text-sm font-semibold">Workspace</span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
              <div><span className="text-xs font-medium text-text-secondary">Role</span><p className="text-sm capitalize">{info.role || "—"}</p></div>
              <div><span className="text-xs font-medium text-text-secondary">Email</span><p className="text-sm">{info.email || "—"}</p></div>
            </div>
          </Card>
          <Card className="p-6"><span className="text-sm font-semibold">Extraction</span><p className="text-xs text-text-tertiary mt-2">Fine-tuning and confidence thresholds coming soon.</p></Card>
          <Card className="p-6"><span className="text-sm font-semibold">Team</span><p className="text-xs text-text-tertiary mt-2">Team management coming soon.</p></Card>
        </>
      )}
    </>
  );
}
