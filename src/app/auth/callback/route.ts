import { createServerClient } from "@supabase/ssr";
import { createAdminClient } from "@/lib/supabase/admin";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams, origin } = new URL(req.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => cookieStore.getAll(),
          setAll: (cookiesToSet: any[]) => {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          },
        },
      }
    );

    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        // Check if profile exists
        const { data: profile } = await supabase
          .from("profiles")
          .select("id")
          .eq("id", user.id)
          .maybeSingle();

        if (!profile) {
          // Create team + profile via admin client (bypasses RLS)
          const admin = createAdminClient();
          const slug = user.email?.split("@")[0]?.replace(/[^a-z0-9]/g, "-").slice(0, 24) || `team-${user.id.slice(0, 8)}`;
          const name = `${user.email?.split("@")[0]?.replace(/[^a-zA-Z0-9 ]/g, "") || "My"}'s Team`;

          const { data: team } = await admin
            .from("teams")
            .insert({ name, slug })
            .select()
            .single();

          if (team) {
            await admin.from("profiles").insert({
              id: user.id,
              team_id: team.id,
              email: user.email || "",
              full_name: user.user_metadata?.full_name || null,
              avatar_url: user.user_metadata?.avatar_url || null,
              role: "owner",
            });
          }
        }
      }
      return NextResponse.redirect(new URL(next, origin));
    }
  }

  return NextResponse.redirect(new URL("/auth/login?error=auth_failed", origin));
}
