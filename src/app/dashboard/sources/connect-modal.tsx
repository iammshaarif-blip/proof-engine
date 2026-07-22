"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { toast } from "react-hot-toast";

const sourceTypes = [
  { value: "g2", name: "G2", fields: [{ key: "api_key", label: "G2 API Key", type: "password" }, { key: "webhook_secret", label: "Webhook Secret", type: "password" }] },
  { value: "intercom", name: "Intercom", fields: [{ key: "access_token", label: "Access Token", type: "password" }, { key: "workspace_id", label: "Workspace ID", type: "text" }] },
  { value: "zendesk", name: "Zendesk", fields: [{ key: "subdomain", label: "Subdomain", type: "text" }, { key: "api_token", label: "API Token", type: "password" }] },
  { value: "trustpilot", name: "Trustpilot", fields: [{ key: "api_key", label: "API Key", type: "password" }] },
  { value: "fathom", name: "Fathom", fields: [{ key: "api_key", label: "API Key", type: "password" }] },
  { value: "freshdesk", name: "Freshdesk", fields: [{ key: "domain", label: "Domain", type: "text" }, { key: "api_key", label: "API Key", type: "password" }] },
  { value: "capterra", name: "Capterra", fields: [{ key: "api_key", label: "API Key", type: "password" }] },
  { value: "google_reviews", name: "Google Reviews", fields: [{ key: "place_id", label: "Place ID", type: "text" }, { key: "api_key", label: "API Key", type: "password" }] },
  { value: "zoom", name: "Zoom", fields: [{ key: "client_id", label: "Client ID", type: "text" }, { key: "client_secret", label: "Client Secret", type: "password" }] },
  { value: "google_meet", name: "Google Meet", fields: [{ key: "client_id", label: "Client ID", type: "text" }, { key: "client_secret", label: "Client Secret", type: "password" }] },
];

export function ConnectSourceModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [selectedType, setSelectedType] = useState<string>("");
  const [config, setConfig] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const current = sourceTypes.find(s => s.value === selectedType);

  async function handleConnect() {
    if (!selectedType) { toast.error("Select a source type"); return; }
    setLoading(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { toast.error("Not authenticated"); return; }

      const { data: profile } = await supabase.from("profiles").select("team_id").eq("id", user.id).maybeSingle();
      if (!profile) { toast.error("No team"); return; }

      const { error } = await supabase.from("sources").upsert({
        team_id: profile.team_id,
        source_type: selectedType,
        name: current?.name || selectedType,
        config,
        status: "connected",
      }, { onConflict: "team_id, source_type" });

      if (error) { toast.error(error.message); return; }
      toast.success(`${current?.name} connected`);
      onClose();
      window.location.reload();
    } catch { toast.error("Failed to connect"); }
    setLoading(false);
  }

  return (
    <Modal open={open} onClose={onClose} title="Connect Data Source">
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-2">
          {sourceTypes.map((st) => (
            <button key={st.value} onClick={() => { setSelectedType(st.value); setConfig({}); }}
              className={`p-3 border rounded-lg text-left text-sm transition ${selectedType === st.value ? "border-amber-400 bg-amber-50/30" : "border-border-light hover:border-border-strong"}`}>
              <span className="font-medium">{st.name}</span>
            </button>
          ))}
        </div>
        {current && (
          <div className="flex flex-col gap-3 pt-2 border-t border-border-light">
            {current.fields.map((field) => (
              <div key={field.key} className="flex flex-col gap-1">
                <label className="text-xs font-medium text-text-secondary">{field.label}</label>
                <input type={field.type} value={config[field.key] || ""} onChange={(e) => setConfig({ ...config, [field.key]: e.target.value })}
                  className="px-3 py-2 border border-border-light rounded-md bg-surface-base text-sm text-text-primary placeholder:text-text-tertiary focus:border-amber-400 outline-none transition" />
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="flex gap-3 pt-2">
        <Button variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
        <Button variant="primary" size="sm" onClick={handleConnect} disabled={loading || !selectedType}>
          {loading ? "Connecting..." : "Connect"}
        </Button>
      </div>
    </Modal>
  );
}
