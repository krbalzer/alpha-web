import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/site'

/** Search engines and AI assistants are welcome on the public site; the CMS, portal and tools stay out. */
const PRIVATE = ['/admin', '/api', '/portal', '/partnerships', '/review', '/ops', '/slack', '/resources/unlock', '/news/subscribe']
const AI = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'xAI-Bot', 'GrokBot', 'Meta-ExternalAgent', 'CCBot']

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: PRIVATE }, { userAgent: AI, allow: '/', disallow: PRIVATE }],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  }
}
