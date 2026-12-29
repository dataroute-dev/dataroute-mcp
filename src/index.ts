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

const OPEN_MCP_METHODS = new Set([
  'initialize',
  'ping',
  'tools/list',
  'resources/list',
  'prompts/list',
])

function isOpenMcpMethod(item: unknown): boolean {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return false
  const method = (item as Record<string, unknown>).method
  return (
    typeof method === 'string' &&
    (OPEN_MCP_METHODS.has(method) || method.startsWith('notifications/'))
  )
}

function isOpenMcpPayload(payload: unknown): boolean {
  if (Array.isArray(payload)) {
    return payload.length > 0 && payload.every(isOpenMcpMethod)
  }
  return isOpenMcpMethod(payload)
}

function extractRequestId(payload: unknown): string | number | null | undefined {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return undefined
  }
  const id = (payload as Record<string, unknown>).id
  if (id === null || typeof id === 'string' || typeof id === 'number') {
    return id
  }
  return undefined
}

function isJsonRpcMessage(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.length > 0 && value.every(isJsonRpcMessage)
  }
  return (
    Boolean(value) &&
    typeof value === 'object' &&
    (value as Record<string, unknown>).jsonrpc === '2.0'
  )
}

function wrapNonJsonRpcError(
  payload: unknown,
  status: number,
  raw: string,
): string | null {
  let message = `Upstream HTTP ${status}`
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>
    const errObj = parsed?.error
    if (errObj && typeof errObj === 'object') {
      const m = (errObj as Record<string, unknown>).message
      if (typeof m === 'string' && m.trim()) message = m.trim()
    } else if (typeof parsed?.message === 'string' && parsed.message.trim()) {
      message = parsed.message.trim()
    }
  } catch {
    if (raw.trim()) message = raw.trim().slice(0, 200)
  }
  process.stderr.write(`[dataroute-mcp] non-JSON-RPC upstream response (${status}): ${message}\n`)
  const id = extractRequestId(payload)
  if (id === undefined) return null
  return JSON.stringify({
    jsonrpc: '2.0',
    id,
    error: {
      code: status === 401 || status === 403 ? -32001 : -32603,
      message,
    },
  })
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
  if (apiKey && !isOpenMcpPayload(payload)) {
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
    if (!raw.trim()) {
      return resp.ok ? null : wrapNonJsonRpcError(payload, resp.status, '')
    }

    const bodyText = contentType.includes('text/event-stream')
      ? (() => {
          const dataLines = raw
            .split(/\r?\n/)
            .filter((line) => line.startsWith('data:'))
            .map((line) => line.slice(5).trim())
            .filter(Boolean)
          return dataLines.length > 0 ? dataLines[dataLines.length - 1]! : ''
        })()
      : raw.trim()

    if (!bodyText) {
      return resp.ok ? null : wrapNonJsonRpcError(payload, resp.status, raw)
    }

    try {
      const parsed = JSON.parse(bodyText) as unknown
      if (isJsonRpcMessage(parsed)) {
        return bodyText
      }
    } catch {
      // fall through to JSON-RPC error wrapper
    }

    return wrapNonJsonRpcError(payload, resp.status, bodyText)
  } finally {
    clearTimeout(timer)
  }
}
