import assert from 'node:assert/strict'
import { afterEach, test, vi } from 'vitest'
import worker from './worker.mjs'

const origin = 'https://gmcraft.sixsmithgames.com'

afterEach(() => vi.restoreAllMocks())

test('frontend requests use the Cloudflare bundle and its SPA routing', async () => {
  const fetchAsset = vi.fn(async () => new Response('bundle'))
  const env = { ASSETS: { fetch: fetchAsset } }
  for (const path of ['/', '/campaigns/fixture', '/assets/index-test.js']) {
    const request = new Request(origin + path)
    assert.equal(await (await worker.fetch(request, env)).text(), 'bundle')
    assert.deepEqual(fetchAsset.mock.lastCall, [request])
  }
})

test('older map URLs return 404 without requesting assets', async () => {
  const fetchAsset = vi.fn()
  const env = { ASSETS: { fetch: fetchAsset } }
  for (const path of ['/assets/index-BcMOFsja.js.map', '/assets/index-C9Fha_eT.css%2emap?old=1']) {
    for (const method of ['GET', 'HEAD']) {
      const response = await worker.fetch(new Request(origin + path, { method }), env)
      assert.equal(response.status, 404)
      assert.equal(response.headers.get('cache-control'), 'no-store')
    }
  }
  assert.equal(fetchAsset.mock.calls.length, 0)
})

test('API requests preserve the method, session, query and response', async () => {
  const upstreamResponse = new Response('accepted', { status: 202 })
  const upstreamFetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(upstreamResponse)
  const request = new Request(origin + '/api/example?fixture=1', {
    method: 'POST',
    headers: { Authorization: 'Bearer fixture', Cookie: '__session=fixture', Host: 'gmcraft.sixsmithgames.com' },
    body: 'example',
  })
  assert.equal(await worker.fetch(request, {}), upstreamResponse)
  const [forwarded, options] = upstreamFetch.mock.calls[0]
  assert.equal(forwarded.url, 'https://gamemastercraft.vercel.app/api/example?fixture=1')
  assert.equal(forwarded.method, 'POST')
  assert.equal(await forwarded.text(), 'example')
  assert.equal(options.headers.get('authorization'), 'Bearer fixture')
  assert.equal(options.headers.get('cookie'), '__session=fixture')
  assert.equal(options.headers.has('host'), false)
  assert.equal(options.redirect, 'manual')
})
