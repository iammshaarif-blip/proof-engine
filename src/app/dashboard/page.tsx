"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { StatCard, Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { toast } from "react-hot-toast";

export default function DashboardPage() {
  const [stats, setStats] = useState({ total: 0, approved: 0, draft: 0, published: 0 });
  const [recent, setRecent] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [seeding, setSeeding] = useState(false);

  async function loadData() {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setError("Not authenticated"); setLoading(false); return; }

      let { data: profile } = await supabase
        .from("profiles").select("team_id").eq("id", user.id).maybeSingle();

      if (!profile) {
        const res = await fetch("/api/auth/setup-team", { method: "POST" });
        const d = await res.json();
        if (d.team_id) profile = { team_id: d.team_id };
      }

      if (profile?.team_id) {
        const { count: total } = await supabase.from("proofs").select("*", { count: "exact", head: true }).eq("team_id", profile.team_id);
        const { count: approved } = await supabase.from("proofs").select("*", { count: "exact", head: true }).eq("team_id", profile.team_id).eq("status", "approved");
        const { count: draft } = await supabase.from("proofs").select("*", { count: "exact", head: true }).eq("team_id", profile.team_id).eq("status", "draft");
        const { count: published } = await supabase.from("proofs").select("*", { count: "exact", head: true }).eq("team_id", profile.team_id).eq("status", "published");
        setStats({ total: total || 0, approved: approved || 0, draft: draft || 0, published: published || 0 });

        const { data: proofs } = await supabase.from("proofs").select("*").eq("team_id", profile.team_id).order("created_at", { ascending: false }).limit(5);
        setRecent(proofs || []);
      }
    } catch (err: any) {
      setError(err?.message || "Error loading data");
    }
    setLoading(false);
  }

  useEffect(() => { loadData(); }, []);

  async function handleSeed() {
    setSeeding(true);
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      const data = await res.json();
      if (data.error) { toast.error(data.error); } else { toast.success(`Seeded ${data.count} proof points`); loadData(); }
    } catch { toast.error("Failed to seed"); }
    setSeeding(false);
  }

  if (loading) return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="bg-surface-elevated border border-border-light rounded-xl p-5"><Skeleton className="h-3 w-20 mb-2" /><Skeleton className="h-8 w-16 mb-2" /><Skeleton className="h-3 w-24" /></div>)}
      </div>
    </div>
  );

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-text-secondary max-w-lg">Your proof pipeline — extracted, organized, and ready to use.</p>
        </div>
        <div className="flex gap-3 shrink-0">
          {stats.total === 0 && !error && (
            <Button variant="secondary" size="sm" onClick={handleSeed} disabled={seeding}>
              {seeding ? "Seeding..." : "Seed demo data"}
            </Button>
          )}
          <Link href="/dashboard/sources"><Button variant="secondary" size="sm">+ Add Source</Button></Link>
          <Link href="/dashboard/generate"><Button variant="primary" size="sm">New Asset</Button></Link>
        </div>
      </div>

      {error ? (
        <Card className="p-6 text-center"><p className="text-sm text-text-secondary">{error}</p></Card>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Total Proofs" value={stats.total} change="All sources" />
            <StatCard label="Approved" value={stats.approved} change="Ready to publish" />
            <StatCard label="Pending Review" value={stats.draft} changeDirection="down" change={`${stats.draft} need review`} />
            <StatCard label="Assets Published" value={stats.published} change={`${stats.published} live`} />
          </div>
          <Card>
            <div className="flex items-center justify-between px-6 py-5 border-b border-border-light">
              <span className="text-sm font-semibold">Recent Proof Points</span>
              <Link href="/dashboard/proofs"><Button variant="ghost" size="sm">View all &rarr;</Button></Link>
            </div>
            {recent.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <p className="text-sm text-text-secondary">No proof points yet.</p>
                <div className="flex gap-3 mt-4">
                  <Button variant="primary" size="sm" onClick={handleSeed} disabled={seeding}>Seed demo data</Button>
                  <Link href="/dashboard/sources"><Button variant="secondary" size="sm">Connect a source</Button></Link>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-border-light">
                {recent.map((proof: any) => (
                  <Link key={proof.id} href={`/dashboard/proofs/${proof.id}`} className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 px-6 py-5 hover:bg-surface-hover transition cursor-pointer">
                    <span className="font-semibold text-sm">{proof.company}</span>
                    <span className="text-sm font-semibold text-teal-600 text-right">{proof.result}</span>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-[0.6875rem] text-text-tertiary font-medium uppercase tracking-wider">{proof.industry}</span>
                      <span className="text-[0.6875rem] text-text-tertiary">{proof.source_type}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-text-secondary truncate max-w-[520px]">&quot;{proof.quote}&quot;</span>
                      <Badge status={proof.status} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Card>
          <div className="bg-surface-elevated border border-border-light rounded-xl p-6 flex items-center justify-between gap-6">
            <div className="flex flex-col gap-1">
              <span className="text-sm font-semibold">Ready to turn proof into content?</span>
              <span className="text-sm text-text-secondary max-w-sm">Generate a case study, LinkedIn post, or testimonial from your approved proof points.</span>
            </div>
            <Link href="/dashboard/generate"><Button variant="primary" size="sm">Generate now</Button></Link>
          </div>
        </>
      )}
    </>
  );
}
