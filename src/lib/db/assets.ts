import { createClient } from "@/lib/supabase/server";

export async function getAssets(teamId: string, options?: { asset_type?: string }) {
  const supabase = await createClient();
  let query = supabase
    .from("assets")
    .select("*")
    .eq("team_id", teamId)
    .order("created_at", { ascending: false });

  if (options?.asset_type) {
    query = query.eq("asset_type", options.asset_type);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getAssetById(assetId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("assets")
    .select("*")
    .eq("id", assetId)
    .single();
  if (error) throw error;
  return data;
}
