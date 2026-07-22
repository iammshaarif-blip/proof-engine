import { createClient } from "@/lib/supabase/server";

export async function getProofs(teamId: string, options?: {
  status?: string;
  search?: string;
  source_type?: string;
  limit?: number;
  offset?: number;
}) {
  const supabase = await createClient();

  let query = supabase
    .from("proofs")
    .select("*")
    .eq("team_id", teamId)
    .order("created_at", { ascending: false });

  if (options?.status && options.status !== "all") {
    query = query.eq("status", options.status);
  }
  if (options?.source_type) {
    query = query.eq("source_type", options.source_type);
  }
  if (options?.search) {
    query = query.textSearch("proofs_search", options.search, {
      config: "english",
    });
  }
  if (options?.limit) {
    query = query.limit(options.limit);
  }
  if (options?.offset) {
    query = query.range(options.offset, options.offset + (options.limit || 20) - 1);
  }

  const { data, error, count } = await query;
  if (error) throw error;
  return { proofs: data || [], count };
}

export async function getProofById(proofId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("proofs")
    .select("*")
    .eq("id", proofId)
    .single();
  if (error) throw error;
  return data;
}

export async function getProofsByIds(proofIds: string[]) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("proofs")
    .select("*")
    .in("id", proofIds);
  if (error) throw error;
  return data || [];
}

export async function getProofStats(teamId: string) {
  const supabase = await createClient();

  const { data: total } = await supabase
    .from("proofs")
    .select("id", { count: "exact", head: true })
    .eq("team_id", teamId);

  const { data: approved } = await supabase
    .from("proofs")
    .select("id", { count: "exact", head: true })
    .eq("team_id", teamId)
    .eq("status", "approved");

  const { data: draft } = await supabase
    .from("proofs")
    .select("id", { count: "exact", head: true })
    .eq("team_id", teamId)
    .eq("status", "draft");

  const { data: published } = await supabase
    .from("proofs")
    .select("id", { count: "exact", head: true })
    .eq("team_id", teamId)
    .eq("status", "published");

  return {
    total: (total as any)?.count ?? 0,
    approved: (approved as any)?.count ?? 0,
    draft: (draft as any)?.count ?? 0,
    published: (published as any)?.count ?? 0,
  };
}
