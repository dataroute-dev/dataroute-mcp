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

test('forwardJsonRpc forwards JSON-RPC and auth header to endpoint', async () => {
  let receivedAuth = ''
  let receivedBody = ''
  const server = http.createServer((req, res) => {
    receivedAuth = req.headers.authorization ?? ''
    const chunks = []
    req.on('data', (c) => chunks.push(c))
    req.on('end', () => {
      receivedBody = Buffer.concat(chunks).toString('utf8')
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ jsonrpc: '2.0', id: 1, result: { tools: [] } }))
    })
  })

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()

  try {
    const out = await forwardJsonRpc(
      { jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} },
      { endpoint: `http://127.0.0.1:${port}/mcp`, apiKey: 'dr_test_token' },
    )
    assert.equal(receivedAuth, 'Bearer dr_test_token')
    assert.match(receivedBody, /"tools\/list"/)
    assert.deepEqual(JSON.parse(out), {
      jsonrpc: '2.0',
      id: 1,
      result: { tools: [] },
    })
  } finally {
    server.close()
  }
})
