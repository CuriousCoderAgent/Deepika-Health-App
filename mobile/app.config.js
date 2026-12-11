/**
 * app.json, with one guard in front of it.
 *
 * The bundle ID and package name in app.json are permanent once a store has
 * seen them, and Apple ties a bundle ID to the developer account at the first
 * signed build. Eshan has not confirmed them yet (docs/decisions/ADR-002-native-apps.md),
 * so until he has, only the "simulator" profile builds: an iPhone Simulator
 * build, which is never signed and which Apple never sees. Any other profile
 * stops here with the reason. Set IDENTIFIERS_CONFIRMED to true in the same
 * change that writes the confirmed identifiers into app.json.
 */
const IDENTIFIERS_CONFIRMED = false;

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
