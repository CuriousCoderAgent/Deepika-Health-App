/**
 * Makes Deepika's survey as a Google Form, or brings an existing one up to
 * date, with a spreadsheet for the answers.
 *
 * How to use it
 *   1. Sign in to the Google account that owns the form, or should own it: the
 *      practice's own, not a personal one. Whoever owns the form can read every
 *      name and phone number left on it. With more than one Google account
 *      signed in, use a private window signed in to that one alone.
 *   2. To update the form that already exists, so that its link keeps working,
 *      open it, copy the address from the browser (it ends in /edit) and paste
 *      it between the quotes of EXISTING_FORM below. To make a new form
 *      instead, leave EXISTING_FORM empty.
 *   3. Open https://script.new, delete what is there, paste this whole file.
 *   4. Press Run. Google asks for permission the first time, because the script
 *      makes or changes a form and a spreadsheet in your Drive. It is your own
 *      script, so the "Google hasn't verified this app" screen is expected:
 *      Advanced, then "Go to" followed by whatever the project is called.
 *   5. The links are in the Execution log at the bottom: the one to send, the
 *      one for the website, the one to edit and the one to the answers.
 *
 * Updating replaces every question on the form and gives it a fresh answers
 * spreadsheet, so the old sheet's columns for the old questions are left
 * behind (move that sheet to the bin). It refuses a form that already has
 * answers: changing the questions under them would mix two surveys in one
 * sheet. Make a new form for the new questions in that case.
 *
 * The questions live in SURVEY below and nowhere else. They are Deepika's
 * questionnaire as revised on 11 December 2026, word for word: docs/SURVEY.md
 * says what each one is for and what changed.
 *
 * What is known about it against Google: this version made Deepika's form on
 * 12 December 2026 without an error, and the form, read back, matched SURVEY.
 * Updating a form in place has not been run against Google yet. `node docs/survey/check.mjs`
 * runs this file against a stand-in that knows the method names used here,
 * which catches a typo and nothing more.
 */

/** The form to update, as its /edit address. Empty: make a new form. */
var EXISTING_FORM = "";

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
        "Weight management",
        "Feel unfit in daily life",
        "Want to build strength",
        "Want to feel good in my body",
        "Not eating well",
        "Poor sleep",
        "Perimenopause or Menopause",
        "Managing a health condition (Thyroid, PCOS/PCOD, Diabetes)"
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
        "No time after work and family",
        "Don't know where to start",
        "I start but cannot stay consistent",
        "I find it difficult to eat healthy",
        "I don't like exercising",
        "I find gym, fitness classes intimidating",
        "A pain or health issue holds me back",
        "Not a priority for me"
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
        "Dance or Zumba",
        "Swimming",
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
        "With a yoga teacher",
        "With a personal trainer",
        "With a nutritionist",
        "With a health coach focusing on holistic health",
        "With an app at my pace",
        "I'm not planning to focus on my health right now"
      ],
      "other": true,
      "required": true
    },
    {
      "id": "difference",
      "kind": "many",
      "max": 3,
      "title": "What would make the biggest difference for you this time? (pick up to 3)",
      "options": [
        "Someone truly invested to keep me on track",
        "Seeing results I can measure",
        "A plan built around my life and goals",
        "Easy with small baby steps",
        "Holistic approach across food, exercise and lifestyle",
        "Help me navigate perimenopause and menopause",
        "Safe space with no judgement"
      ],
      "other": true,
      "required": true
    },
    {
      "id": "exercise",
      "kind": "one",
      "title": "How would you prefer to exercise? (pick one)",
      "options": [
        "Small group class, online",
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
      "title": "Thank you for your thoughtful input. If you'd like to hear when the programme launches, please leave your details below."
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
  var form;
  if (EXISTING_FORM) {
    form = FormApp.openByUrl(EXISTING_FORM);
    var answered = form.getResponses().length;
    if (answered > 0) {
      Logger.log(
        "Stopped: this form already has " + answered + " answer(s). Changing its questions would mix two " +
          "surveys in one sheet. Empty EXISTING_FORM and run again to make a new form for the new questions."
      );
      return;
    }
    form.getItems().forEach(function (item) {
      form.deleteItem(item);
    });
    // Its old sheet keeps columns for the old questions; the new answers get a sheet of their own.
    try {
      form.removeDestination();
    } catch (e) {}
    form.setTitle(SURVEY.title);
  } else {
    form = FormApp.create(SURVEY.title);
  }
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
  try {
    form.setAcceptingResponses(true);
  } catch (e) {}

  var published = form.getPublishedUrl();
  var link = published;
  try {
    link = form.shortenFormUrl(published);
  } catch (e) {}

  Logger.log((EXISTING_FORM ? "Updated. " : "") + "Send this link:   " + link);
  // The website shows the form inside its own /survey page (website/README.md, SURVEY_URL).
  Logger.log("For the website:  " + published);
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
