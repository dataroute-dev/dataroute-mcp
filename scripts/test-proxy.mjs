import assert from 'node:assert/strict'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import test from 'node:test'

import {
  DEFAULT_MCP_ENDPOINT,
  DISCOVER_META_TOOLS,
  EXPANSION_MCP_TOOLS,
  FLAGSHIP_MCP_TOOLS,
  forwardJsonRpc,
  resolveMcpEndpoint,
} from '../dist/index.js'

test('tool lists and metadata files stay valid', () => {
  assert.equal(DEFAULT_MCP_ENDPOINT, 'https://dataroute.dev/mcp')
  assert.equal(FLAGSHIP_MCP_TOOLS.length, 16)
  assert.equal(EXPANSION_MCP_TOOLS.length, 5)
  assert.equal(DISCOVER_META_TOOLS.length, 4)

  const serverJson = JSON.parse(
    fs.readFileSync(path.resolve('server.json'), 'utf8'),
  )
  assert.equal(serverJson.name, 'io.github.dataroute-dev/dataroute-mcp')
  assert.equal(serverJson.remotes[0].url, 'https://dataroute.dev/mcp')

  const glamaJson = JSON.parse(
    fs.readFileSync(path.resolve('glama.json'), 'utf8'),
  )
  assert.ok(Array.isArray(glamaJson.maintainers) && glamaJson.maintainers.length > 0)
})

test('resolveMcpEndpoint supports profile, pillars, and routes', () => {
  assert.equal(
    resolveMcpEndpoint({ profile: 'discover' }),
    'https://dataroute.dev/mcp?profile=discover',
  )
  assert.equal(
    resolveMcpEndpoint({ pillars: 'social,web' }),
    'https://dataroute.dev/mcp?pillars=social%2Cweb',
  )
  assert.equal(
    resolveMcpEndpoint({ routes: 'search-serp,web-extract' }),
    'https://dataroute.dev/mcp?routes=search-serp%2Cweb-extract',
  )
})

test('forwardJsonRpc omits auth on open methods, sends auth on tools/call, and wraps non-JSON-RPC errors', async () => {
  const seen = []
  const server = http.createServer((req, res) => {
    const chunks = []
    req.on('data', (c) => chunks.push(c))
    req.on('end', () => {
      const body = JSON.parse(Buffer.concat(chunks).toString('utf8'))
      seen.push({ auth: req.headers.authorization ?? '', method: body.method })
      if (body.method === 'tools/call') {
        res.writeHead(401, { 'Content-Type': 'application/json' })
        res.end(
          JSON.stringify({
            ok: false,
            error: { code: 'invalid_api_key', message: 'Invalid API key' },
          }),
        )
        return
      }
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ jsonrpc: '2.0', id: body.id, result: { tools: [] } }))
    })
  })

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  const endpoint = `http://127.0.0.1:${port}/mcp`

  try {
    const listOut = await forwardJsonRpc(
      { jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} },
      { endpoint, apiKey: 'dr_placeholder_token' },
    )
    assert.deepEqual(JSON.parse(listOut), {
      jsonrpc: '2.0',
      id: 1,
      result: { tools: [] },
    })

    const callOut = await forwardJsonRpc(
      { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'account_balance' } },
      { endpoint, apiKey: 'dr_placeholder_token' },
    )
    assert.deepEqual(JSON.parse(callOut), {
      jsonrpc: '2.0',
      id: 2,
      error: { code: -32001, message: 'Invalid API key' },
    })

    assert.deepEqual(seen, [
      { auth: '', method: 'tools/list' },
      { auth: 'Bearer dr_placeholder_token', method: 'tools/call' },
    ])
  } finally {
    server.close()
  }
})
