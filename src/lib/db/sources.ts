import { createClient } from "@/lib/supabase/server";

export async function getSources(teamId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("sources")
    .select("*")
    .eq("team_id", teamId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function getSourceById(sourceId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("sources")
    .select("*")
    .eq("id", sourceId)
    .single();
  if (error) throw error;
  return data;
}
