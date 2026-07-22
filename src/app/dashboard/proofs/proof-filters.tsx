"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/Button";

export function ProofFilters({ currentStatus, currentSearch }: { currentStatus: string; currentSearch: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function setFilter(status: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (status === "all") { params.delete("status"); } else { params.set("status", status); }
    router.push(`/dashboard/proofs?${params.toString()}`);
  }

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const q = form.get("search") as string;
    const params = new URLSearchParams(searchParams.toString());
    if (q) { params.set("search", q); } else { params.delete("search"); }
    router.push(`/dashboard/proofs?${params.toString()}`);
  }

  const filters = [
    { label: "All", value: "all" },
    { label: "Draft", value: "draft" },
    { label: "Approved", value: "approved" },
    { label: "Published", value: "published" },
  ];

  return (
    <div className="px-6 py-3 border-b border-border-light flex items-center justify-between gap-4">
      <div className="flex gap-2 flex-wrap">
        {filters.map((f) => (
          <Chip key={f.value} label={f.label} active={currentStatus === f.value} onClick={() => setFilter(f.value)} />
        ))}
      </div>
      <form onSubmit={handleSearch} className="flex items-center gap-2">
        <input name="search" defaultValue={currentSearch} placeholder="Search proofs..."
          className="px-3 py-1.5 border border-border-light rounded-md bg-surface-base text-xs text-text-primary placeholder:text-text-tertiary focus:border-amber-400 outline-none transition w-48" />
        <Button type="submit" variant="secondary" size="sm">Search</Button>
      </form>
    </div>
  );
}
