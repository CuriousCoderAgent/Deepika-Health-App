import twa from "../android/twa-manifest.json";

/**
 * Digital Asset Links: the statement this site makes so that Android trusts
 * the Play Store app to open it full screen, with no URL bar.
 *
 * Android compares two things against the installed app — its package name
 * and the fingerprint of the key Google signs it with. The package name is
 * read from the same file the Android bundle is built from, so the two cannot
 * drift apart. They once did: from August to December 2026 this statement
 * named a package nothing was ever built as, and setting the fingerprint alone
 * would have left the URL bar in place with nothing to say why.
 *
 * The fingerprint only exists after the first upload to the Play Console, so
 * it comes from a setting (ANDROID_CERT_SHA256) — see docs/ANDROID.md.
 */
export const ANDROID_PACKAGE: string = twa.packageId;

const FINGERPRINT = /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/;

export type AssetLink = {
  relation: string[];
  target: { namespace: "android_app"; package_name: string; sha256_cert_fingerprints: string[] };
};

/**
 * The statement for a fingerprint setting: one or more SHA-256 fingerprints,
 * separated by commas or spaces. Anything that is not a fingerprint is left
 * out, and with none at all the answer is an empty list — the honest answer
 * before the app exists, rather than a malformed entry that fails
 * verification.
 */
export function assetLinks(setting: string | undefined): AssetLink[] {
  return (setting || "")
    .split(/[\s,]+/)
    .map((f) => f.trim().toUpperCase())
    .filter((f) => FINGERPRINT.test(f))
    .map((fp) => ({
      relation: ["delegate_permission/common.handle_all_urls"],
      target: { namespace: "android_app", package_name: ANDROID_PACKAGE, sha256_cert_fingerprints: [fp] },
    }));
}
