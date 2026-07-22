"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { toast } from "react-hot-toast";

const statusFlow = [
  { status: "draft", label: "Draft", next: "approved" },
  { status: "approved", label: "Approved", next: "published" },
  { status: "published", label: "Published", next: "archived" },
  { status: "archived", label: "Archived", next: null },
];

export default function ProofDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [proof, setProof] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  async function load() {
    try {
      const supabase = createClient();
      const { data } = await supabase.from("proofs").select("*").eq("id", params.id).single();
      setProof(data);
    } catch { /* ignore */ }
    setLoading(false);
  }

  useEffect(() => { load(); }, [params.id]);

  async function updateStatus(newStatus: string) {
    setUpdating(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("proofs").update({ status: newStatus }).eq("id", params.id);
      if (error) { toast.error(error.message); return; }
      toast.success(`Moved to ${newStatus}`);
      load();
    } catch { toast.error("Failed to update"); }
    setUpdating(false);
  }

  async function handleDelete() {
    if (!confirm("Delete this proof point?")) return;
    try {
      const supabase = createClient();
      await supabase.from("proofs").delete().eq("id", params.id);
      toast.success("Deleted");
      router.push("/dashboard/proofs");
    } catch { toast.error("Failed to delete"); }
  }

  if (loading) return <div className="flex flex-col gap-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-4 w-32" /><Skeleton className="h-24 w-full" /></div>;
  if (!proof) return (
    <div className="text-center py-16">
      <p className="text-sm text-text-secondary">Proof not found.</p>
      <Link href="/dashboard/proofs" className="text-xs text-amber-600 hover:underline mt-2 inline-block">&larr; Back</Link>
    </div>
  );

  const currentIdx = statusFlow.findIndex(s => s.status === proof.status);
  const nextStatus = currentIdx >= 0 ? statusFlow[currentIdx].next : null;

  return (
    <>
      <Link href="/dashboard/proofs" className="inline-flex items-center gap-1 text-xs text-text-tertiary hover:text-text-secondary transition">&larr; Back</Link>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{proof.company}</h1>
          <div className="flex items-center gap-3 mt-1">
            <Badge status={proof.status} />
            <span className="text-[0.6875rem] text-text-tertiary uppercase tracking-wider">{proof.industry}</span>
            <span className="text-[0.6875rem] text-text-tertiary">Source: {proof.source_type}</span>
          </div>
        </div>
        <div className="flex gap-2">
          {nextStatus && (
            <Button variant="primary" size="sm" onClick={() => updateStatus(nextStatus)} disabled={updating}>
              {updating ? "..." : `Move to ${nextStatus.charAt(0).toUpperCase() + nextStatus.slice(1)}`}
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={handleDelete} className="text-error hover:bg-error-bg">Delete</Button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-5"><span className="text-[0.6875rem] font-semibold text-text-tertiary uppercase">Problem</span><p className="text-sm mt-1">{proof.problem || "—"}</p></Card>
        <Card className="p-5"><span className="text-[0.6875rem] font-semibold text-text-tertiary uppercase">Solution</span><p className="text-sm mt-1">{proof.solution || "—"}</p></Card>
      </div>
      <Card className="p-5"><span className="text-[0.6875rem] font-semibold text-text-tertiary uppercase">Result</span><p className="text-lg font-semibold text-teal-600 mt-1">{proof.result || "—"}</p></Card>
      {proof.quote && <Card className="p-5"><span className="text-[0.6875rem] font-semibold text-text-tertiary uppercase">Quote</span><blockquote className="mt-3 pl-4 border-l-4 border-amber-400 italic text-sm text-text-secondary leading-relaxed">&quot;{proof.quote}&quot;</blockquote></Card>}
      {proof.marketing_angle && <Card className="p-5"><span className="text-[0.6875rem] font-semibold text-text-tertiary uppercase">Marketing Angle</span><span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-50 text-amber-700 text-xs font-medium mt-2">{proof.marketing_angle}</span></Card>}
      <div className="flex items-center gap-2 text-xs text-text-tertiary">
        <span>Confidence: {(proof.confidence * 100).toFixed(0)}%</span>
        <span>&middot;</span>
        <span>Extracted: {new Date(proof.extracted_at || proof.created_at).toLocaleDateString()}</span>
      </div>
    </>
  );
}
