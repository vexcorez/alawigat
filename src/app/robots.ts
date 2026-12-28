import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: [
          '*',
          'GPTBot',
          'ChatGPT-User',
          'PerplexityBot',
          'ClaudeBot',
          'Google-Extended',
          'OAI-SearchBot',
        ],
        allow: ['/', '/guides', '/guides/', '/login', '/privacy', '/terms', '/llms.txt'],
        disallow: ['/admin', '/api/', '/settings'],
      },
    ],
    sitemap: 'https://alawigat.com/sitemap.xml',
  };
}
