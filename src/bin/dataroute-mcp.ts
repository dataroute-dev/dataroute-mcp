#!/usr/bin/env node
import readline from 'node:readline'

import {
  DEFAULT_MCP_ENDPOINT,
  forwardJsonRpc,
  type McpProfile,
} from '../index.js'

const endpoint = process.env.DATAROUTE_MCP_URL ?? DEFAULT_MCP_ENDPOINT
const apiKey = process.env.DATAROUTE_API_KEY
const pillars = process.env.DATAROUTE_MCP_PILLARS
const routes = process.env.DATAROUTE_MCP_ROUTES
const profile =
  process.env.DATAROUTE_MCP_PROFILE === 'discover'
    ? ('discover' as McpProfile)
    : undefined

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
})

rl.on('line', async (line) => {
  const trimmed = line.trim()
  if (!trimmed) return

  let parsed: Record<string, unknown>
  try {
    parsed = JSON.parse(trimmed) as Record<string, unknown>
  } catch {
    process.stdout.write(
      `${JSON.stringify({
        jsonrpc: '2.0',
        id: null,
        error: { code: -32700, message: 'Parse error' },
      })}\n`,
    )
    return
  }

  try {
    const reply = await forwardJsonRpc(parsed, {
      endpoint,
      apiKey,
      pillars,
      routes,
      profile,
    })
    if (reply !== null) {
      process.stdout.write(`${reply}\n`)
    }
  } catch (err) {
    if ('id' in parsed && parsed.id !== undefined) {
      process.stdout.write(
        `${JSON.stringify({
          jsonrpc: '2.0',
          id: parsed.id,
          error: {
            code: -32603,
            message:
              err instanceof Error ? err.message : 'Proxy transport error',
          },
        })}\n`,
      )
    }
  }
})
