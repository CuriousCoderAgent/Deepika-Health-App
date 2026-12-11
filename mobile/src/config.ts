/**
 * Where the app's server is: one origin for the API and for the pages the app
 * links to (privacy, deleting an account, support).
 *
 * EXPO_PUBLIC_WEB_ORIGIN moves it — an EAS environment variable, or a local
 * .env — which is how the app moves to the product's own domain once Eshan has
 * bought it (docs/decisions/ADR-002-native-apps.md). Only a bare https origin
 * is accepted, or plain http on this computer for development, so a typo can
 * never send a store build somewhere else.
 */
export const DEFAULT_ORIGIN = "https://deepika-health-app.vercel.app";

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
