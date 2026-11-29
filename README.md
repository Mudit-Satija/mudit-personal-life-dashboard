# AXIOM

AXIOM is currently a local React/Vite prototype. Notes, tasks, projects, coding usernames and preferences are stored in this browser; they do not sync between devices. Use Settings to export a backup.

## Run locally

Use Node 22.18 or later (Node 24 is recommended) and pnpm through Corepack:

```powershell
corepack pnpm install
corepack pnpm run dev
```

Open the local address shown by Vite. The development server provides the coding-profile API; `vite preview` serves static files only and cannot run that API. The server needs outbound HTTPS access to the platforms.

## Coding profiles

In Code Arena, choose **Integrations**, or use **Settings → Coding profiles**, and enter public usernames. No passwords or API keys are required. GitHub uses its public REST API from the browser. Codeforces uses its public API, with the same-origin adapter as a fallback. LeetCode uses an unofficial public GraphQL adapter that may change, be restricted, or fail. The application reports errors rather than substituting sample statistics. Results are cached in the browser for ten minutes; Refresh requests a new result. The GitHub view only covers public repositories and public events; the Codeforces view requests the latest 100 submissions.

The `api/coding.ts` function is intended for a Vercel deployment, but deployment and live service responses have not yet been verified. No secrets belong in frontend configuration or source control. Supabase authentication and cloud storage are not implemented yet.

## Checks

```powershell
corepack pnpm exec tsc --noEmit
corepack pnpm run build
node --test tests/*.test.mjs
```
