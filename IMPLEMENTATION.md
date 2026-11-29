# AXIOM implementation audit

The existing application is React 19, TypeScript and Vite, using Tailwind v4 and a substantial custom stylesheet. Navigation uses URL hashes; a React context holds state and persists separate collections to browser localStorage. The existing dialogs, dashboard widgets, command palette, task planner, notes, projects, journal and Life Hub are partially interactive. Dashboard order, visibility and other preferences are stored locally. CSS supplies the visual system, responsive layouts and animation. There is no backend, authentication, cloud sync, database, lint script or existing test framework. Several coding screens and initial records are explicitly sample data. Figma-specific Vite plugins should be evaluated when deployment is tested.

## Milestones

- [ ] Foundation: configure Supabase, authentication, profile, relational migrations, user-scoped RLS and data services; provide a safe, explicit local-data import and resolve sync conflicts without overwriting data.
- [ ] Core: connect capture, notes, projects, tasks and habits to persistent services; implement missing operations and real recurrence, and derive project progress from linked work.
- [ ] Dashboard: replace sample information with real summaries and empty states; persist widget settings.
- [ ] Integrations: implement and verify isolated, cached Codeforces, LeetCode, GitHub and TMDB adapters with clear failures.
- [ ] Personal modules: finish Life Hub, Spotify authentication and supported features, music memories and activity history.
- [ ] Polish: server-side search, command actions, accessibility, performance, tests, deployment and documentation.

## Current incremental fixes

New and edited task dates are resolved to local calendar dates at save time, so a task created for today does not move to tomorrow. Existing saved relative dates are left untouched because their original creation date cannot be recovered reliably; edit and save those tasks to give them a fixed date. The focus selector recognizes fixed dates. Habit streaks now use stored completion dates, including a streak ending yesterday. The four habit definitions are still fixed prototype entries.

This application remains a local prototype, not a production or cloud deployment. Existing data and sample records are retained. Browser journey and visual testing remain outstanding.

## Latest increment

Dependencies are installed. The Vite production build and TypeScript check pass. Project progress now derives from linked tasks; original manually entered progress values remain in stored records but are not displayed. The dashboard coding summary uses journal data, the coding habit streak uses completion logs, and the command palette searches record content and opens tasks and the journal. Notes save after a short delay and on dialog close, with a browser warning for pending edits during page unload. Local-storage write failures are surfaced in the top bar. Cloud authentication and sync have not been implemented or verified. Adding the Supabase client from this execution environment could not reach the package registry.

Coding-profile connection views now replace the sample platform tabs. They use public GitHub and Codeforces APIs and an unofficial LeetCode adapter; usernames and short-lived public-data caches are local to this browser. The Vite development server and a Vercel function expose the adapter. Automated adapter tests use stubbed responses. The current environment blocks outbound requests from its server process, so live upstream responses, browser integration and Vercel deployment still need verification. Authentication and cloud sync remain unimplemented.
