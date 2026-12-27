export const DEFAULT_MCP_ENDPOINT = 'https://dataroute.dev/mcp'

export const FLAGSHIP_MCP_TOOLS = [
  'social_x_tweet',
  'social_x_user',
  'social_x_timeline',
  'social_x_following',
  'social_x_search',
  'social_reddit_posts',
  'social_reddit_thread',
  'social_youtube_video',
  'social_youtube_channel',
  'site_profile',
  'site_ranks',
  'web_to_markdown',
  'web_screenshot',
  'web_site_dossier',
  'search_suggest',
  'account_balance',
] as const

export const EXPANSION_MCP_TOOLS = [
  'social_tiktok_profile',
  'social_tiktok_video',
  'social_instagram_profile',
  'web_extract',
  'search_serp',
] as const

export const DISCOVER_META_TOOLS = [
  'catalog_search',
  'catalog_describe',
  'route_call',
  'account_balance',
] as const

export type McpProfile = 'flagship' | 'discover'

export interface ProxyOptions {
  endpoint?: string
  apiKey?: string
  pillars?: string
  routes?: string
  profile?: McpProfile
  timeoutMs?: number
}

export function resolveMcpEndpoint(options: ProxyOptions = {}): string {
  const base = (options.endpoint ?? DEFAULT_MCP_ENDPOINT).trim()
  const url = new URL(base)
  if (options.profile === 'discover') {
    url.searchParams.set('profile', 'discover')
  } else if (options.pillars?.trim()) {
    url.searchParams.set('pillars', options.pillars.trim())
  } else if (options.routes?.trim()) {
    url.searchParams.set('routes', options.routes.trim())
  }
  return url.toString()
}

export async function forwardJsonRpc(
  payload: unknown,
  options: ProxyOptions = {},
): Promise<string | null> {
  const endpoint = resolveMcpEndpoint(options)
  const apiKey = options.apiKey?.trim()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/event-stream',
  }
  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`
  }

  const controller = new AbortController()
  const timeoutMs = options.timeoutMs ?? 60_000
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    })

    if (resp.status === 202 || resp.status === 204) {
      return null
    }

    const contentType = resp.headers.get('content-type') ?? ''
    const raw = await resp.text()
    if (!raw.trim()) return null

    if (contentType.includes('text/event-stream')) {
      const dataLines = raw
        .split(/\r?\n/)
        .filter((line) => line.startsWith('data:'))
        .map((line) => line.slice(5).trim())
        .filter(Boolean)
      return dataLines.length > 0 ? dataLines[dataLines.length - 1]! : null
    }
    return raw.trim()
  } finally {
    clearTimeout(timer)
  }
}
