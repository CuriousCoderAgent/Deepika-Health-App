/**
 * Digital Asset Links: the statement this site makes so that Android trusts
 * an app to open its links.
 *
 * Android compares two things against the installed app: its package name and
 * the fingerprint of the key Google signs it with. There is no Android app to
 * name yet. The web wrapper that was built from android/twa-manifest.json was
 * retired on 11 December 2026 for a native app (ADR-002), whose package is
 * chosen with the domain. When it is, it gets read here from the app's own
 * config (mobile/app.json), so the two cannot drift apart. They once did: from
 * August to December 2026 this statement named a package nothing was ever
 * built as. Until then the statement is empty, whatever ANDROID_CERT_SHA256
 * says.
 */
export const ANDROID_PACKAGE: string | null = null;

const FINGERPRINT = /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/;

export type AssetLink = {
  relation: string[];
  target: { namespace: "android_app"; package_name: string; sha256_cert_fingerprints: string[] };
};

/**
 * The statement for a fingerprint setting: one or more SHA-256 fingerprints,
 * separated by commas or spaces. Anything that is not a fingerprint is left
 * out, and with no app or no fingerprint the answer is an empty list — the
 * honest answer, rather than a malformed entry that fails verification.
 */
export function assetLinks(setting: string | undefined, pkg: string | null = ANDROID_PACKAGE): AssetLink[] {
  if (!pkg) return [];
  return (setting || "")
    .split(/[\s,]+/)
    .map((f) => f.trim().toUpperCase())
    .filter((f) => FINGERPRINT.test(f))
    .map((fp) => ({
      relation: ["delegate_permission/common.handle_all_urls"],
      target: { namespace: "android_app", package_name: pkg, sha256_cert_fingerprints: [fp] },
    }));
}
