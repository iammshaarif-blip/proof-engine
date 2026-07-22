"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { GeneratorForm } from "./generator-form";
import { createClient } from "@/lib/supabase/client";

export default function GeneratePage() {
  const [proofs, setProofs] = useState<any[]>([]);
  const [assets, setAssets] = useState<any[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setError("Not authenticated"); return; }

        const { data: profile } = await supabase.from("profiles").select("team_id").eq("id", user.id).maybeSingle();
        if (!profile) { setError("No profile"); return; }

        const { data: p } = await supabase.from("proofs").select("*").eq("team_id", profile.team_id).eq("status", "approved").limit(50);
        const { data: a } = await supabase.from("assets").select("*").eq("team_id", profile.team_id).order("created_at", { ascending: false });

        setProofs(p || []);
        setAssets(a || []);
      } catch (err: any) {
        setError(err?.message || "Failed to load");
      }
    })();
  }, []);

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Asset Generator</h1>
          <p className="text-sm text-text-secondary max-w-lg mt-1">Turn approved proof points into ready-to-publish marketing assets.</p>
        </div>
      </div>
      {error ? (
        <Card className="p-8 text-center"><p className="text-sm text-text-secondary">{error}</p></Card>
      ) : (
        <>
          <Card>
            <div className="px-6 py-4 border-b border-border-light">
              <span className="text-sm font-semibold">Select proof points</span>
              <p className="text-xs text-text-tertiary mt-0.5">Only approved proofs are available.</p>
            </div>
            <GeneratorForm proofs={proofs} />
          </Card>
          {assets.length > 0 && (
            <Card>
              <div className="px-6 py-4 border-b border-border-light"><span className="text-sm font-semibold">Recently Generated</span></div>
              <div className="divide-y divide-border-light">
                {assets.slice(0, 5).map((asset: any) => (
                  <div key={asset.id} className="px-6 py-4 flex items-center justify-between gap-4">
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="text-sm font-medium truncate">{asset.title}</span>
                      <div className="flex items-center gap-2">
                        <Badge status={asset.status || "draft"} />
                        <span className="text-xs text-text-tertiary">{asset.asset_type?.replace("_", " ")}</span>
                      </div>
                    </div>
                    <Button variant="secondary" size="sm">View</Button>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      )}
    </>
  );
}
