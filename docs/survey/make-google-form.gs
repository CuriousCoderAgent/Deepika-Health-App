/**
 * Makes Deepika's survey as a Google Form, with a spreadsheet for the answers.
 *
 * How to use it
 *   1. Sign in to the Google account that should own the answers: the
 *      practice's own, not a personal one. Whoever owns the form can read every
 *      name and phone number left on it. With more than one Google account
 *      signed in, use a private window signed in to that one alone.
 *   2. Open https://script.new, delete what is there, paste this whole file.
 *   3. Press Run. Google asks for permission the first time, because the script
 *      makes a form and a spreadsheet in your Drive. It is your own script, so
 *      the "Google hasn't verified this app" screen is expected: Advanced, then
 *      "Go to" followed by whatever the project is called.
 *   4. The link to send, the link to edit and the link to the answers are in
 *      the Execution log at the bottom.
 *
 * The questions live in SURVEY below and nowhere else. They are Deepika's final
 * questionnaire of 29 November 2026, word for word: docs/SURVEY.md says what
 * each one is for. Running this again makes a second form; it never changes
 * one that already exists.
 *
 * An earlier version, with an earlier set of questions, was run against Google
 * once, on 28 November 2026, and made its form without an error. That version
 * put the name and the number on a second page, which cost an extra click on an
 * almost empty page; this one keeps everything on one page. This version has
 * not been run against Google. It uses the calls that one did, less the second
 * page, plus one it did not: the line of text above the name, which is a
 * "title and description" block (addSectionHeaderItem). `node
 * docs/survey/check.mjs` runs it against a stand-in that knows the method
 * names used here, which catches a typo and nothing more.
 */

var SURVEY = {
  "title": "Your health, and what gets in the way",
  "intro": "Hi, I'm Deepika. I'm designing a health programme for busy women juggling work and family, and I'd love your input on your health goals, struggles and what gets in the way. It takes about 2 minutes, and your answers will directly shape what I build. No name needed: your answers are anonymous unless you choose to leave your details at the end. Thank you!",
  "thanks": "Thank you. This really helps. Deepika",
  "questions": [
    {
      "id": "age",
      "kind": "one",
      "title": "What is your age? (pick one)",
      "options": [
        "30-35",
        "35-40",
        "40-45",
        "45-50",
        "50+"
      ],
      "required": true
    },
    {
      "id": "describe",
      "kind": "many",
      "title": "Which of these describe you? (pick all that apply)",
      "options": [
        "Working full-time",
        "Working part-time",
        "On a break",
        "Child under 5",
        "Child above 5",
        "No children"
      ],
      "required": true
    },
    {
      "id": "struggles",
      "kind": "many",
      "max": 3,
      "title": "What are your biggest health struggles right now? (pick up to 3)",
      "options": [
        "Want to lose weight",
        "Always tired or low on energy",
        "Feel unfit in daily life",
        "Not eating well",
        "Poor sleep",
        "Hormonal changes (periods, mood, perimenopause)",
        "Managing a health condition (thyroid, PCOS/PCOD, diabetes)"
      ],
      "other": true,
      "required": true
    },
    {
      "id": "barriers",
      "kind": "many",
      "max": 3,
      "title": "What gets in the way of working on your health? (pick up to 3)",
      "options": [
        "No time",
        "Don't know where to start",
        "I start but cannot stay consistent",
        "Not a priority - Family or work comes first",
        "Too tired or low on energy",
        "A pain or health issue holds me back"
      ],
      "other": true,
      "required": true
    },
    {
      "id": "worked",
      "kind": "one",
      "title": "What has worked best for you in the past? (pick one)",
      "options": [
        "Gym",
        "Personal trainer",
        "Yoga",
        "Dietitian or nutritionist",
        "App or online programme",
        "Self-guided (YouTube, Instagram)",
        "Nothing has worked so far",
        "Have not tried anything"
      ],
      "other": true,
      "required": true
    },
    {
      "id": "why",
      "kind": "long",
      "title": "Why did it work? Or did not work? (optional)",
      "required": false
    },
    {
      "id": "next",
      "kind": "one",
      "title": "Over the next few months, how would you most like to work on your health? (pick one)",
      "options": [
        "On my own (YouTube, Instagram)",
        "Yoga class",
        "With a personal trainer",
        "With a nutritionist",
        "With a health coach who guides me across food, exercise and lifestyle",
        "With a simple app focusing on food, exercise and lifestyle",
        "I'm not planning to focus on my health right now"
      ],
      "required": true
    },
    {
      "id": "difference",
      "kind": "many",
      "max": 3,
      "title": "What would make the biggest difference for you this time? (pick up to 3)",
      "options": [
        "Regular check-ins to keep me on track",
        "Seeing results I can measure",
        "A plan built around my life",
        "Small changes I can keep up",
        "Holistic approach across food, exercise and lifestyle",
        "Help me navigate perimenopause and menopause",
        "Genuine care without judgement"
      ],
      "other": true,
      "required": true
    },
    {
      "id": "worth",
      "kind": "many",
      "max": 3,
      "title": "Six months from now, what would make you say \"this was worth it\"? (pick up to 3)",
      "options": [
        "Weight or inches down",
        "Feeling stronger and fitter in daily life",
        "Better blood reports",
        "Healthy habits that have stuck",
        "Feeling good about myself and my body again",
        "Confident I'm set up to age well"
      ],
      "other": true,
      "required": true
    },
    {
      "id": "exercise",
      "kind": "one",
      "title": "How would you prefer to exercise? (pick one)",
      "options": [
        "Group class, online",
        "1:1 with a trainer, online",
        "On my own with a recording"
      ],
      "other": true,
      "required": true
    },
    {
      "id": "more",
      "kind": "long",
      "title": "Anything else you'd like me to know? (optional)",
      "required": false
    },
    {
      "id": "details",
      "kind": "note",
      "title": "I'm building a health programme for women. If you would like to know more, please share your details below."
    },
    {
      "id": "name",
      "kind": "line",
      "title": "Name",
      "required": false
    },
    {
      "id": "contact",
      "kind": "line",
      "title": "Phone no / email id",
      "required": false
    }
  ]
};

function makeSurvey() {
  var form = FormApp.create(SURVEY.title);
  form.setDescription(SURVEY.intro);
  form.setConfirmationMessage(SURVEY.thanks);
  form.setCollectEmail(false);
  form.setShowLinkToRespondAgain(false);

  // A work or school Google account makes forms that only colleagues can open.
  // An ordinary account has no such setting and may refuse the call, hence the try.
  try {
    form.setRequireLogin(false);
  } catch (e) {}

  // One page, on purpose. A second page for the name and the number was tried:
  // Google keeps the button as Next and, for anyone who skips that page, shows
  // one with only a Submit button on it. Whoever closes the tab there has sent
  // nothing.
  SURVEY.questions.forEach(function (q) {
    addQuestion(form, q);
  });

  var answers = SpreadsheetApp.create(SURVEY.title + " (answers)");
  form.setDestination(FormApp.DestinationType.SPREADSHEET, answers.getId());

  // Newer forms can exist unpublished. Older ones have no such switch.
  try {
    if (typeof form.setPublished === "function") form.setPublished(true);
  } catch (e) {}

  var link = form.getPublishedUrl();
  try {
    link = form.shortenFormUrl(link);
  } catch (e) {}

  Logger.log("Send this link:   " + link);
  Logger.log("Change the form:  " + form.getEditUrl());
  Logger.log("Read the answers: " + answers.getUrl());
}

function addQuestion(form, q) {
  var item;
  if (q.kind === "one") {
    item = form.addMultipleChoiceItem();
    item.setChoiceValues(q.options);
    if (q.other) item.showOtherOption(true);
  } else if (q.kind === "many") {
    item = form.addCheckboxItem();
    item.setChoiceValues(q.options);
    if (q.other) item.showOtherOption(true);
    if (q.max) {
      item.setValidation(FormApp.createCheckboxValidation().requireSelectAtMost(q.max).build());
    }
  } else if (q.kind === "line") {
    item = form.addTextItem();
  } else if (q.kind === "long") {
    item = form.addParagraphTextItem();
  } else {
    // A line of text between questions. It asks nothing, so it cannot be required.
    item = form.addSectionHeaderItem();
    item.setTitle(q.title);
    if (q.help) item.setHelpText(q.help);
    return item;
  }
  item.setTitle(q.title);
  if (q.help) item.setHelpText(q.help);
  item.setRequired(q.required === true);
  return item;
}
