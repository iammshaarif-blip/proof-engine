import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const supabase = createAdminClient();

    const externalId = body.data?.item?.id || `intercom-${Date.now()}`;
    const contentParts: string[] = [];

    // Extract conversation parts
    if (body.data?.item?.conversation_parts?.conversation_parts) {
      for (const part of body.data.item.conversation_parts.conversation_parts) {
        if (part.body) contentParts.push(part.body);
      }
    }

    const content = contentParts.join("\n\n");
    if (!content) {
      return NextResponse.json({ error: "No conversation content" }, { status: 400 });
    }

    const { data: sources } = await supabase
      .from("sources")
      .select("team_id")
      .eq("source_type", "intercom")
      .limit(1);

    if (!sources?.length) {
      return NextResponse.json({ error: "No Intercom source configured" }, { status: 404 });
    }

    await supabase.from("raw_ingestions").upsert({
      team_id: sources[0].team_id,
      source_type: "intercom",
      external_id: externalId,
      content,
      metadata: body.data?.item || {},
      status: "pending",
    }, {
      onConflict: "source_type, external_id",
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Intercom webhook error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
