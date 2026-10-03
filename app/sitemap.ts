import { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';
import { getAllBooks } from '@/lib/firestore-server';

// Regenerate hourly so newly added books show up without a redeploy.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/books`, changeFrequency: 'daily', priority: 0.9 },
  ];

  // Never let a Firestore outage blank the sitemap.
  let bookRoutes: MetadataRoute.Sitemap = [];
  const result = await getAllBooks();

  if (result.status === 'ok') {
    bookRoutes = result.data.map((book) => ({
      url: `${SITE_URL}/books/${book.id}`,
      ...(book.createdAt ? { lastModified: book.createdAt } : {}),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));
  }

  return [...staticRoutes, ...bookRoutes];
}
