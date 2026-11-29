// Checks docs/survey/make-google-form.gs without a Google account.
//
//   node docs/survey/check.mjs          run the checks
//   node docs/survey/check.mjs --text   also print the survey as plain text
//
// What it can tell you: the questions are well formed, and the script calls
// only the Google Forms methods listed below, in an order that builds the form
// described in docs/SURVEY.md. What it cannot tell you: that Google agrees
// those methods exist and behave as written. Only running the script does, and
// that is how the second page was found to cost an extra click (28 Nov 2026).

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const source = readFileSync(fileURLToPath(new URL("./make-google-form.gs", import.meta.url)), "utf8");

let failed = 0;
function check(name, ok, detail = "") {
  if (!ok) failed += 1;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${!ok && detail ? ` — ${detail}` : ""}`);
}

// ── The questions ───────────────────────────────────────────────────────────

const literal = source.match(/^var SURVEY = (\{[\s\S]*?^\});$/m);
check("SURVEY is one object written as JSON", Boolean(literal));
const survey = JSON.parse(literal[1]);
const everything = survey.questions;
// The two that are a person's own, and so are asked last and never required.
const PERSONAL = ["name", "contact"];

const ids = everything.map((q) => q.id);
check("every question has its own id", new Set(ids).size === ids.length, ids.join(" "));

const titles = everything.map((q) => q.title);
check("no two questions share a title", new Set(titles).size === titles.length);

for (const q of everything) {
  const choice = q.kind === "one" || q.kind === "many";
  if (q.kind === "note") {
    check(`${q.id}: a line of text asks nothing`, q.options === undefined && q.required === undefined);
    continue;
  }
  if (!choice) {
    check(`${q.id}: a typed answer has no options`, q.options === undefined && (q.kind === "line" || q.kind === "long"));
    continue;
  }
  const options = q.options ?? [];
  check(`${q.id}: between 2 and 10 options`, options.length >= 2 && options.length <= 10, String(options.length));
  check(`${q.id}: no option twice`, new Set(options.map((o) => o.toLowerCase())).size === options.length);
  check(
    `${q.id}: no option starts or ends with a space, and none is called Other`,
    options.every((o) => o === o.trim() && o.toLowerCase() !== "other"),
  );
  if (q.kind === "many") {
    check(
      `${q.id}: the title says how many to pick, and the form holds it to that`,
      q.max > 0 ? q.title.includes(`(pick up to ${q.max})`) : q.max === undefined && q.title.includes("(pick all that apply)"),
    );
  }
  if (q.kind === "one") {
    check(`${q.id}: the title says pick one`, q.title.includes("(pick one)"));
  }
  // An answer that looks like a date gets turned into one by a spreadsheet.
  check(
    `${q.id}: no option a spreadsheet would read as a date`,
    options.every((o) => !/^\d{1,2}\s*[-/]\s*\d{1,2}$/.test(o) || Number(o.split(/[-/]/)[0]) > 12),
    options.join(" | "),
  );
}

const tail = survey.questions.slice(-3);
check(
  "the name and the contact come last, under a line that says what they are for",
  tail.map((q) => q.id).join() === ["details", ...PERSONAL].join() && tail[0].kind === "note" && /would like to know more/.test(tail[0].title),
  tail.map((q) => q.id).join(),
);
check("the name and the contact are both optional", tail.slice(1).every((q) => q.required === false));

// ── The script, run against a stand-in for Google ───────────────────────────

const METHODS = {
  form: [
    "setDescription", "setConfirmationMessage", "setCollectEmail", "setShowLinkToRespondAgain", "setRequireLogin",
    "addMultipleChoiceItem", "addCheckboxItem", "addTextItem", "addParagraphTextItem", "addSectionHeaderItem",
    "setDestination", "setPublished", "getPublishedUrl", "shortenFormUrl", "getEditUrl",
  ],
  one: ["setChoiceValues", "showOtherOption", "setTitle", "setHelpText", "setRequired"],
  many: ["setChoiceValues", "showOtherOption", "setValidation", "setTitle", "setHelpText", "setRequired"],
  line: ["setTitle", "setHelpText", "setRequired"],
  long: ["setTitle", "setHelpText", "setRequired"],
  note: ["setTitle", "setHelpText"],
};

const built = { items: [], log: [] };

function standIn(kind, record) {
  return new Proxy(record, {
    get(target, name) {
      if (typeof name !== "string" || name === "then") return undefined;
      if (name in target) return target[name];
      if (!METHODS[kind].includes(name)) throw new Error(`${kind}.${name} is not a method this check knows`);
      return (...args) => {
        if (name === "setChoiceValues") target.options = args[0];
        else if (name === "showOtherOption") target.other = args[0];
        else if (name === "setValidation") target.validation = args[0];
        else if (name === "setTitle") target.title = args[0];
        else if (name === "setHelpText") target.help = args[0];
        else if (name === "setRequired") target.required = args[0];
        return undefined;
      };
    },
  });
}

function item(kind) {
  const record = { kind };
  built.items.push(record);
  return standIn(kind, record);
}

const form = standIn("form", {
  addMultipleChoiceItem: () => item("one"),
  addCheckboxItem: () => item("many"),
  addTextItem: () => item("line"),
  addParagraphTextItem: () => item("long"),
  addSectionHeaderItem: () => item("note"),
  setDescription: (text) => void (built.description = text),
  setConfirmationMessage: (text) => void (built.thanks = text),
  setDestination: (type, id) => void (built.destination = { type, id }),
  getPublishedUrl: () => "https://docs.google.com/forms/d/e/stand-in/viewform",
  shortenFormUrl: () => "https://forms.gle/stand-in",
  getEditUrl: () => "https://docs.google.com/forms/d/stand-in/edit",
});

const context = {
  FormApp: {
    create: (title) => {
      built.title = title;
      return form;
    },
    createCheckboxValidation: () => {
      const rule = {};
      const builder = {
        requireSelectAtMost: (n) => {
          rule.atMost = n;
          return builder;
        },
        build: () => rule,
      };
      return builder;
    },
    DestinationType: { SPREADSHEET: "SPREADSHEET" },
  },
  SpreadsheetApp: {
    create: (name) => ({ getId: () => "sheet-stand-in", getUrl: () => "https://docs.google.com/spreadsheets/d/stand-in", name }),
  },
  Logger: { log: (line) => built.log.push(line) },
};

let threw = "";
try {
  vm.runInNewContext(`${source}\nmakeSurvey();`, context, { filename: "make-google-form.gs" });
} catch (error) {
  threw = String(error);
}
check("makeSurvey() runs to the end", threw === "", threw);

check("the form has the survey's title, opening and thank-you", built.title === survey.title && built.description === survey.intro && built.thanks === survey.thanks);
check(
  "every question is made, in order, each as the right kind, and all on one page",
  built.items.length === survey.questions.length && built.items.every((i, n) => i.kind === survey.questions[n].kind && i.title === survey.questions[n].title),
  `${built.items.length} made`,
);
check(
  "each has its options, Other where asked, its note if it has one, and is required or not as written",
  built.items.every((i, n) => {
    const q = survey.questions[n];
    return JSON.stringify(i.options) === JSON.stringify(q.options) && Boolean(i.other) === Boolean(q.other) && i.required === q.required && i.help === q.help;
  }),
);
check(
  "each pick-up-to question refuses one more than its limit, and pick-all has none",
  built.items.every((i, n) => survey.questions[n].kind !== "many" || i.validation?.atMost === survey.questions[n].max),
);
check("the answers go to a spreadsheet", built.destination?.type === "SPREADSHEET" && built.destination?.id === "sheet-stand-in");
check("the log gives three links", built.log.length === 3 && built.log.every((line) => line.includes("https://")));

// ── The survey as text, for docs/SURVEY.md and for a message ────────────────

if (process.argv.includes("--text")) {
  const lines = [survey.title, "", survey.intro, ""];
  let number = 0;
  for (const q of survey.questions) {
    if (q.kind === "note") lines.push(q.title);
    else if (PERSONAL.includes(q.id)) lines.push(`    ${q.title}`);
    else lines.push(`${(number += 1)}. ${q.title}`);
    if (q.options) for (const option of q.options) lines.push(`   - ${option}`);
    if (q.other) lines.push("   - Other");
    if (!PERSONAL.includes(q.id) && q.kind !== "note") lines.push("");
  }
  lines.push("", `After sending: ${survey.thanks}`);
  console.log(`\n${lines.join("\n")}`);
}

console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exit(failed ? 1 : 0);
