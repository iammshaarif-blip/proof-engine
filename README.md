# Proof Engine

Turn customer conversations into marketing assets automatically.

## Stack

- Next.js 14+ (App Router, TypeScript, Tailwind CSS)
- Supabase (PostgreSQL, Auth, Storage, RLS)
- DeepSeek (LLM for proof extraction + content generation)
- Deployed on Vercel

## Local Development

```bash
npm install
npm run dev
```

### Environment Variables

Copy `.env.example` to `.env.local` and fill in:

```
NEXT_PUBLIC_SUPABASE_URL=       # Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=  # Supabase anon/public key
SUPABASE_SERVICE_ROLE_KEY=      # Supabase service_role key (admin)
DEEPSEEK_API_KEY=               # DeepSeek API key
DEEPSEEK_BASE_URL=              # https://api.deepseek.com
```

### Database Setup

Run the 5 migration files in `supabase/migrations/` in order (1→2→3→4→5) in the Supabase SQL Editor. Also create a `transcripts` storage bucket.

## Deploy to Vercel

1. Push to GitHub
2. Import repo in Vercel
3. Add the same 5 environment variables
4. Deploy

## Routes

| Route | Description |
|-------|-------------|
| `/auth/login` | Magic link + OAuth login |
| `/dashboard` | Stats, recent proofs, seed data |
| `/dashboard/proofs` | Proof library with search/filter |
| `/dashboard/proofs/[id]` | Proof detail + approve/publish/delete |
| `/dashboard/sources` | Connect data sources |
| `/dashboard/upload` | Upload transcripts for extraction |
| `/dashboard/generate` | Generate case studies, posts, testimonials |
| `/dashboard/assets` | View/download generated assets |
| `/api/seed` | POST to populate demo data |
| `/api/upload` | POST transcript file |
