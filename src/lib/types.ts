export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      teams: {
        Row: { id: string; name: string; slug: string; created_at: string; updated_at: string };
        Insert: { id?: string; name: string; slug: string; created_at?: string; updated_at?: string };
        Update: { id?: string; name?: string; slug?: string; created_at?: string; updated_at?: string };
      };
      profiles: {
        Row: { id: string; team_id: string; email: string; full_name: string | null; avatar_url: string | null; role: "owner" | "admin" | "member"; created_at: string; updated_at: string };
        Insert: { id: string; team_id: string; email: string; full_name?: string | null; avatar_url?: string | null; role?: "owner" | "admin" | "member"; created_at?: string; updated_at?: string };
        Update: { id?: string; team_id?: string; email?: string; full_name?: string | null; avatar_url?: string | null; role?: "owner" | "admin" | "member"; created_at?: string; updated_at?: string };
      };
      sources: {
        Row: { id: string; team_id: string; source_type: string; name: string; config: Json; status: "connected" | "disconnected" | "error"; last_sync_at: string | null; created_at: string; updated_at: string };
        Insert: { id?: string; team_id: string; source_type: string; name: string; config?: Json; status?: "connected" | "disconnected" | "error"; last_sync_at?: string | null; created_at?: string; updated_at?: string };
        Update: { id?: string; team_id?: string; source_type?: string; name?: string; config?: Json; status?: "connected" | "disconnected" | "error"; last_sync_at?: string | null; created_at?: string; updated_at?: string };
      };
      raw_ingestions: {
        Row: { id: string; team_id: string; source_id: string | null; source_type: string; external_id: string | null; content: string; metadata: Json; file_path: string | null; status: "pending" | "processing" | "extracted" | "failed"; created_at: string };
        Insert: { id?: string; team_id: string; source_id?: string | null; source_type: string; external_id?: string | null; content: string; metadata?: Json; file_path?: string | null; status?: "pending" | "processing" | "extracted" | "failed"; created_at?: string };
        Update: { id?: string; team_id?: string; source_id?: string | null; source_type?: string; external_id?: string | null; content?: string; metadata?: Json; file_path?: string | null; status?: "pending" | "processing" | "extracted" | "failed"; created_at?: string };
      };
      proofs: {
        Row: { id: string; team_id: string; source_id: string | null; raw_ingestion_id: string | null; company: string; industry: string | null; problem: string | null; solution: string | null; result: string | null; quote: string | null; marketing_angle: string | null; status: "draft" | "approved" | "published" | "archived"; confidence: number; source_type: string; extracted_at: string | null; created_at: string; updated_at: string };
        Insert: { id?: string; team_id: string; source_id?: string | null; raw_ingestion_id?: string | null; company: string; industry?: string | null; problem?: string | null; solution?: string | null; result?: string | null; quote?: string | null; marketing_angle?: string | null; status?: "draft" | "approved" | "published" | "archived"; confidence?: number; source_type: string; extracted_at?: string | null; created_at?: string; updated_at?: string };
        Update: { id?: string; team_id?: string; source_id?: string | null; raw_ingestion_id?: string | null; company?: string; industry?: string | null; problem?: string | null; solution?: string | null; result?: string | null; quote?: string | null; marketing_angle?: string | null; status?: "draft" | "approved" | "published" | "archived"; confidence?: number; source_type?: string; extracted_at?: string | null; created_at?: string; updated_at?: string };
      };
      assets: {
        Row: { id: string; team_id: string; asset_type: "case_study" | "linkedin_post" | "testimonial"; title: string; content: string; proof_ids: string[]; status: "draft" | "published" | "archived"; created_at: string; updated_at: string };
        Insert: { id?: string; team_id: string; asset_type: "case_study" | "linkedin_post" | "testimonial"; title: string; content: string; proof_ids?: string[]; status?: "draft" | "published" | "archived"; created_at?: string; updated_at?: string };
        Update: { id?: string; team_id?: string; asset_type?: "case_study" | "linkedin_post" | "testimonial"; title?: string; content?: string; proof_ids?: string[]; status?: "draft" | "published" | "archived"; created_at?: string; updated_at?: string };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
