import "server-only";

/**
 * Returns the `HTTP-Referer` header value for OpenRouter requests:
 * explicit `NEXT_PUBLIC_SITE_URL`, Vercel's automatic `VERCEL_URL`, or localhost in dev.
 */
export function openRouterReferer(): string {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (siteUrl) return siteUrl;
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) return `https://${vercelUrl}`;
  return "http://localhost:3000";
}
