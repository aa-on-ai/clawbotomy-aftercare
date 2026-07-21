import type { MetadataRoute } from 'next';

import { substances } from '@/lib/archive';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['/', '/shuffle', ...substances.map((substance) => `/${substance.slug}`)];

  return paths.map((pathname) => ({
    url: new URL(pathname, SITE_URL).toString(),
    changeFrequency: 'monthly',
    priority: pathname === '/' ? 1 : 0.7,
  }));
}
