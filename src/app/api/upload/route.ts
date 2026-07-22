import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const company = formData.get("company") as string;
    const sourceType = formData.get("source_type") as string || "fathom";

    if (!file || !company) {
      return NextResponse.json({ error: "File and company name required" }, { status: 400 });
    }

    const supabase = createAdminClient();
    const content = await file.text();
    const externalId = `upload-${Date.now()}-${file.name}`;

    // Get the team (first profile for demo — in production use API key or user token)
    const { data: profiles } = await supabase
      .from("profiles")
      .select("team_id")
      .limit(1);

    if (!profiles?.length) {
      return NextResponse.json({ error: "No team found" }, { status: 404 });
    }

    // Upload file to storage
    const { data: storageData, error: storageError } = await supabase.storage
      .from("transcripts")
      .upload(`uploads/${Date.now()}-${file.name}`, file, {
        contentType: file.type || "text/plain",
      });

    if (storageError) {
      console.error("Storage error:", storageError);
    }

    await supabase.from("raw_ingestions").insert({
      team_id: profiles[0].team_id,
      source_type: sourceType,
      external_id: externalId,
      content,
      metadata: { company, file_name: file.name },
      file_path: storageData?.path || null,
      status: "pending",
    });

    return NextResponse.json({ success: true, message: "Transcript uploaded and queued for extraction" });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
