"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { createClient } from "@/lib/supabase/client";
import { ConnectSourceModal } from "./connect-modal";
import { toast } from "react-hot-toast";

const sourceMeta: Record<string, { name: string; icon: string }> = {
  g2: { name: "G2", icon: "⭐" }, capterra: { name: "Capterra", icon: "🛒" },
  trustpilot: { name: "Trustpilot", icon: "🔍" }, google_reviews: { name: "Google Reviews", icon: "⭐" },
  intercom: { name: "Intercom", icon: "💬" }, zendesk: { name: "Zendesk", icon: "🎫" },
  freshdesk: { name: "Freshdesk", icon: "🎫" }, fathom: { name: "Fathom", icon: "🎙" },
  zoom: { name: "Zoom", icon: "📹" }, google_meet: { name: "Google Meet", icon: "📹" },
};

export default function SourcesPage() {
  const [sources, setSources] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [syncing, setSyncing] = useState(false);

  async function load() {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: profile } = await supabase.from("profiles").select("team_id").eq("id", user.id).maybeSingle();
      if (profile) {
        const { data } = await supabase.from("sources").select("*").eq("team_id", profile.team_id);
        setSources(data || []);
      }
    } catch {}
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleSync(type: string) {
    setSyncing(true);
    try {
      const res = await fetch("/api/cron/sync-sources");
      const data = await res.json();
      toast.success(`Synced ${data.synced || 0} sources`);
      load();
    } catch { toast.error("Sync failed"); }
    setSyncing(false);
  }

  if (loading) return <div className="grid grid-cols-2 md:grid-cols-3 gap-4">{[1,2,3,4,5,6].map(i => <div key={i} className="bg-surface-elevated border border-border-light rounded-xl p-5"><Skeleton className="h-4 w-24 mb-3" /><Skeleton className="h-3 w-32 mb-2" /><Skeleton className="h-3 w-20" /></div>)}</div>;

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Data Sources</h1>
          <p className="text-sm text-text-secondary max-w-lg mt-1">Connect review platforms, support desks, and meeting tools.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => handleSync("all")} disabled={syncing}>{syncing ? "Syncing..." : "Sync all"}</Button>
          <Button variant="primary" size="sm" onClick={() => setShowModal(true)}>+ Connect</Button>
        </div>
      </div>
      <ConnectSourceModal open={showModal} onClose={() => setShowModal(false)} />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {Object.entries(sourceMeta).map(([type, meta]) => {
          const source = sources.find((s: any) => s.source_type === type);
          return (
            <Card key={type} className="p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">{meta.icon} {meta.name}</span>
                <span className={`text-[0.6875rem] font-medium flex items-center gap-1.5 ${source ? "text-success" : "text-text-tertiary"}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${source ? "bg-success" : "bg-text-tertiary"}`} />
                  {source ? "Connected" : "Disconnected"}
                </span>
              </div>
              <p className="text-xs text-text-tertiary">{source?.last_sync_at ? `Last sync: ${new Date(source.last_sync_at).toLocaleDateString()}` : "Not connected"}</p>
              {!source && <Button variant="secondary" size="sm" className="mt-auto" onClick={() => setShowModal(true)}>Connect</Button>}
            </Card>
          );
        })}
      </div>
    </>
  );
}
