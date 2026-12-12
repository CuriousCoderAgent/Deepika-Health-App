# The survey

Deepika's two-minute survey for the women's groups she is in on WhatsApp. It
is research for the programme she plans to open next year, not a feature of
this app. It is written down here because what comes back is one of the three
inputs to what the app becomes next (`docs/NEXT-STEPS.md`).

**State on 12 December 2026:** the form with Deepika's revised questions of 11
December exists and is on the website at https://projectyoubydeepika.com/survey.
It was made by the script below, run on 12 December from an iPad in the FitRocks
Google account, the same account that made the 28 November form; its answers go
to a new spreadsheet there. The live form was read back the same night and
matches the script question for question, option for option, and opens
without a Google sign-in. The 28 November form was sent to nobody and can be
moved to the bin. Nothing in the app was built for it.

---

## What each question decides

A question earns its place by changing a decision. These are the decisions.

| Question | What it decides |
| --- | --- |
| 1 Age · 2 What describes her | Who the programme is really for. The brief says 38 to 50; she says 30 plus, post-partum included (`docs/PILOT-FEEDBACK.md`, Round 2, item 11). |
| 3 Biggest struggles | What the programme leads with: weight, fitness, strength, feeling good in her body, food, sleep, her life stage, or a condition. |
| 4 What gets in the way | What a day's plan has to survive: no time, not knowing where to start, not keeping it up, food, not liking exercise, a gym that feels intimidating, pain. |
| 5 What worked · 6 Why | What she is being compared with, and who has already paid for help. |
| 7 How she would most like to work on it | The size of her own offer. One answer is a health coach; the others are going it alone, a yoga teacher, a trainer, a nutritionist, an app at her own pace, and not now. |
| 8 What would make the difference | Which of her Project You promises to lead with (`docs/COACHING-METHOD.md`): someone invested in her, a plan built around her life, small steps, the whole picture, her life stage, no judgement. |
| 9 How to exercise | Which online format: a small group, one-to-one, or a recording. |
| 10 Anything else | What nobody thought to ask. |
| Name and contact | The list for the launch. |

### Three answers that would change plans

Worth writing down before the answers arrive, so they are read against
something.

- **Few choosing a health coach on question 7, with "an app at my pace" or
  "on my own" ahead.** Then most of these women are not asking for what she is
  building first, and the path in `CLAUDE.md` where people use the app without
  her stops being a later question.
- **"Weight management" far ahead of everything else on question 3.** Her
  measure of success is staying with it past three months, and the app leads
  with consistency, not the scale. Both would need a way to meet people where
  they start. (Until 11 December a question asked what would make six months
  "worth it", which asked this directly; she took it out.)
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
gets in the way. It takes about 2 minutes, and your answers will directly shape
what I build. No name needed: your answers are anonymous unless you choose to
leave your details at the end. Thank you!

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
   - Weight management
   - Feel unfit in daily life
   - Want to build strength
   - Want to feel good in my body
   - Not eating well
   - Poor sleep
   - Perimenopause or Menopause
   - Managing a health condition (Thyroid, PCOS/PCOD, Diabetes)
   - Other

4. What gets in the way of working on your health? (pick up to 3)
   - No time after work and family
   - Don't know where to start
   - I start but cannot stay consistent
   - I find it difficult to eat healthy
   - I don't like exercising
   - I find gym, fitness classes intimidating
   - A pain or health issue holds me back
   - Not a priority for me
   - Other

5. What has worked best for you in the past? (pick one)
   - Gym
   - Personal trainer
   - Yoga
   - Dance or Zumba
   - Swimming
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
   - With a yoga teacher
   - With a personal trainer
   - With a nutritionist
   - With a health coach focusing on holistic health
   - With an app at my pace
   - I'm not planning to focus on my health right now
   - Other

8. What would make the biggest difference for you this time? (pick up to 3)
   - Someone truly invested to keep me on track
   - Seeing results I can measure
   - A plan built around my life and goals
   - Easy with small baby steps
   - Holistic approach across food, exercise and lifestyle
   - Help me navigate perimenopause and menopause
   - Safe space with no judgement
   - Other

9. How would you prefer to exercise? (pick one)
   - Small group class, online
   - 1:1 with a trainer, online
   - On my own with a recording
   - Other

10. Anything else you'd like me to know? (optional)

Thank you for your thoughtful input. If you'd like to hear when the programme
launches, please leave your details below.
    Name
    Phone no / email id

After sending: Thank you. This really helps. Deepika
```

The questions and their options are hers. Three things around them are not in
her sheet and were supplied here: the form's title; the last sentence of the
opening, which says the answers are anonymous unless she leaves her details;
and the thank-you. The opening itself is her own message for the groups.

Three small things were made consistent and nothing else was changed: "pick
up to 3" is written the same way each time (her sheet has "upto"), question 6
says "(optional)" as question 10 does, and the line above the name says
"programme", as her opening does, where her sheet has "program".

---

## How it got here

Three versions in two days, and a fourth on 11 December.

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

**Her revision, 11 December.** Ten questions where there were eleven. Against
29 November:

- **Struggles (3)** now name what she wants as well as what is wrong: weight
  management, wanting to build strength, wanting to feel good in her body.
  Tiredness went, and "hormonal changes" became perimenopause or menopause.
- **What gets in the way (4)** is about the work of it more than the clock:
  difficulty eating healthily, not liking exercise, a gym or class that feels
  intimidating. Tiredness went here too, and "family or work comes first"
  became "not a priority for me" beside "no time after work and family".
- **What worked (5)** adds dance or Zumba, and swimming.
- **How she would most like to work on it (7)** names a yoga teacher rather
  than a class, a health coach "focusing on holistic health", an app "at my
  pace", and now has Other.
- **What would make the difference (8)** is reworded towards the relationship:
  someone truly invested, a plan around her life and goals, small baby steps,
  a safe space with no judgement.
- **Gone:** what would make six months "worth it". Its nearest signal is now
  "weight management" in question 3.
- **Exercise (9)** asks about a small group rather than a group.
- **The line above the name** thanks her and says what the details are for:
  hearing when the programme launches.

Answers given to the 29 November questions cannot be added to these: four
questions changed their options and one went.

---

## Making the form

**As a Google Form.** `docs/survey/make-google-form.gs` builds the whole thing,
with a spreadsheet for the answers, or brings an existing form up to date. The
steps are at the top of that file: sign in to the Google account that owns the
form, paste the form's own /edit address into `EXISTING_FORM` to update it (or
leave that empty to make a new one), open script.new, paste, Run. That account
is the practice's own Google account and no personal one (decided 28
November). If the browser is signed in to more than one Google account, a
private window signed in to that one alone is the safe way.

**Updating the form that exists** keeps its link, so a link already sent
still works and opens the new questions. The script refuses a form that has
answers, because the new questions under old answers would make one sheet of
two different surveys; it says so in the log and changes nothing. It replaces
every question and gives the form a fresh answers spreadsheet, since the old
sheet keeps a column for every old question. Move the old sheet to the bin
afterwards. If there are answers worth keeping, leave that form as it is,
stop it accepting answers, and make a new one.

**What is known about the script against Google.** This version made the
12 December form without an error, and that form, read back, matches it. An
earlier version ran once, on 28 November, from a desktop browser, and made its
form without an error; that is the report of the session that ran it, and nothing in this
repository's build can reach Google to check it again. That run also showed
that a second page for the name and number costs an extra click on an almost
empty page, which is why everything is on one page now. Updating in place
(`FormApp.openByUrl`, deleting the items, a new destination) has still not been
run against Google; the 12 December form was made new. `node docs/survey/check.mjs` runs both paths against a
stand-in, which catches a mistake in the questions or a mistyped call and
nothing more. If Google stops on a line, the line number is all that is
needed to fix it.

The log ends with four links. *For the website* is the form's full address
(`https://docs.google.com/forms/d/e/.../viewform`), which is what the website
needs; the short forms.gle link will not do there.

After making or updating the form, by hand:

1. Open the link on a phone and answer it twice, once leaving a name and once
   leaving nothing. Both should end on the same single *Submit*. Delete both
   answers afterwards, in the form's Responses tab **and** in the spreadsheet:
   deleting an answer in the form leaves its row in the sheet.
2. On questions 3, 4 and 8, open the three-dot menu and turn on *Shuffle
   option order*. On a long list the first few options are picked more often,
   and shuffling evens that out. "Other" stays last.
3. In Settings, check that email addresses are not collected and that "Limit
   to 1 response" is off. That setting makes everyone sign in to Google first.

**In anything else.** The text above is all it needs. Keep the questions and
options as written, or say what changed: the page that reads the answers
matches on them (*Where the answers go*, below).

---

## On the website

The website gives the survey its own page, `/survey`
(`website/src/survey.html`): the site's header and footer, a short opening,
and the form, so someone who opens the link from a group can go on to read
about the programme. On a phone or tablet the form is not framed: a *Start
the survey* button opens it full screen, and the back button returns to the
site. With a mouse the form sits inside the page. The page exists only once the form's full address
is set as `SURVEY_URL` (`website/README.md`); until then the site has no
`/survey` and the home page does not mention it.

- **The link to send** is then `https://projectyoubydeepika.com/survey`, once
  the domain's DNS records are in. Until then it is the site's Vercel address
  with `/survey` on the end.
- **The answers still go to the form's spreadsheet.** The website stores
  nothing: the form inside the page is Google's, served by Google.
- **That page is the website's one exception** to having no scripts and no
  third parties. It lets Google's form be shown inside it, and has one line of
  script that brings the form's thank-you into view after *Submit*. Inside the
  form, Google's own privacy policy applies, and the page says so.
- **Sending the link makes the website public**, whatever robots.txt says.
  Every line on it in Deepika's name has to be hers first
  (`website/README.md`, *What the page says*).

## Sending it

- **Her opening line** for the groups is the first four sentences of the form's
  own opening, as she wrote it, then the website's `/survey` link.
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

- It keeps the survey's ten questions and the name and contact. From the name and the contact it keeps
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
