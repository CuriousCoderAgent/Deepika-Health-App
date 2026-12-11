import { NextResponse } from "next/server";
import { assetLinks } from "@/lib/assetLinks";

/**
 * Digital Asset Links — how Android verifies that this website and the Play
 * Store app are the same product.
 *
 * Without a matching fingerprint here, the Android app still runs but Chrome
 * keeps a URL bar pinned across the top of it, which is the giveaway that a
 * "Play Store app" is a wrapped website. With it, the app opens clean.
 *
 * The fingerprint comes from the key Google signs the app with, which only
 * exists after the first upload to the Play Console — so this reads it from an
 * environment variable rather than being hardcoded. That means enabling the
 * Android app is a variable and a redeploy, not a code change. The package
 * name comes from android/twa-manifest.json, the file the bundle is built
 * from (lib/assetLinks.ts).
 *
 * Play Console → Test and release → Setup → App signing → "App signing key
 * certificate" → SHA-256 certificate fingerprint. Not the upload key; the app
 * signing key. Getting those two the wrong way round is the usual reason the
 * URL bar never goes away.
 */
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(assetLinks(process.env.ANDROID_CERT_SHA256), {
    headers: {
      "Content-Type": "application/json",
      // Chrome re-checks this; a long cache would strand a fingerprint change.
      "Cache-Control": "public, max-age=300",
    },
  });
}
