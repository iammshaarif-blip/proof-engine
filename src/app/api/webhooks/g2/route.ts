import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const supabase = createAdminClient();

    // Dedup by external_id
    const externalId = body.review?.id || `g2-${Date.now()}`;
    const company = body.review?.reviewer?.headline?.split(" at ")[1] || "Anonymous";

    // Find the team that owns this G2 source
    const { data: sources } = await supabase
      .from("sources")
      .select("team_id")
      .eq("source_type", "g2")
      .limit(1);

    if (!sources?.length) {
      return NextResponse.json({ error: "No G2 source configured" }, { status: 404 });
    }

    const content = body.review?.body || body.review?.pros || "";
    if (!content) {
      return NextResponse.json({ error: "No review content" }, { status: 400 });
    }

    await supabase.from("raw_ingestions").upsert({
      team_id: sources[0].team_id,
      source_type: "g2",
      external_id: externalId,
      content,
      metadata: body.review || {},
      status: "pending",
    }, {
      onConflict: "source_type, external_id",
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("G2 webhook error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
