"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { generateAsset } from "@/lib/actions/generation";
import { toast } from "react-hot-toast";

type Proof = any;

const assetTypes = [
  { value: "case_study", label: "Case Study", icon: "📄", desc: "Structured story with challenge, solution, results." },
  { value: "linkedin_post", label: "LinkedIn Post", icon: "💼", desc: "Social-formatted post with hook and results." },
  { value: "testimonial", label: "Testimonial", icon: "💬", desc: "Short quote block for website or landing page." },
] as const;

export function GeneratorForm({ proofs }: { proofs: Proof[] }) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [assetType, setAssetType] = useState<string>("");
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ id: string; title: string; content: string } | null>(null);

  function toggleProof(id: string) {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelectedIds(next);
  }

  function handleGenerate() {
    if (selectedIds.size === 0) { toast.error("Select at least one proof point"); return; }
    if (!assetType) { toast.error("Select an asset type"); return; }
    startTransition(async () => {
      try {
        const data = await generateAsset({ proof_ids: Array.from(selectedIds), asset_type: assetType as any });
        setResult(data);
        toast.success("Asset generated!");
      } catch (err) { toast.error(err instanceof Error ? err.message : "Failed to generate asset"); }
    });
  }

  if (result) {
    return (
      <div className="p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div><h3 className="font-semibold text-sm">{result.title}</h3><span className="text-xs text-text-tertiary">{assetType.replace("_", " ")}</span></div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => { navigator.clipboard.writeText(result.content); toast.success("Copied!"); }}>Copy</Button>
            <Button variant="primary" size="sm" onClick={() => { setResult(null); setSelectedIds(new Set()); setAssetType(""); }}>Generate another</Button>
          </div>
        </div>
        <div className="bg-surface-base border border-border-light rounded-lg p-5 whitespace-pre-wrap text-sm leading-relaxed max-h-[500px] overflow-y-auto font-mono text-xs">{result.content}</div>
      </div>
    );
  }

  return (
    <div className="p-6 flex flex-col gap-5">
      {proofs.length === 0 ? (
        <div className="py-8 text-center"><p className="text-sm text-text-secondary">No approved proof points yet.</p></div>
      ) : (
        <div className="max-h-60 overflow-y-auto divide-y divide-border-light border border-border-light rounded-lg">
          {proofs.map((proof) => (
            <label key={proof.id} className="flex items-center gap-3 px-4 py-3 hover:bg-surface-hover cursor-pointer transition">
              <input type="checkbox" checked={selectedIds.has(proof.id)} onChange={() => toggleProof(proof.id)}
                className="w-4 h-4 rounded border-border-default text-amber-500 focus:ring-amber-400" />
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-sm font-medium">{proof.company}</span>
                <span className="text-xs text-text-tertiary truncate">"{proof.quote}"</span>
              </div>
              <Badge status={proof.status} />
            </label>
          ))}
        </div>
      )}
      <div>
        <span className="text-xs font-medium text-text-secondary mb-2 block">Asset type</span>
        <div className="grid grid-cols-3 gap-3">
          {assetTypes.map((type) => (
            <button key={type.value} onClick={() => setAssetType(type.value)}
              className={`p-4 border rounded-lg text-left transition cursor-pointer ${assetType === type.value ? "border-amber-400 bg-amber-50/30" : "border-border-light hover:border-border-strong"}`}>
              <span className="text-lg block mb-1">{type.icon}</span>
              <span className="text-xs font-semibold block">{type.label}</span>
              <span className="text-[0.6875rem] text-text-tertiary block mt-0.5">{type.desc}</span>
            </button>
          ))}
        </div>
      </div>
      <Button variant="primary" onClick={handleGenerate} disabled={isPending || selectedIds.size === 0 || !assetType}>
        {isPending ? "Generating..." : `Generate (${selectedIds.size} proofs)`}
      </Button>
    </div>
  );
}
