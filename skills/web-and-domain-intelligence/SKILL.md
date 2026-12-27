---
name: web-and-domain-intelligence
description: Inspect public domain DNS/TLS/RDAP profiles and authority ranks, capture Markdown or screenshots, extract structured JSON, and query Google organic SERP via DataRoute MCP.
version: 0.1.0
---

# Web & Domain Intelligence Skill (`dataroute-mcp@0.1.0`)

Use this skill to inspect public domain infrastructure, capture clean Markdown or screenshots, extract structured JSON fields from web pages, and query search autocomplete or Google organic SERP via `https://dataroute.dev/mcp`.

## Credential & Data Flow Disclosure

- **Destination:** All MCP calls target `https://dataroute.dev/mcp` over HTTPS (recommend `https://dataroute.dev/mcp?pillars=sites,web,search` or `https://dataroute.dev/mcp?profile=discover`).
- **API Key:** Requires `DATAROUTE_API_KEY` (`Authorization: Bearer ...`). New accounts include `$0.10` cardless starter credit usable on `search_suggest`, `site_profile`, and `site_ranks`; any prepaid pack unlocks all 20 live routes.
- **Public-Data-Only Scope:** Strictly public web URLs; loopback and private network targets are blocked by SSRF protections.
- **Billing:** Schema-validated HTTP 200-only billing (`$0.0005–$0.018/call`); all errors settle at `$0.00`.

## Recommended Workflow

1. Run low-cost reconnaissance first: `site_profile` (`$0.001`), `site_ranks` (`$0.0008`), and `search_suggest` (`$0.0005`).
2. Use `web_to_markdown` (`$0.002`) for single-page reading, `web_extract` (`$0.008`) for schema-guided JSON extraction, `search_serp` (`$0.008`) for organic Google SERP rankings, or `web_site_dossier` (`$0.018`) for 4-page site snapshots.
3. Cite exact `provenance.fetched_at` timestamps and final resolved URLs in summaries.
