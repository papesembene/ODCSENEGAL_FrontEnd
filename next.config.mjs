import path from "node:path"
import { fileURLToPath } from "node:url"
import createNextIntlPlugin from "next-intl/plugin"

let userConfig = undefined
try {
  // try to import ESM first
  userConfig = await import('./v0-user-next.config.mjs')
} catch (e) {
  try {
    // fallback to CJS import
    userConfig = await import("./v0-user-next.config");
  } catch (innerError) {
    // ignore error
  }
}

const configDir = path.dirname(fileURLToPath(import.meta.url))

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Browser validation must not share generated files with a running development server.
  distDir: process.env.ODC_BROWSER_BUILD === "1" ? ".next-browser-check" : ".next",
  output: "standalone",
  poweredByHeader: false,
  outputFileTracingRoot: configDir,
  images: {
    unoptimized: true,
  },
  experimental: {
    webpackBuildWorker: false,
    parallelServerBuildTraces: false,
    parallelServerCompiles: false,
  },
  // Configuration pour éviter les erreurs EBUSY avec OneDrive
  onDemandEntries: {
    // Délai avant de supprimer les pages de la mémoire (en ms)
    maxInactiveAge: 25 * 1000,
    // Nombre de pages à garder simultanément
    pagesBufferLength: 2,
  },
  async headers() {
    return [
      {
        source: '/(.*)', // Toutes les routes
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" }
        ],
      },
    ]
  },
}

if (userConfig) {
  const config = userConfig.default || userConfig

  for (const key in config) {
    if (
      typeof nextConfig[key] === 'object' &&
      !Array.isArray(nextConfig[key])
    ) {
      nextConfig[key] = {
        ...nextConfig[key],
        ...config[key],
      }
    } else {
      nextConfig[key] = config[key]
    }
  }
}

const withNextIntl = createNextIntlPlugin("./i18n/request.js")
export default withNextIntl(nextConfig)
