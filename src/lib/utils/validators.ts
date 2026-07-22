import { z } from "zod";

export const proofInsertSchema = z.object({
  company: z.string().min(1, "Company name is required"),
  industry: z.string().optional(),
  problem: z.string().optional(),
  solution: z.string().optional(),
  result: z.string().optional(),
  quote: z.string().optional(),
  marketing_angle: z.string().optional(),
  source_type: z.string().min(1),
  source_id: z.string().optional(),
});

export const sourceConnectSchema = z.object({
  source_type: z.enum([
    "g2", "capterra", "trustpilot", "google_reviews",
    "intercom", "zendesk", "freshdesk",
    "fathom", "zoom", "google_meet",
  ]),
  name: z.string().min(1),
  config: z.record(z.unknown()).optional(),
});

export const generateAssetSchema = z.object({
  proof_ids: z.array(z.string()).min(1, "Select at least one proof point"),
  asset_type: z.enum(["case_study", "linkedin_post", "testimonial"]),
});
