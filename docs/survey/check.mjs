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
  tail.map((q) => q.id).join() === ["details", ...PERSONAL].join() && tail[0].kind === "note" && /leave your details/.test(tail[0].title),
  tail.map((q) => q.id).join(),
);
check("the name and the contact are both optional", tail.slice(1).every((q) => q.required === false));

// ── The script, run against a stand-in for Google ───────────────────────────

const METHODS = {
  form: [
    "setTitle", "setDescription", "setConfirmationMessage", "setCollectEmail", "setShowLinkToRespondAgain", "setRequireLogin",
    "addMultipleChoiceItem", "addCheckboxItem", "addTextItem", "addParagraphTextItem", "addSectionHeaderItem",
    "getResponses", "getItems", "deleteItem", "removeDestination",
    "setDestination", "setPublished", "setAcceptingResponses", "getPublishedUrl", "shortenFormUrl", "getEditUrl",
  ],
  one: ["setChoiceValues", "showOtherOption", "setTitle", "setHelpText", "setRequired"],
  many: ["setChoiceValues", "showOtherOption", "setValidation", "setTitle", "setHelpText", "setRequired"],
  line: ["setTitle", "setHelpText", "setRequired"],
  long: ["setTitle", "setHelpText", "setRequired"],
  note: ["setTitle", "setHelpText"],
};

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

/**
 * Runs makeSurvey() against a stand-in. `existing` is the stand-in's form that
 * EXISTING_FORM points at: its old items and how many answers it has.
 */
function run(existing) {
  const built = { items: [], log: [], created: false, opened: null, removedDestination: false };
  const item = (kind) => {
    const record = { kind };
    built.items.push(record);
    return standIn(kind, record);
  };
  if (existing) built.items.push(...existing.items.map((title) => ({ kind: "old", title })));
  const form = standIn("form", {
    addMultipleChoiceItem: () => item("one"),
    addCheckboxItem: () => item("many"),
    addTextItem: () => item("line"),
    addParagraphTextItem: () => item("long"),
    addSectionHeaderItem: () => item("note"),
    setTitle: (title) => void (built.title = title),
    setDescription: (text) => void (built.description = text),
    setConfirmationMessage: (text) => void (built.thanks = text),
    getResponses: () => Array.from({ length: existing?.answers ?? 0 }),
    getItems: () => [...built.items],
    deleteItem: (it) => void built.items.splice(built.items.indexOf(it), 1),
    removeDestination: () => void (built.removedDestination = true),
    setDestination: (type, id) => void (built.destination = { type, id }),
    getPublishedUrl: () => "https://docs.google.com/forms/d/e/stand-in/viewform",
    shortenFormUrl: () => "https://forms.gle/stand-in",
    getEditUrl: () => "https://docs.google.com/forms/d/stand-in/edit",
  });
  const context = {
    FormApp: {
      create: (title) => {
        built.created = true;
        built.title = title;
        return form;
      },
      openByUrl: (url) => {
        built.opened = url;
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
  const target = existing ? existing.url : "";
  const code = source.replace(/^var EXISTING_FORM = "";$/m, `var EXISTING_FORM = ${JSON.stringify(target)};`);
  try {
    vm.runInNewContext(`${code}\nmakeSurvey();`, context, { filename: "make-google-form.gs" });
  } catch (error) {
    built.threw = String(error);
  }
  return built;
}

check("EXISTING_FORM is empty as committed, so a run makes a new form unless someone fills it in", /^var EXISTING_FORM = "";$/m.test(source));

const asWritten = (built) =>
  built.items.length === survey.questions.length &&
  built.items.every((i, n) => {
    const q = survey.questions[n];
    return (
      i.kind === q.kind &&
      i.title === q.title &&
      JSON.stringify(i.options) === JSON.stringify(q.options) &&
      Boolean(i.other) === Boolean(q.other) &&
      i.required === q.required &&
      i.help === q.help
    );
  });

const made = run(null);
check("makeSurvey() runs to the end", !made.threw, made.threw);
check("with EXISTING_FORM empty it makes a new form", made.created && made.opened === null);
check("the form has the survey's title, opening and thank-you", made.title === survey.title && made.description === survey.intro && made.thanks === survey.thanks);
check("every question is made, in order, each as the right kind, and all on one page", made.items.length === survey.questions.length && made.items.every((i, n) => i.kind === survey.questions[n].kind && i.title === survey.questions[n].title), `${made.items.length} made`);
check("each has its options, Other where asked, its note if it has one, and is required or not as written", asWritten(made));
check(
  "each pick-up-to question refuses one more than its limit, and pick-all has none",
  made.items.every((i, n) => survey.questions[n].kind !== "many" || i.validation?.atMost === survey.questions[n].max),
);
check("the answers go to a spreadsheet", made.destination?.type === "SPREADSHEET" && made.destination?.id === "sheet-stand-in");
check(
  "the log gives four links, one of them the full address the website needs",
  made.log.length === 4 && made.log.every((line) => line.includes("https://")) && made.log.some((line) => /For the website: +https:\/\/docs\.google\.com\/forms\/d\/e\//.test(line)),
  made.log.join(" | "),
);

const EDIT = "https://docs.google.com/forms/d/the-old-one/edit";
const updated = run({ url: EDIT, items: ["An old question", "Another"], answers: 0 });
check("an existing form with no answers is opened, not copied", !updated.threw && updated.opened === EDIT && !updated.created, updated.threw);
check("its old questions are gone and the new ones are there, exactly as written", asWritten(updated), updated.items.map((i) => i.title).join(" | "));
check("it is renamed, and its answers go to a fresh sheet", updated.title === survey.title && updated.removedDestination && updated.destination?.id === "sheet-stand-in");
check("the log says it was updated", /^Updated\. Send this link/.test(updated.log[0] ?? ""), updated.log[0]);

const answered = run({ url: EDIT, items: ["An old question"], answers: 4 });
check(
  "a form that already has answers is left exactly as it was, and the log says why",
  !answered.threw && answered.items.length === 1 && answered.items[0].kind === "old" && !answered.destination && !answered.removedDestination &&
    answered.log.length === 1 && /already has 4 answer/.test(answered.log[0]),
  answered.log.join(" | "),
);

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
