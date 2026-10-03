/**
 * Canonical origin for the site, used by metadataBase, canonicals, the sitemap
 * and robots. NEXT_PUBLIC_BASE_URL already exists for payment callbacks, so we
 * fall back to it to avoid a second source of truth.
 *
 * Set NEXT_PUBLIC_SITE_URL (or NEXT_PUBLIC_BASE_URL) to the production domain.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  process.env.NEXT_PUBLIC_BASE_URL ??
  "http://localhost:3000"
).replace(/\/$/, "");

export const SITE_NAME = "BookStore";

export const SITE_DESCRIPTION =
  "Discover, purchase, and enjoy thousands of digital books from top authors and publishers.";

/** Builds an absolute URL from a site-relative path. */
export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
