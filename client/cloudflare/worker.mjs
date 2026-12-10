const apiOrigin = 'https://gamemastercraft.vercel.app'

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      const upstream = new URL(apiOrigin)
      upstream.pathname = url.pathname
      upstream.search = url.search
      const headers = new Headers(request.headers)
      headers.delete('host')
      return fetch(new Request(upstream, request), { headers, redirect: 'manual' })
    }

    if (/^\/assets\/.*(?:\.|%2e)map$/i.test(url.pathname)) {
      return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } })
    }

    return env.ASSETS.fetch(request)
  },
}
