import type { MetadataRoute } from 'next';
import { CURRICULUM_CHAPTERS } from '@/data/curriculum';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const guideEntries: MetadataRoute.Sitemap = CURRICULUM_CHAPTERS.map((ch) => ({
    url: `https://alawigat.com/guides/${ch.id}`,
    lastModified,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  return [
    {
      url: 'https://alawigat.com/',
      lastModified,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: 'https://alawigat.com/guides',
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.95,
    },
    {
      url: 'https://alawigat.com/guides/gat-formula-sheet',
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: 'https://alawigat.com/guides/best-free-gat-study-guide',
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    ...guideEntries,
    {
      url: 'https://alawigat.com/login',
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: 'https://alawigat.com/privacy',
      lastModified,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: 'https://alawigat.com/terms',
      lastModified,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];
}
