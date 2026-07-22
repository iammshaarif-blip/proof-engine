import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

const SEED_DATA = [
  { company: "ABC Corp", industry: "SaaS", problem: "Manual reporting took 5 hours per week", solution: "Automated dashboards with real-time data", result: "Saved 10 hrs/week", quote: "We finally stopped wasting time on spreadsheets. The automation handles everything now.", marketing_angle: "How ABC Corp automated reporting", source_type: "intercom", status: "approved" },
  { company: "XYZ Ltd", industry: "Fintech", problem: "Customer onboarding took 2 weeks", solution: "Automated KYC verification pipeline", result: "Reduced onboarding by 60%", quote: "What used to take a week now takes two days. Our customers notice the difference.", marketing_angle: "XYZ Ltd accelerated onboarding", source_type: "g2", status: "published" },
  { company: "DEF Inc", industry: "E-Commerce", problem: "Support team overwhelmed by repetitive tickets", solution: "Self-service knowledge base with AI search", result: "Cut support tickets by 40%", quote: "The knowledge base answered questions before customers even needed to ask.", marketing_angle: "DEF Inc reduced support tickets", source_type: "zendesk", status: "approved" },
  { company: "FreshCo", industry: "Retail", problem: "Deploying to production was risky and slow", solution: "CI/CD pipeline with automated testing", result: "Deployments 3x faster", quote: "We went from shipping once a month to shipping every week.", marketing_angle: "FreshCo accelerated deployments", source_type: "fathom", status: "draft" },
  { company: "TrailBlazer", industry: "Logistics", problem: "Analytics reports took days to generate", solution: "Real-time analytics dashboard", result: "Time-to-insight: 2 days &rarr; 15 min", quote: "We used to wait days for reports. Now I check the dashboard before my first coffee.", marketing_angle: "TrailBlazer sped up analytics", source_type: "intercom", status: "published" },
  { company: "NovaTech", industry: "Healthcare", problem: "Compliance reporting was a manual nightmare", solution: "Automated compliance checks", result: "Saves 15 hrs/month", quote: "Compliance used to be our biggest time sink. Now it runs in the background.", marketing_angle: "NovaTech automated compliance", source_type: "trustpilot", status: "draft" },
  { company: "OpenGrid", industry: "Energy", problem: "Customer data scattered across 5 systems", solution: "Unified data platform", result: "Single source of truth for 200k customers", quote: "We had data in five different systems. Now everyone looks at the same numbers.", marketing_angle: "OpenGrid unified customer data", source_type: "g2", status: "approved" },
  { company: "BlueRidge", industry: "Manufacturing", problem: "Unplanned downtime was costing millions", solution: "IoT predictive maintenance", result: "Reduced unplanned downtime 45%", quote: "We catch issues before they become failures. The line keeps running.", marketing_angle: "BlueRidge slashed production downtime", source_type: "fathom", status: "draft" },
  { company: "CoreVault", industry: "Cybersecurity", problem: "Security team overwhelmed by false alerts", solution: "AI-powered threat triage", result: "97% reduction in false alerts", quote: "Our team stopped chasing ghosts. Real threats get real attention now.", marketing_angle: "CoreVault eliminated alert fatigue", source_type: "g2", status: "approved" },
];

export async function POST() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const { data: profile } = await supabase
      .from("profiles")
      .select("team_id")
      .eq("id", user.id)
      .maybeSingle();
    if (!profile) return NextResponse.json({ error: "No team" }, { status: 400 });

    const admin = createAdminClient();

    // Delete existing proofs for this team (clean seed)
    await admin.from("proofs").delete().eq("team_id", profile.team_id);

    const toInsert = SEED_DATA.map((d) => ({
      ...d,
      team_id: profile.team_id,
    }));

    const { data, error } = await admin.from("proofs").insert(toInsert).select();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ count: data?.length || 0 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
