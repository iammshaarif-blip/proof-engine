"use server";

import { createClient } from "@/lib/supabase/server";
import { getCurrentTeam } from "@/lib/db/teams";
import { getProofsByIds } from "@/lib/db/proofs";
import { generateContent } from "@/lib/ai/extraction";
import { generateAssetSchema } from "@/lib/utils/validators";
import { revalidatePath } from "next/cache";

export async function generateAsset(params: {
  proof_ids: string[];
  asset_type: "case_study" | "linkedin_post" | "testimonial";
}) {
  const profile = await getCurrentTeam();

  // Validate
  const parsed = generateAssetSchema.safeParse(params);
  if (!parsed.success) {
    throw new Error(parsed.error.errors[0]?.message || "Invalid input");
  }

  // Fetch proofs
  const proofs = await getProofsByIds(params.proof_ids);

  if (proofs.length === 0) {
    throw new Error("No proof points found");
  }

  // Format proofs for the prompt
  const proofsText = proofs.map((p) =>
    `Company: ${p.company}\nIndustry: ${p.industry || "N/A"}\nProblem: ${p.problem || "N/A"}\nSolution: ${p.solution || "N/A"}\nResult: ${p.result || "N/A"}\nQuote: "${p.quote || "N/A"}"\n---`
  ).join("\n");

  // Generate content via AI
  const content = await generateContent(params.asset_type, proofsText);

  // Generate a title
  const companyList = proofs.map((p) => p.company).join(", ");
  const title =
    params.asset_type === "case_study"
      ? `How ${companyList} Achieved Results with Automation`
      : params.asset_type === "linkedin_post"
        ? `LinkedIn Post — ${companyList}`
        : `Testimonial — ${proofs[0]?.company || "Customer"}`;

  // Store in DB
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("assets")
    .insert({
      team_id: profile.team_id,
      asset_type: params.asset_type,
      title,
      content,
      proof_ids: params.proof_ids,
      status: "draft",
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/generate");
  return { id: data.id, title: data.title, content: data.content };
}
