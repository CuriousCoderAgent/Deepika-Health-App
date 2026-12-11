const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// The app shares a few of the website's own modules rather than copying them,
// so the two cannot drift apart: the shared mood definitions and the India
// calendar (../lib/dayView.ts, ../lib/calendar.ts) and the types. Only pure
// files with no imports beyond each other are used from there; anything that
// reaches the database or the browser stays out (tests/shared.test.ts).
config.watchFolders = [...(config.watchFolders ?? []), path.resolve(__dirname, "../lib")];

module.exports = config;
