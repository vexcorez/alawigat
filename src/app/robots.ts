import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: [
          '*',
          'Googlebot',
          'Bingbot',
          'GPTBot',
          'ChatGPT-User',
          'PerplexityBot',
          'ClaudeBot',
          'Google-Extended',
          'OAI-SearchBot',
          'Applebot-Extended',
          'DuckAssistBot',
          'YouBot',
        ],
        allow: [
          '/',
          '/guides',
          '/guides/',
          '/login',
          '/privacy',
          '/terms',
          '/llms.txt',
          '/llms-full.txt',
        ],
        disallow: ['/admin', '/api/', '/settings'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
