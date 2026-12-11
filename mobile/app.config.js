/**
 * app.json, with one guard in front of it.
 *
 * The bundle ID and package name in app.json are permanent once a store has
 * seen them, and Apple ties a bundle ID to the developer account at the first
 * signed build. While they were undecided, only the "simulator" profile could
 * build. They were settled on 11 December 2026: com.projectyoubydeepika.app,
 * the reverse of the domain, decided by Claude on Eshan's instruction to take
 * the remaining decisions that night (docs/decisions/ADR-002-native-apps.md).
 * If they ever have to change before the first upload to a store, set this
 * back to false in the same change, so nothing is signed with the old ones.
 */
const IDENTIFIERS_CONFIRMED = true;

module.exports = ({ config }) => {
  const profile = process.env.EAS_BUILD_PROFILE;
  if (!IDENTIFIERS_CONFIRMED && profile && profile !== "simulator") {
    throw new Error(
      `The "${profile}" build profile is blocked: the bundle ID and package name ` +
        `(${config.ios?.bundleIdentifier}) are not confirmed yet. See docs/decisions/ADR-002-native-apps.md.`
    );
  }
  return config;
};
