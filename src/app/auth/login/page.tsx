import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-10 h-10 bg-amber-500 rounded-md text-white font-bold text-sm mb-4">
            P
          </div>
          <h1 className="text-xl font-semibold text-text-primary">Proof Engine</h1>
          <p className="text-sm text-text-secondary mt-1">
            Sign in to manage your customer proof pipeline
          </p>
        </div>

        <div className="bg-surface-elevated border border-border-light rounded-xl p-6">
          <LoginForm />
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-text-tertiary">
            By signing in, you agree to our terms of service.
          </p>
        </div>
      </div>
    </div>
  );
}
