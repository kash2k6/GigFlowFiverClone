/**
 * Base URL for the app (redirects, links). Use in API routes and server code.
 * Order: NEXT_PUBLIC_APP_URL → VERCEL_URL (on Vercel) → localhost for dev.
 */
export function getAppBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_APP_URL?.trim()) return process.env.NEXT_PUBLIC_APP_URL.trim();
  if (typeof process.env.VERCEL_URL === 'string') return `https://${process.env.VERCEL_URL}`;
  return 'http://localhost:3000';
}
