# DataRoute MCP (`dataroute-mcp`)

[![DataRoute MCP MCP server – quality and maintenance score on Glama](https://glama.ai/mcp/servers/dataroute-dev/dataroute-mcp/badges/card.svg)](https://glama.ai/mcp/servers/dataroute-dev/dataroute-mcp)

Hosted Streamable HTTP MCP proxy, stdio CLI bridge, and agent skills for **[DataRoute](https://dataroute.dev)** — one API key and one non-expiring USD balance across **20 live public data routes** (Social, Sites, Web Capture, and Search).

- **Hosted MCP Endpoint:** `https://dataroute.dev/mcp` (Streamable HTTP JSON-RPC 2.0)
- **MCP Hub & Profile Builder:** <https://dataroute.dev/mcp-docs>
- **Pricing & Credit Packs:** <https://dataroute.dev/pricing> (`$0.10` cardless starter credit; `$10–$250` non-expiring face-value packs; HTTP 200-only `$0.0005–$0.018` billing)
- **OpenAPI 3.1.0 & Specs:** <https://dataroute.dev/openapi.json> · <https://dataroute.dev/llms.txt>

## Direct Remote Streamable HTTP Setup (Recommended)

Connect Claude Code, Cursor, Codex, OpenClaw, or any Streamable HTTP MCP client directly:

```json
{
  "mcpServers": {
    "dataroute": {
      "url": "https://dataroute.dev/mcp",
      "headers": {
        "Authorization": "Bearer ${DATAROUTE_API_KEY}"
      }
    }
  }
}
```

### 4 Context-Budgeted Mount Profiles

| Profile | URL | Tools |
| --- | --- | --- |
| **Flagship** (default) | `https://dataroute.dev/mcp` | 15 flagship tools + `account_balance` (16 total) |
| **Pillar-scoped** | `https://dataroute.dev/mcp?pillars=social,web` | Filtered live routes + `account_balance` (`<= 20` tools) |
| **Route-scoped** | `https://dataroute.dev/mcp?routes=search-serp,web-extract` | Up to 19 explicit live routes + `account_balance` |
| **Discovery** | `https://dataroute.dev/mcp?profile=discover` | 4 meta-tools (`catalog_search`, `catalog_describe`, `route_call`, `account_balance`) across all 20 live routes |

`initialize` and `tools/list` are public and free (`$0.00`); `tools/call` requires `Authorization: Bearer <DATAROUTE_API_KEY>`.

## Local Stdio Proxy Usage

For MCP hosts that require a stdio transport:

```bash
npm install
npm run build
DATAROUTE_API_KEY="dr_..." node dist/bin/dataroute-mcp.js
```

Optional environment variables:
- `DATAROUTE_MCP_URL` (default: `https://dataroute.dev/mcp`)
- `DATAROUTE_MCP_PROFILE=discover`
- `DATAROUTE_MCP_PILLARS=social,web`
- `DATAROUTE_MCP_ROUTES=search-serp,web-extract`

## Agent Skills (`skills.sh`)

This repository ships two focused `SKILL.md` guides under `skills/`:
- `skills/public-social-research/SKILL.md` — X, Reddit, YouTube, TikTok, and Instagram public research
- `skills/web-and-domain-intelligence/SKILL.md` — DNS/TLS/RDAP, authority ranks, Markdown/screenshots, structured extraction, and Google SERP

```bash
npx skills add dataroute-dev/dataroute-mcp
```

## Official SDKs & Docs

- Public Specs & Docs: [dataroute-dev/docs](https://github.com/dataroute-dev/docs)
- Go SDK: [dataroute-dev/dataroute-go](https://github.com/dataroute-dev/dataroute-go)
- Python SDK: [dataroute-dev/dataroute-python](https://github.com/dataroute-dev/dataroute-python)
- TypeScript / JS SDK: [dataroute-dev/dataroute-js](https://github.com/dataroute-dev/dataroute-js)

## License

MIT — see [LICENSE](./LICENSE). The DataRoute hosted service source code remains private.
