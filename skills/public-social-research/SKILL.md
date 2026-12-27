---
name: public-social-research
description: Query public X (Twitter), Reddit, YouTube, TikTok, and Instagram profiles, posts, threads, and transcripts through DataRoute's hosted MCP endpoint.
version: 0.1.0
---

# Public Social Research Skill (`dataroute-mcp@0.1.0`)

Use this skill to collect public social posts, creator profiles, Reddit comment trees, and YouTube transcripts using a single `DATAROUTE_API_KEY` via `https://dataroute.dev/mcp`.

## Credential & Data Flow Disclosure

- **Destination:** All MCP JSON-RPC calls target `https://dataroute.dev/mcp` over HTTPS (recommend `https://dataroute.dev/mcp?pillars=social` or `https://dataroute.dev/mcp?profile=discover`).
- **API Key:** Requires `DATAROUTE_API_KEY` (`Authorization: Bearer ...`) with a funded prepaid USD balance. Never print or persist API keys in prompts or logs.
- **Public-Data-Only Scope:** Strictly read-only public social data. Private accounts, authenticated session harvesting, posting, or engagement actions are permanently out of scope.
- **Billing:** Credits deduct strictly on schema-validated HTTP 200 responses (`$0.00125–$0.0075/call`); all errors settle at `$0.00`.

## Recommended Workflow

1. Check balance first with `account_balance` (`$0.00`) or discover routes via `catalog_search` when mounted in `?profile=discover` mode.
2. Start with narrow lookups (`social_x_user`, `social_reddit_posts`, `social_youtube_channel`, `social_tiktok_profile`, `social_instagram_profile`) before pulling deeper threads (`social_reddit_thread`, `$0.0075`) or broad keyword searches (`social_x_search`, `$0.0055`).
3. Report normalized counts, permalinks, and observed UTC timestamps from the `provenance` block.
