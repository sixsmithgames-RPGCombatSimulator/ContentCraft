import { bindings, defineConfig, triggers } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'sixsmith-gmcraft',
    entrypoint: './cloudflare/worker.mjs',
    compatibilityDate: '2026-12-10',
    workersDev: false,
    previewUrls: false,
    triggers: [triggers.fetch({ pattern: 'gmcraft.sixsmithgames.com/*', zone: 'sixsmithgames.com' })],
    assets: { notFoundHandling: 'single-page-application', runWorkerFirst: true },
    env: { ASSETS: bindings.assets() },
    observability: {
      enabled: true,
      redactQueryString: true,
      traces: { enabled: true, headSamplingRate: 0.01 },
    },
  },
})
