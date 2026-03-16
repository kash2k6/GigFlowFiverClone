/** Canonical production URL so redirects never use a Vercel preview URL that may require login. */
const PRODUCTION_APP_URL = 'https://gig-flow-fiver-clone.vercel.app';

/**
 * Base URL for the app (redirects, links). Use in API routes and server code.
 * Order: NEXT_PUBLIC_APP_URL → production URL when on Vercel → localhost for dev.
 */
export function getAppBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_APP_URL?.trim()) return process.env.NEXT_PUBLIC_APP_URL.trim();
  if (typeof process.env.VERCEL_URL === 'string') return PRODUCTION_APP_URL;
  return 'http://localhost:3000';
}
