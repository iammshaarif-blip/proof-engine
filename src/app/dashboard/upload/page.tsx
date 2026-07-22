"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { toast } from "react-hot-toast";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [company, setCompany] = useState("");
  const [sourceType, setSourceType] = useState("fathom");
  const [uploading, setUploading] = useState(false);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !company) { toast.error("File and company name required"); return; }
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("company", company);
      form.append("source_type", sourceType);

      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json();
      if (data.error) { toast.error(data.error); return; }
      toast.success("Uploaded! Processing extraction...");
      setFile(null);
      setCompany("");
    } catch { toast.error("Upload failed"); }
    setUploading(false);
  }

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Upload Transcript</h1>
          <p className="text-sm text-text-secondary max-w-lg mt-1">Upload a Fathom, Zoom, or Google Meet transcript for proof extraction.</p>
        </div>
      </div>
      <Card className="p-6 max-w-lg">
        <form onSubmit={handleUpload} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-text-secondary">Company name</label>
            <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g. ABC Corp" required
              className="px-3 py-2 border border-border-light rounded-md bg-surface-base text-sm text-text-primary focus:border-amber-400 outline-none transition" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-text-secondary">Source type</label>
            <select value={sourceType} onChange={(e) => setSourceType(e.target.value)}
              className="px-3 py-2 border border-border-light rounded-md bg-surface-base text-sm text-text-primary focus:border-amber-400 outline-none transition cursor-pointer">
              <option value="fathom">Fathom</option>
              <option value="zoom">Zoom</option>
              <option value="google_meet">Google Meet</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-text-secondary">Transcript file</label>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-border-light rounded-lg p-8 cursor-pointer hover:border-border-strong transition bg-surface-base">
              {file ? (
                <div className="text-center">
                  <span className="text-sm font-medium">{file.name}</span>
                  <span className="text-xs text-text-tertiary block mt-1">{(file.size / 1024).toFixed(1)} KB</span>
                  <button type="button" onClick={() => setFile(null)} className="text-xs text-amber-600 hover:underline mt-2">Remove</button>
                </div>
              ) : (
                <div className="text-center">
                  <div className="text-2xl mb-2 opacity-30">📄</div>
                  <span className="text-sm text-text-secondary">Drop a transcript here, or click to browse</span>
                  <span className="text-xs text-text-tertiary block mt-1">.txt, .vtt, .srt, .json</span>
                </div>
              )}
              <input type="file" accept=".txt,.vtt,.srt,.json,.docx,.pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} className="hidden" />
            </label>
          </div>
          <Button type="submit" variant="primary" disabled={uploading || !file || !company}>
            {uploading ? "Uploading..." : "Upload & Extract"}
          </Button>
        </form>
      </Card>
    </>
  );
}
