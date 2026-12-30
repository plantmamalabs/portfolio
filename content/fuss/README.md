# Publishing a Fuss report

Copy the SeaweedFS MDX to a new slug, then add its metadata to `lib/fuss-posts.ts`. Use only trusted local MDX because it runs during the build. The registry drives static routes, canonical links, the sitemap and social cards. Keep SeaweedFS first until you change the featured report and its issue links in `components/fuss-evidence.tsx`.

Keep the five headings. Cite the target’s own promise, label the harness threshold, include the reduced schedule and explain excerpt, and link the upstream report, fix and exact YAML. Preserve the CLI verdict even when several verdicts describe lost writes. Link existing off-site articles directly from the hub.

Each FaultTimeline step takes time, action, detail and nodes. Each node takes name, state and optional disk and cache strings. Use Offline and Leader for the highlighted states.

## Refresh and checks

The daily GitHub workflow runs at 02:17 UTC. It builds Fuss main in a read-only job, validates the matrix and commits changes to main from a separate job. Allow the Actions bot to update the generated file and enable Vercel Git deployments on main. The existing Vercel cron refreshes the upstream scoreboard independently. Run `bash scripts/sync-fuss.sh` with Go 1.26+ to refresh locally. Only repositories with scenario_*.yaml files enter the CLI matrix.

Run `node scripts/check-fuss.mjs` with Node 22.18+ and `npm run build`. Check the hub, article, both opengraph-image URLs and sitemap.xml. Set NEXT_PUBLIC_POSTHOG_KEY and NEXT_PUBLIC_POSTHOG_HOST in Vercel before building. In PostHog, check $pageview on both routes, fuss_github_click, fuss_trophy_click (target and href) and fuss_reliability_click.
