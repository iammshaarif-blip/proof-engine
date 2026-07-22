"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

export default function ProofsPage() {
  const [proofs, setProofs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: profile } = await supabase.from("profiles").select("team_id").eq("id", user.id).maybeSingle();
      if (!profile) return;

      let query = supabase.from("proofs").select("*").eq("team_id", profile.team_id).order("created_at", { ascending: false }).limit(50);
      if (status !== "all") query = query.eq("status", status);

      const { data } = await query;
      setProofs(data || []);
    } catch {}
    setLoading(false);
  }, [status]);

  useEffect(() => { load(); }, [load]);

  const filtered = search
    ? proofs.filter((p) => (p.company + " " + p.quote + " " + p.industry).toLowerCase().includes(search.toLowerCase()))
    : proofs;

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Proof Library</h1>
          <p className="text-sm text-text-secondary max-w-lg">Every extracted proof point from your customer conversations.</p>
        </div>
        <Link href="/dashboard/generate"><Button variant="primary" size="sm">New Asset</Button></Link>
      </div>
      <Card>
        <div className="px-6 py-3 border-b border-border-light flex items-center justify-between gap-4 flex-wrap">
          <div className="flex gap-2 flex-wrap">
            {["all", "draft", "approved", "published", "archived"].map((s) => (
              <button key={s} onClick={() => setStatus(s)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition ${status === s ? "bg-amber-50 border-amber-300 text-amber-700" : "bg-surface-base border-border-light text-text-secondary hover:border-border-strong"}`}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
          <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") setSearch(searchInput); }}
            placeholder="Search company or quote..." className="px-3 py-1.5 border border-border-light rounded-md bg-surface-base text-xs text-text-primary placeholder:text-text-tertiary focus:border-amber-400 outline-none transition w-48" />
        </div>
        {loading ? (
          <div className="p-6 space-y-4">{[1,2,3,4].map(i => <div key={i} className="flex gap-4"><Skeleton className="h-4 w-32" /><Skeleton className="h-4 w-24 ml-auto" /></div>)}</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm text-text-secondary">{search ? "No matches." : "No proof points yet. Seed demo data from the dashboard."}</p>
          </div>
        ) : (
          <div className="divide-y divide-border-light">
            {filtered.map((proof: any) => (
              <Link key={proof.id} href={`/dashboard/proofs/${proof.id}`}
                className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 px-6 py-5 hover:bg-surface-hover transition cursor-pointer">
                <span className="font-semibold text-sm">{proof.company}</span>
                <span className="text-sm font-semibold text-teal-600 text-right">{proof.result}</span>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-[0.6875rem] text-text-tertiary font-medium uppercase tracking-wider">{proof.industry}</span>
                  <span className="text-[0.6875rem] text-text-tertiary">{proof.source_type}</span>
                </div>
                <div className="flex items-center gap-3 justify-self-end">
                  <span className="text-sm text-text-secondary truncate max-w-[400px]">&quot;{proof.quote}&quot;</span>
                  <Badge status={proof.status} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
