// Lets the tests import the app's TypeScript the way Metro does: a relative
// import with no extension finds the .ts file. Node itself insists on one.
import { register } from "node:module";
register("./resolve-hooks.mjs", import.meta.url);
