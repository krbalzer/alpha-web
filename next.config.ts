import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  // CSS is small; inlining removes the render-blocking request that delays the hero H1 (LCP)
  experimental: { inlineCss: true },
  images: {
    // Blob-hosted photos go through the optimizer (src/lib/img.ts): AVIF first, sized to the layout
    remotePatterns: [{ protocol: 'https', hostname: '*.public.blob.vercel-storage.com' }],
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 2678400,
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
      { pathname: '/since-alpha/**' },
    ],
  },
  // vercel.app addresses stay out of search so they never compete with partnerwithalpha.com
  async headers() {
    return [{ source: '/:path*', has: [{ type: 'host', value: '(?<host>.*\\.vercel\\.app)' }], headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] }]
  },
  // Newswire became News (Dec 2026): old links keep working
  async redirects() {
    return [
      { source: '/newswire', destination: '/news', permanent: true },
      { source: '/newswire/:slug', destination: '/news/:slug', permanent: true },
      { source: '/team/marketing/andrea-beck-2', destination: '/team/marketing', permanent: true }, // left Alpha, Dec 2026
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
