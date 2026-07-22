import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const admin = createAdminClient();
    const slug = user.email?.split("@")[0]?.replace(/[^a-z0-9]/g, "-").slice(0, 24) || `team-${user.id.slice(0, 8)}`;

    const { data: team, error: teamError } = await admin
      .from("teams")
      .insert({ name: `${user.email?.split("@")[0] || "My"}'s Team`, slug })
      .select()
      .single();

    if (teamError) return NextResponse.json({ error: teamError.message }, { status: 500 });

    const { error: profileError } = await admin
      .from("profiles")
      .insert({
        id: user.id,
        team_id: team.id,
        email: user.email || "",
        full_name: user.user_metadata?.full_name || null,
        role: "owner",
      });

    if (profileError) return NextResponse.json({ error: profileError.message }, { status: 500 });

    return NextResponse.json({ team_id: team.id });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
