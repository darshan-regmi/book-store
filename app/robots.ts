import { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Cart, checkout, account and auth screens are per-user, thin and
        // sometimes behind a redirect — keep crawlers out entirely.
        disallow: [
          '/api/',
          '/admin/',
          '/auth/',
          '/cart',
          '/checkout',
          '/order-success',
          '/profile',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
