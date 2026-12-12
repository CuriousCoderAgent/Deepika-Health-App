/**
 * Where the app's server is: one origin for the API and for the pages the app
 * links to (privacy, deleting an account, support).
 *
 * The product's own domain since 12 December 2026, so no store build depends
 * on a Vercel address. EXPO_PUBLIC_WEB_ORIGIN moves it (an EAS environment
 * variable, or a local .env for development). Only a bare https origin is
 * accepted, or plain http on this computer for development, so a typo can
 * never send a store build somewhere else.
 */
export const DEFAULT_ORIGIN = "https://app.projectyoubydeepika.com";

const LOCAL = /^http:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2)(:\d{1,5})?$/;
const HTTPS = /^https:\/\/([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,62}[a-z0-9](:\d{1,5})?$/;

/** The origin, normalised, or null unless `raw` is an origin the app may use. */
export function parseOrigin(raw: string | null | undefined): string | null {
  const value = raw?.trim().toLowerCase().replace(/\/+$/, "");
  if (!value) return null;
  return HTTPS.test(value) || LOCAL.test(value) ? value : null;
}

export const ORIGIN = parseOrigin(process.env.EXPO_PUBLIC_WEB_ORIGIN) ?? DEFAULT_ORIGIN;

export const pages = {
  privacy: `${ORIGIN}/privacy`,
  deleteAccount: `${ORIGIN}/delete-account`,
} as const;

/**
 * Where a member writes for help. It forwards to the inbox that answers for
 * both store listings (docs/NEXT-STEPS.md, item 3), and it is the contact
 * address on the website, so the app, the site and the listings agree.
 */
export const SUPPORT_EMAIL = "support@projectyoubydeepika.com";
