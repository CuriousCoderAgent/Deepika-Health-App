# The survey

Deepika's two-minute survey for the women's groups she is in on WhatsApp. It
is research for the programme she plans to open next year, not a feature of
this app. It is written down here because what comes back is one of the three
inputs to what the app becomes next (`docs/NEXT-STEPS.md`).

**State on 29 November 2026:** the questionnaire is final. It is hers, word for
word, and is what the script below builds. The form that exists was made a day
earlier from an earlier set of questions, so a new one has to be made from the
script. Nothing has been sent, and nothing in the app was built for it.

---

## What each question decides

A question earns its place by changing a decision. These are the decisions.

| Question | What it decides |
| --- | --- |
| 1 Age · 2 What describes her | Who the programme is really for. The brief says 38 to 50; she says 30 plus, post-partum included (`docs/PILOT-FEEDBACK.md`, Round 2, item 11). |
| 3 Biggest struggles | What the programme leads with. |
| 4 What gets in the way | What a day's plan has to survive: no time, tiredness, family first, not knowing where to start. |
| 5 What worked · 6 Why | What she is being compared with, and who has already paid for help. |
| 7 How she would most like to work on it | The size of her own offer. One answer is a health coach; the others are going it alone, a class, a trainer, a nutritionist, a simple app, and not now. |
| 8 What would make the difference | Which of her Project You promises to lead with (`docs/COACHING-METHOD.md`): check-ins, a plan built around her life, small changes, the whole picture, her life stage, care without judgement. |
| 9 Worth it in six months | What "it worked" means to them, and how far that is from her own definition, which is not weight. |
| 10 How to exercise | Which online format: a group, one-to-one, or a recording. |
| 11 Anything else | What nobody thought to ask. |
| Name and contact | The list for the launch. |

### Three answers that would change plans

Worth writing down before the answers arrive, so they are read against
something.

- **Few choosing a health coach on question 7, with "a simple app" or "on my
  own" ahead.** Then most of these women are not asking for what she is
  building first, and the path in `CLAUDE.md` where people use the app without
  her stops being a later question.
- **"Weight or inches down" far ahead of everything else on question 9.** Her
  measure of success is staying with it past three months, and the app leads
  with consistency, not the scale. Both would need a way to meet people where
  they start.
- **"Managing a health condition" near the top of question 3.** That is where
  coaching meets medicine (`CLAUDE.md`, Scope of practice). A doctor's
  go-ahead on file and someone to refer to stop being edge cases, and the
  referral network on the Pilot MVP gate stops being a later item.

---

## The survey

Generated from the script: `node docs/survey/check.mjs --text`. If the two
differ, the script is right.

```
Your health, and what gets in the way

Hi, I'm Deepika. I'm designing a health programme for busy women juggling work
and family, and I'd love your input on your health goals, struggles and what
gets in the way. It takes about 2 minutes, and your answers will directly
shape what I build. No name needed: your answers are anonymous unless you
choose to leave your details at the end. Thank you!

1. What is your age? (pick one)
   - 30-35
   - 35-40
   - 40-45
   - 45-50
   - 50+

2. Which of these describe you? (pick all that apply)
   - Working full-time
   - Working part-time
   - On a break
   - Child under 5
   - Child above 5
   - No children

3. What are your biggest health struggles right now? (pick up to 3)
   - Want to lose weight
   - Always tired or low on energy
   - Feel unfit in daily life
   - Not eating well
   - Poor sleep
   - Hormonal changes (periods, mood, perimenopause)
   - Managing a health condition (thyroid, PCOS/PCOD, diabetes)
   - Other

4. What gets in the way of working on your health? (pick up to 3)
   - No time
   - Don't know where to start
   - I start but cannot stay consistent
   - Not a priority - Family or work comes first
   - Too tired or low on energy
   - A pain or health issue holds me back
   - Other

5. What has worked best for you in the past? (pick one)
   - Gym
   - Personal trainer
   - Yoga
   - Dietitian or nutritionist
   - App or online programme
   - Self-guided (YouTube, Instagram)
   - Nothing has worked so far
   - Have not tried anything
   - Other

6. Why did it work? Or did not work? (optional)

7. Over the next few months, how would you most like to work on your health?
   (pick one)
   - On my own (YouTube, Instagram)
   - Yoga class
   - With a personal trainer
   - With a nutritionist
   - With a health coach who guides me across food, exercise and lifestyle
   - With a simple app focusing on food, exercise and lifestyle
   - I'm not planning to focus on my health right now

8. What would make the biggest difference for you this time? (pick up to 3)
   - Regular check-ins to keep me on track
   - Seeing results I can measure
   - A plan built around my life
   - Small changes I can keep up
   - Holistic approach across food, exercise and lifestyle
   - Help me navigate perimenopause and menopause
   - Genuine care without judgement
   - Other

9. Six months from now, what would make you say "this was worth it"? (pick up
   to 3)
   - Weight or inches down
   - Feeling stronger and fitter in daily life
   - Better blood reports
   - Healthy habits that have stuck
   - Feeling good about myself and my body again
   - Confident I'm set up to age well
   - Other

10. How would you prefer to exercise? (pick one)
   - Group class, online
   - 1:1 with a trainer, online
   - On my own with a recording
   - Other

11. Anything else you'd like me to know? (optional)

I'm building a health programme for women. If you would like to know more,
please share your details below.
    Name
    Phone no / email id

After sending: Thank you. This really helps. Deepika
```

The questions and their options are hers. Three things around them are not in
her sheet and were supplied here: the form's title; the last sentence of the
opening, which says the answers are anonymous unless she leaves her details;
and the thank-you. The opening itself is her own message for the groups.

Two small things were made consistent and nothing else was changed: "pick up
to 3" is written the same way each time, and question 6 says "(optional)" as
question 11 does.

---

## How it got here

Three versions in two days.

**Her first draft, 28 November.** Ten questions, a name and a phone number.

**A review of it**, the same day, which suggested fixes and additions and was
built as a form. That version is in this file's history.

**Her final questionnaire, 29 November**, which is what is above. Set beside
the review:

- **Taken up.** "Pick up to 3" where a list could be ticked whole. Answers for
  someone for whom nothing worked, or who has tried nothing. The why as its own
  optional question. "Other" on the long lists. Too tired, and a pain or health
  issue, among what gets in the way. One page, with the name and contact as the
  last thing on it and no question in front of them.
- **New, and hers.** Question 7, which asks how she would most like to work on
  her health and names a health coach as one answer among seven. It replaces
  two questions about what past help lacked and what a coach must give, which
  could only be answered by someone already thinking about a coach.
- **Kept as she first wrote them.** The age bands, and work and children as one
  tick-all question. Two things follow for reading the answers, and the
  answers page says both beside the charts: a woman of exactly 35, 40, 45 or
  50 may be in either of two bands, and question 2's shares add up to more
  than 100%. There is also no answer for a woman under 30 or for one at home
  full-time; question 1 has to be answered, so a few may pick the nearest.
- **Left out.** In-person exercise, time on a weekday, the question that asked
  whether she wanted to hear more, and price. The line promising that a number
  would be used for nothing else went with the rewording of the last part.

---

## Making the form

**As a Google Form.** `docs/survey/make-google-form.gs` builds the whole thing,
with a spreadsheet for the answers. The steps are at the top of that file: sign
in to the Google account that should own the answers, open script.new, paste,
Run. That account is the practice's own Google account and no personal one
(decided 28 November). If the browser is signed in to more than one Google
account, a private window signed in to that one alone is the safe way.

**The form made on 28 November is out of date.** It was built from the review's
questions, in the practice's account, and was sent to nobody. Make a new one
from the script and move the old form and its spreadsheet to the bin, so that
the old link cannot be sent by mistake.

**What is known about the script against Google.** An earlier version ran once,
on 28 November, from a desktop browser, and made its form without an error;
that is the report of the session that ran it, and nothing in this
repository's build can reach Google to check it again. That run also showed
that a second page for the name and number costs an extra click on an almost
empty page, which is why everything is on one page now. The version here has
not been run. It makes the calls that one made, less the second page, plus one
new one: the sentence above the name is a "title and description" block.
`node docs/survey/check.mjs` runs it against a stand-in, which catches a
mistake in the questions or a mistyped call and nothing more. If Google stops
on a line, the line number is all that is needed to fix it.

After making the form, by hand:

1. Open the link on a phone and answer it twice, once leaving a name and once
   leaving nothing. Both should end on the same single *Submit*. Delete both
   answers afterwards, in the form's Responses tab **and** in the spreadsheet:
   deleting an answer in the form leaves its row in the sheet.
2. On questions 3, 4, 8 and 9, open the three-dot menu and turn on *Shuffle
   option order*. On a long list the first few options are picked more often,
   and shuffling evens that out. "Other" stays last.
3. In Settings, check that email addresses are not collected and that "Limit
   to 1 response" is off. That setting makes everyone sign in to Google first.

**In anything else.** The text above is all it needs. Keep the questions and
options as written, or say what changed: the page that reads the answers
matches on them (*Where the answers go*, below).

---

## Sending it

- **Her opening line** for the groups is the first four sentences of the form's
  own opening, as she wrote it.
- If a group has rules about surveys or promotions, ask its admin first.
- Say when it closes. A date gets answers sooner.
- One reminder, two or three days in. Not a second.
- If she is willing to share what she learns with the group, say so in the
  message. It is a fair trade for their time.

---

## Where the answers go

**The form's spreadsheet** holds everything, names and contacts included. It is
the only place those are kept.

**The answers page** is a dashboard on Eshan's Claude account, private until he
shares it. It is listed there, under Artifacts, as "Deepika's health survey".
Its address is deliberately not written here: this repository is public, and
the page will hold what real women typed. It opens on three figures: how many
have answered, how many would choose a health coach, and how many left their
details. Then each question as bars ranked by how often an answer was picked,
with what was typed beside them. Everything can be narrowed by age and by any
one line of "which of these describe you".

Until the survey has gone out it runs on 48 made-up answers, and says so at the
top. Its source is named "Sample answers (made up)".

When the form has answers, the made-up ones and the note about them come off,
and the page is given the real ones. There are two ways, and the choice follows
from where the form lives. The form and its sheet are in the practice's Google
account. The Google Drive connection on Eshan's Claude account belongs to a
different, personal Google account, so it cannot see that sheet as things
stand.

- **Share the sheet, view only, with the account the connection uses.** The
  page then reads the sheet afresh each time it is opened, and nothing is
  pasted or copied. The sheet stays owned by the practice's account.
- **Share nothing.** The page is given an export of the sheet instead, one
  upload at a time, with the name and contact columns deleted first: a file
  attached to the page can be read whole by anyone the page is shared with.
  The count of who left their details is then lost, and has to be read from
  the sheet.

Which of the two is Eshan's to say.

Three things about how it reads:

- It keeps the survey's eleven columns. From the name and the contact it keeps
  only whether anything was left, never what. Every other column is dropped
  before anything is counted or shown.
- It finds each column by a few words of its question, and counts an answer as
  an option only when it matches the option's text. An answer that matches
  nothing is listed as typed, not lost. So a reworded question or option has to
  be changed in the page too: its copy of the options is at the top of its
  script.
- Shares are out of those who answered the question, and add up to more than
  100% where up to three could be picked.

**Why the survey itself is not a Claude page.** A Claude page can only save
something for a person who is signed in to Claude and has been given access.
Women opening a link from a WhatsApp group are neither.

**Why it is not a page in this app.** It could be: a public page here that
saves to the app's database. That would put strangers' phone numbers beside
members' health records, and open a door anyone can write through, for
something a form does in ten minutes. Worth doing only if the survey becomes a
standing part of how people join.

---

## Privacy

Names, phone numbers and email addresses of women who are not members, given
for one purpose.

- Whoever owns the Google account that runs the script can read all of them.
  It is to be the practice's own account, not a personal one.
- The survey says what the details are for: hearing more about the programme.
  It no longer says in words that they will not be passed on. They should not
  be, all the same.
- If someone asks to be taken off: delete her row in the spreadsheet and her
  answer in the form's Responses tab. The answers page follows the sheet.
- Typed answers can identify someone even without a name, so the answers page
  is shared only with people who may read the sheet.
- Nothing from the survey goes into this repository or the app's database.
