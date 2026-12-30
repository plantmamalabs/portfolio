# Publishing a Fuss report

Copy the SeaweedFS MDX to a new slug, then add its metadata to `lib/fuss-posts.ts`. Use only trusted local MDX because it runs during the build. The registry drives static routes, canonical links, the sitemap and social cards. Keep SeaweedFS first until you change the featured report and its issue links in `components/fuss-evidence.tsx`.

Keep the five headings on finding posts. Cite the target’s own promise, label the harness threshold, include the reduced schedule and explain excerpt, and link the upstream report, fix and exact YAML. Preserve the CLI verdict even when several verdicts describe lost writes. Link existing off-site articles directly from the hub.

Finding posts use `<FaultTimeline />` from `components/fuss/FaultTimeline.tsx`. Pass `title` and typed `steps`. The SeaweedFS walkthrough is `<SeaweedFSTimeline />`, which uses the recorded 4.55 `kill_node` Raft sequence. Published finding slugs are `seaweedfs-455-raft`, `vaults3-66`, `icefiredb-durability`, and `t4-data-loss`. Keep unverified `fuss explain` timestamps in `{/* TODO */}` comments until a retained bundle is checked.

## Refresh and checks

The daily GitHub workflow runs at 02:17 UTC. It clones Fuss main in a read-only job, runs `go run . matrix examples/ --json`, validates the 36-repo snapshot, and commits `data/fuss-matrix.json` to main from a separate job. Allow the Actions bot to update the generated file and enable Vercel Git deployments on main. The existing Vercel cron refreshes the upstream scoreboard independently. Run `node scripts/sync-fuss-matrix.mjs` with Go 1.26+ to refresh locally. The snapshot keeps the CLI JSON under `matrix` and adds `synced_at` and `commit_sha`. The UI labels CLI status `ready` as missing.

Run `node scripts/check-fuss.mjs` with Node 22.18+ and `npm run build`. Check the hub, article, both opengraph-image URLs and sitemap.xml. Set NEXT_PUBLIC_POSTHOG_KEY and NEXT_PUBLIC_POSTHOG_HOST in Vercel before building. In PostHog, check $pageview on both routes, fuss_github_click, fuss_trophy_click (target and href), fuss_writeup_click, fuss_matrix_filter and fuss_reliability_click.
