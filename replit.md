# SafeLink IA

An AI-powered cybersecurity and fraud detection platform that scans text messages, URLs, images, and media for threats using OpenAI.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/safelink run dev` — run the frontend (auto-assigned port)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/scripts run seed` — seed DB with demo data

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 + JWT auth (jsonwebtoken) + bcryptjs
- DB: PostgreSQL + Drizzle ORM
- AI: OpenAI (gpt-5.4) via Replit AI Integrations
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Frontend: React 19 + Vite + Tailwind CSS v4 + shadcn/ui + Recharts
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for all routes)
- `lib/db/src/schema/` — Drizzle schema files (users, analyses, activityLogs, threatReports)
- `lib/api-client-react/src/generated/` — Orval-generated React Query hooks
- `lib/api-zod/src/generated/` — Orval-generated Zod schemas
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/api-server/src/lib/auth.ts` — JWT middleware (requireAuth, requireAdmin)
- `artifacts/safelink/src/pages/` — All frontend pages
- `artifacts/safelink/src/hooks/use-auth.tsx` — Auth context + JWT localStorage management

## Architecture decisions

- Contract-first: OpenAPI spec defines all endpoints; routes and frontend hooks are generated from it
- JWT stored in localStorage under key `safelink_token`; set via `setAuthTokenGetter` from `custom-fetch.ts`
- Analysis is AI-only: OpenAI gpt-5.4 returns structured JSON with riskScore, threatLevel, indicators, recommendations
- Image and deepfake analysis convert uploads to base64 client-side before sending
- Activity logs written to DB on every analysis for admin audit trail

## Product

- **Text Analysis**: Detect phishing, scams, social engineering in SMS/email/WhatsApp/Telegram messages
- **Link Scanner**: Analyze URLs for malicious content, typosquatting, redirect chains
- **Image Forensics**: Detect manipulation, fake documents, steganography
- **Deepfake Detection**: Identify AI-generated video, audio, and image content
- **User Dashboard**: Personal threat stats, recent scans, risk score visualizations
- **Security Score**: Personalized security grade with AI insights and breakdown by scan type
- **Admin Panel**: Platform stats, user management with block/unblock, analysis logs, activity logs

## Seed credentials

- Admin: `admin@safelink.io` / `admin123!`
- Demo user: `demo@safelink.io` / `user123!`

## User preferences

- Dark mode only, monospace/cyberpunk aesthetic throughout
- No emojis in the UI
- Dense, information-rich layouts — "mission control" feel

## Gotchas

- Run `pnpm --filter @workspace/api-spec run codegen` after any OpenAPI spec changes before editing routes or frontend
- The `onlyBuiltDependencies` list in `pnpm-workspace.yaml` controls which native packages can compile; bcrypt requires approval so we use bcryptjs instead
- `useListAnalyses(params, options)` — params first, then options; same pattern for all paginated hooks
- Admin panel uses `useListAdminUsers(params, options)` — not options-only

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
