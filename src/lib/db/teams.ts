import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function getCurrentTeam() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Find existing profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("team_id, role, email, full_name")
    .eq("id", user.id)
    .maybeSingle();

  if (profile) return profile;

  // No profile — create team + profile using admin client (bypasses RLS)
  const admin = createAdminClient();
  const slug = user.email?.split("@")[0]?.replace(/[^a-z0-9]/g, "-").slice(0, 24) || `team-${user.id.slice(0, 8)}`;
  const name = `${user.email?.split("@")[0]?.replace(/[^a-zA-Z0-9 ]/g, "") || "My"}'s Team`;

  const { data: team, error: teamError } = await admin
    .from("teams")
    .insert({ name, slug })
    .select()
    .single();

  if (teamError || !team) throw new Error("Failed to create team");

  const { data: newProfile, error: profileError } = await admin
    .from("profiles")
    .insert({
      id: user.id,
      team_id: team.id,
      email: user.email || "",
      full_name: user.user_metadata?.full_name || null,
      avatar_url: user.user_metadata?.avatar_url || null,
      role: "owner",
    })
    .select("team_id, role, email, full_name")
    .single();

  if (profileError || !newProfile) throw new Error("Failed to create profile");

  return newProfile;
}
