import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  try {
    const supabase = createAdminClient();

    const { data: sources } = await supabase
      .from("sources")
      .select("*")
      .eq("status", "connected");

    if (!sources?.length) {
      return NextResponse.json({ message: "No connected sources" });
    }

    let synced = 0;

    for (const source of sources) {
      try {
        switch (source.source_type) {
          case "g2": break;
          case "trustpilot": break;
          default: break;
        }
        await supabase
          .from("sources")
          .update({ last_sync_at: new Date().toISOString() })
          .eq("id", source.id);
        synced++;
      } catch (err) {
        console.error(`Sync error:`, err);
      }
    }

    return NextResponse.json({ synced, total: sources.length });
  } catch (err) {
    console.error("Cron error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
