import { createAIClient } from "./client";

interface ExtractedProof {
  company: string;
  industry: string;
  problem: string;
  solution: string;
  result: string;
  quote: string;
  marketing_angle: string;
}

const EXTRACTION_PROMPT = `You are a Customer Proof Extraction Engine. Analyze the following customer conversation, review, or transcript and extract structured proof points.

Extract:
1. **company** — the customer's company name (or "Anonymous" if unknown)
2. **industry** — the industry vertical
3. **problem** — what challenge they faced (1-2 sentences)
4. **solution** — what they used/tried (1-2 sentences)
5. **result** — a quantified or clearly stated outcome (1 sentence, include numbers if present)
6. **quote** — the most powerful direct quote (verbatim, up to 3 sentences)
7. **marketing_angle** — a compelling narrative hook (e.g., "How {Company} Achieved {Result}")

Respond in JSON format only:
{ "company": "...", "industry": "...", "problem": "...", "solution": "...", "result": "...", "quote": "...", "marketing_angle": "..." }`;

export async function extractProof(content: string): Promise<ExtractedProof> {
  const client = createAIClient();

  const response = await client.chat.completions.create({
    model: "deepseek-chat",
    messages: [
      { role: "system", content: EXTRACTION_PROMPT },
      { role: "user", content },
    ],
    response_format: { type: "json_object" },
    temperature: 0.1,
  });

  const text = response.choices[0]?.message?.content;
  if (!text) throw new Error("No response from AI");

  return JSON.parse(text) as ExtractedProof;
}

const CASE_STUDY_PROMPT = `You are a Marketing Content Writer. Based on the following proof points, write a compelling case study.

Proof points:
{{proofs}}

Format:
# Case Study: {{company}}

## Challenge
[2-3 paragraphs about the problem]

## Solution
[2-3 paragraphs about how they used our product]

## Results
[Key metrics and outcomes]

## Customer Quote
[The most powerful quote]`;

const LINKEDIN_POST_PROMPT = `Write a LinkedIn post based on these proof points. Start with a hook. Include a measurable result. End with a soft CTA.

Proof points:
{{proofs}}

Format:
[Post content without markdown formatting]`;

const TESTIMONIAL_PROMPT = `Extract a short testimonial from these proof points. 2-3 sentences maximum. Include the quote and a one-line result.

Proof points:
{{proofs}}`;

export async function generateContent(
  assetType: "case_study" | "linkedin_post" | "testimonial",
  proofsText: string
): Promise<string> {
  const client = createAIClient();

  const promptMap = {
    case_study: CASE_STUDY_PROMPT,
    linkedin_post: LINKEDIN_POST_PROMPT,
    testimonial: TESTIMONIAL_PROMPT,
  };

  const systemPrompt = promptMap[assetType].replace("{{proofs}}", proofsText);

  const response = await client.chat.completions.create({
    model: "deepseek-chat",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: "Generate the asset based on these proof points." },
    ],
    temperature: 0.7,
  });

  return response.choices[0]?.message?.content || "";
}
