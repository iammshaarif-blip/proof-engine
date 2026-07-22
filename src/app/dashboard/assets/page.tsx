"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/client";
import { toast } from "react-hot-toast";

export default function AssetsPage() {
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewing, setViewing] = useState<any>(null);

  useEffect(() => {
    (async () => {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { data: profile } = await supabase.from("profiles").select("team_id").eq("id", user.id).maybeSingle();
        if (profile) {
          const { data } = await supabase.from("assets").select("*").eq("team_id", profile.team_id).order("created_at", { ascending: false });
          setAssets(data || []);
        }
      } catch {}
      setLoading(false);
    })();
  }, []);

  if (viewing) {
    return (
      <>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{viewing.title}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge status={viewing.status} />
              <span className="text-xs text-text-tertiary">{viewing.asset_type?.replace("_", " ")}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => { navigator.clipboard.writeText(viewing.content); toast.success("Copied!"); }}>Copy</Button>
            <Button variant="primary" size="sm" onClick={() => { const blob = new Blob([viewing.content], { type: "text/markdown" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = `${viewing.title}.md`; a.click(); }}>Download</Button>
            <Button variant="ghost" size="sm" onClick={() => setViewing(null)}>Back</Button>
          </div>
        </div>
        <div className="bg-surface-base border border-border-light rounded-lg p-6 whitespace-pre-wrap text-sm leading-relaxed font-mono max-h-[600px] overflow-y-auto">{viewing.content}</div>
      </>
    );
  }

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Generated Assets</h1>
          <p className="text-sm text-text-secondary max-w-lg mt-1">View, copy, and download your generated case studies, LinkedIn posts, and testimonials.</p>
        </div>
      </div>
      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="bg-surface-elevated border border-border-light rounded-xl p-5 h-16 animate-pulse" />)}</div>
      ) : assets.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-sm text-text-secondary">No assets generated yet. Go to the Asset Generator to create one.</p>
          <a href="/dashboard/generate"><Button variant="primary" size="sm" className="mt-4">Generate asset</Button></a>
        </Card>
      ) : (
        <div className="divide-y divide-border-light bg-surface-elevated border border-border-light rounded-xl">
          {assets.map((asset: any) => (
            <button key={asset.id} onClick={() => setViewing(asset)}
              className="w-full flex items-center justify-between gap-4 px-6 py-4 hover:bg-surface-hover transition text-left">
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-sm font-medium truncate">{asset.title}</span>
                <div className="flex items-center gap-2">
                  <Badge status={asset.status || "draft"} />
                  <span className="text-xs text-text-tertiary">{asset.asset_type?.replace("_", " ")}</span>
                  <span className="text-xs text-text-tertiary">{new Date(asset.created_at).toLocaleDateString()}</span>
                </div>
              </div>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M6 3l5 5-5 5"/></svg>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
