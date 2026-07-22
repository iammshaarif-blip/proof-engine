"use server";

import { createClient } from "@/lib/supabase/server";
import { getCurrentTeam } from "@/lib/db/teams";
import { extractProof } from "@/lib/ai/extraction";
import { revalidatePath } from "next/cache";

export async function extractRawIngestion(ingestionId: string) {
  const profile = await getCurrentTeam();
  const supabase = await createClient();

  // Get the ingestion
  const { data: ingestion, error: fetchError } = await supabase
    .from("raw_ingestions")
    .select("*")
    .eq("id", ingestionId)
    .eq("team_id", profile.team_id)
    .single();

  if (fetchError || !ingestion) throw new Error("Ingestion not found");

  // Mark as processing
  await supabase
    .from("raw_ingestions")
    .update({ status: "processing" })
    .eq("id", ingestionId);

  try {
    // Extract proof via AI
    const extracted = await extractProof(ingestion.content);

    // Insert into proofs
    const { error: insertError } = await supabase.from("proofs").insert({
      team_id: profile.team_id,
      source_id: ingestion.source_id,
      raw_ingestion_id: ingestion.id,
      company: extracted.company,
      industry: extracted.industry,
      problem: extracted.problem,
      solution: extracted.solution,
      result: extracted.result,
      quote: extracted.quote,
      marketing_angle: extracted.marketing_angle,
      source_type: ingestion.source_type,
      status: "draft",
    });

    if (insertError) throw insertError;

    // Mark as extracted
    await supabase
      .from("raw_ingestions")
      .update({ status: "extracted" })
      .eq("id", ingestionId);

    revalidatePath("/proofs");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    // Mark as failed
    await supabase
      .from("raw_ingestions")
      .update({ status: "failed" })
      .eq("id", ingestionId);

    throw error;
  }
}

export async function updateProofStatus(
  proofId: string,
  status: "draft" | "approved" | "published" | "archived"
) {
  const profile = await getCurrentTeam();
  const supabase = await createClient();

  const { error } = await supabase
    .from("proofs")
    .update({ status })
    .eq("id", proofId)
    .eq("team_id", profile.team_id);

  if (error) throw error;

  revalidatePath("/proofs");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteProof(proofId: string) {
  const profile = await getCurrentTeam();
  const supabase = await createClient();

  const { error } = await supabase
    .from("proofs")
    .delete()
    .eq("id", proofId)
    .eq("team_id", profile.team_id);

  if (error) throw error;

  revalidatePath("/proofs");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function connectSource(formData: FormData) {
  const profile = await getCurrentTeam();
  const supabase = await createClient();

  const sourceType = formData.get("source_type") as string;
  const name = formData.get("name") as string;
  const configStr = formData.get("config") as string;

  const { error } = await supabase.from("sources").upsert({
    team_id: profile.team_id,
    source_type: sourceType,
    name,
    config: configStr ? JSON.parse(configStr) : {},
    status: "connected",
  }, {
    onConflict: "team_id, source_type",
  });

  if (error) throw error;

  revalidatePath("/sources");
  return { success: true };
}
