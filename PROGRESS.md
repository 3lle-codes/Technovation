# Imminent: progress

A new session can continue from this file. Read it first, then Alessandra's brief (the main points are at the end).

## Where we are

**Alessandra chose design D, "Your street", on December 24, 2026, and asked for it on every page and pushed to GitHub. That is done on the branch `finish-imminent`. Phases 6 and 7 are done too. Pull request 26, with phases 1 to 6, was merged on December 24, 2026, so that part is on the public website: https://3lle-codes.github.io/Technovation/. Pull request 27, with phases 7 and 8, was merged the same day. All 8 phases are done. The newest work is the layout pass below.**

| Phase | State |
|---|---|
| 1. Designs | Done. D chosen. The other designs are in git history (commit 4adb9ae) |
| 2. Design system and shared parts | Done |
| 3. My Journey and Home | Done |
| 4. Other pages | Done |
| 5. Communities, map, search | Done, except more groups (see "Left out") |
| 6. Privacy, terms, disclaimer, accessibility, about, credits, `LEGAL-REVIEW.md` | Done, except the name and email |
| 7. Languages (Spanish, Korean, Chinese page text) | Done. Every page is translated by computer and says so, except the sentences marked "needs translation". Native speakers still need to check `translations/*.csv` |
| 8. Testing and launch kit, then STOP | Testing is done. Alessandra asked to remove the launch kit on December 24, 2026, because she does not need it now. It is in git history (commit 95093f0) if she wants it back. Nothing was sent or posted |

## Layout, characters and Back (December 26, 2026)

Branch `layout-and-characters`, made from `06be36c`. **Not merged. Do not merge or deploy until Alessandra says so.**

- Imi is the only character with a face. The eight helpers, their names and pictures, and all line drawings are gone. The player is a round blue marker.
- Home is one column. The footer is one row with four language links. Every page except Home, My Plan and The Town has Back.
- Know your rights, All steps, Learn English, Find help, My Plan, Settings, Profile and the quest pages have the new layout: docs/CONTRACT.md part 14.
- New: `tests/back.test.js`, `qa/layout.js` (pictures of 28 kinds of page), `qa/repeats.js` (repeated sentences).
- New and changed sentences are marked "needs translation". Nothing was computer translated. Where only the name of a page changed, the old translation has the new name.

## Town rebuild (December 26, 2026)

Branch `rebuild-town`, made from the public version `81672e2` (after pull request 30). The brief is a document Alessandra keeps; it is not in this repository. **Waves 1 and 2 are done and public (pull requests 31 and 32, December 26, 2026 UTC). The changes of the Wave 2 review are public too (pull request 33). Wave 3, batch 1 is on the branch `rights-page-and-home-quests`, made from `d01f689`. Its first two rounds are public (pull request 34). The later changes, School facts, Imi the bird and the bar of the town, are on the same branch and not merged: do not merge or deploy until Alessandra says so.**

Read `docs/CONTRACT.md` first: it has the shared data, the addresses, and who owns which file. `docs/CHECK.md` lists facts to check and words that are still missing. `qa/wave-1.md` is the test report.

Done in Wave 1: Imi's 12 questions (`ask.html`), the planner, My Plan (`plan.html`), the new Home, the menu with six rows, search in the header, Settings, the place box with a city on every ZIP code, Find help near me (`find-help.html`), the town drawings (`assets/town/`), and the text of the School quest.
Done in Wave 2: the town you walk (`town.html`, `js/town.js`), its nine rooms and List view (`js/rooms.js`), the plan reveal in the town, the Journey Book (`book.html`), the daily English mission (`mission.html`), calendar reminders, the friend link, and the offline copy (`sw.js`). `journey.html` now shows one task only. The test report is `qa/wave-2.md`.
Done after the Wave 2 review: the room dialogue, Bea in Market Square, Today walks to the door, the town at 2x from 1200 px, the small map, the full-height questions page, the longer friend sentence, Call and Directions as main buttons, no `first-steps`, two sources for School, and no links to `immigration.html`. Details: `docs/CONTRACT.md`, part 12. Report: `qa/wave-2-review.md`.
Done in Wave 3, batch 1: `rights.html` (the old immigration and ICE pages redirect to it) and `quest.html` with the three Home quests and School. The utilities quest asks who sends the electric bill and has a SMUD version. Imi is now a small round blue bird (`assets/town/README.md`); the other helpers are people. Details: `docs/CONTRACT.md`, part 13. What was left out and what needs a decision: `docs/CHECK.md`, part 7.
Next: the words for the other 22 quests, and languages.

Where this is different from the older notes below: the street is no longer on Home, Build your journey is now `ask.html`, Communities is now `find-help.html`, and the language choice is in Settings, not in the menu.

Different from the brief, on purpose:
- **“If today is hard”** is above the Today card, because it was below the first screen on a phone.
- **List view** has its button in the town and in Settings. The header keeps its three parts.
- **Long walks** after a tap go faster than 240 px a second, so that no walk takes more than 5.5 seconds.
- **The friend link and the calendar file** leave out more than the brief asks: also where someone sleeps, what is urgent, and names of legal, health and housing steps.
- **In El Dorado and Sutter** six sentences in the tasks have a version without “call 211” (`js/pages/journey.js`).
- **Text keys** stay the English sentences, as before. No second system of keys.
- **2-1-1** works only during disasters in El Dorado and Sutter, so the site shows Findhelp there.
- **ZIP codes** show the city that covers them, not the nearest point. The nearest point gave wrong names, for example Vineyard for Elk Grove.
- **Three tasks had no building** in the brief (Understand your local area, Find help near you, Choose your first priorities). They are in the Welcome Hall.
- **Where someone sleeps and what is urgent** are never kept on the device. Only “housing first” stays.
- **The map** still opens only after a press, because OpenStreetMap can see the visitor's internet address.
- **Times** are the ranges we already had (“About 20 to 60 minutes”), because one number would be invented. School is 20 minutes, from the brief.
- **Town drawings** are all original. Kenney's site could not be reached.
- **The rule of 5 outside links** does not count the buttons of the groups in Find help.

## Content and journey (December 25, 2026)

Branch `content-and-journey`, made from the public version `617ce9d` (after pull request 29). One commit for each step. **Not merged and not on the public website. Do not merge or deploy until Alessandra says so.**

Baseline before any change: `npm test` passed all 333 check runs (111 checks, each at 360, 768 and 1280 px).

### What changed, step by step

1. Baseline of the tests.
2. Home: one headline, one paragraph, one filled button, the street. New page `help.html`, "Help lines by county".
3. `js/placebox.js`: one place box for the questions, Communities and Profile. It suggests cities, counties and ZIP codes. The county of each city comes from the Census data in `data/region-outline.js`.
4. Build your journey: five questions. English level is asked in plain words. Answers to "Do you need help today?" stay in memory only and are never saved, so they are gone after a reload.
5. The plan page, one reason for each step, and "Help for today".
6. Communities: the place box and the new text.
7. `js/walk.js`: walk the street by mouse, touch or keyboard. With reduced motion the figure moves at once.
8. My Journey: one next step, then all steps. In progress is now called "Started".
9. Eight task pages with the new text, sources and "Last checked December 25, 2026". The other 19 tasks are as they were.
10. New or changed sentences are marked "needs translation". Nothing new was computer translated.
11. Tests for all of this. The tests now also fail on any error in the browser console.
12. Screenshots at 1470, 1024, 768 and 390 px were sent to Alessandra. They are not in this repository.

Result: `npm test` passed all 366 check runs (122 checks, each at 360, 768 and 1280 px). The accessibility tool axe found no problems in 38 page views at 1280 and 390 px. Chrome only.

### Different from the document, on purpose

- **2-1-1 in El Dorado and Sutter.** The California Public Utilities Commission says 2-1-1 there works only during disasters. The site sends people there to Findhelp. The "Every county" line and the Home line still say 2-1-1, as in the document.
- **School.** Left out: "and it may not ask for papers whose only purpose is to show immigration status". The Attorney General page we opened does not say this.
- **"Find classes for adults"** no longer has the note "Only if you have children at home", and "School for my children" does not add it, because the task is for adults.
- **Home.** The street comes before "How Imminent works", so that it is on the first screen.
- **"Help lines by county"** also has a link in the menu, the footer and search.
- **Place box.** When a place is not in our list, the box on Communities and Profile says "Choose a place from the list." A ZIP code alone gives no county, so help by county does not show for it.

ZIP codes: all 159 ZIP codes in the Census 2020 ZIP-to-county file for the six counties are in `js/areas.js`. None is missing and none is extra.

### Still open

- 212 of 1,043 sentences need a Spanish, Korean and Chinese translation. Until then people see those sentences in English.
- Not tested: Safari, Firefox, a real phone, a screen reader.
- The rent rules that come from the Attorney General have an exception for some federally funded housing. The text is as in the document and does not mention it.

### Languages: "needs translation"

A sentence with an empty translation (`'Search': ''`) in `js/lang/` is shown in English. `node translations/check.js` writes "NEEDS TRANSLATION" next to it in the CSV files. To finish one, put the translation between the quotes.

## Layout pass (December 25, 2026)

Branch `layout-pass`, made from the public version after pull request 28. All 8 steps are done, one commit each. **Not merged and not on the public website. Do not merge or deploy until Alessandra says so.**

| Step | What changed |
|---|---|
| 1. Foundations | 56 to 96 px between sections. A slim page header (`U.header`). The Reader layout (`U.reader`): one column of about 680 px, and a rail at the right that stays in view from 1024 px. On smaller screens the rail comes after the column |
| 2. Task page | The step is the only large heading, with a bar. Time, what you need and why it matters are always in view. The rail lists the tasks of the stage. `journey.html` without a task is a new overview of all 27 tasks, with "Your own tasks" |
| 3. Home | The street and its labels fit the first screen. Short stage names are `short` in `js/tasks.js`. On phones the street is one row that slides |
| 4. Menu | Five groups. Build your journey is `journey.html#plan`. Pronunciation Studio is `language.html#speak` |
| 5. Communities | Community Circle is part of it. Its three lists are `DATA.meet` in `js/places.js`. Old practice-forum posts are on Profile |
| 6. Language Learning | A route of all 33 lessons from A1 to C2, with a place to continue. One lesson is `language.html#lesson` |
| 7. Immigration Support and ICE information | "Before you pay anyone" first, the disclaimer once, a Save button on each row |
| 8. Build your journey | One large question on each screen |

Good to know:
- `timeline.html`, `pronunciation.html` and `community-circle.html` only send people to the new place, so old links still work.
- The bar on a task has one part for each step. Most tasks have 3 steps, but some have 2 or 4.
- 7 of the 25 groups have an event calendar on their website. Only those have a Calendar link.
- The new Spanish, Korean and Chinese sentences are also translated by computer. A person has not checked them.
- Tested in Chrome only: `npm test` (333 check runs at 360, 768 and 1280 px) and axe (50 page views, no problems). Not tested: Safari, Firefox, real phones, screen readers, and the real map pictures (the test computer could not reach OpenStreetMap, so it showed the county lines).

## Needs Alessandra

1. The public name and email. On December 24 she said to leave them blank with a placeholder, because the site is not "officially" published yet. The merge of pull request 26 did put it on the public address, with the placeholder. Put them in `CONTACT` at the top of `js/pages/info.js`.
2. She has not answered these two, so the recommended choice is live on the branch. She can change it:
   - Profile stays, saved only on the person's device.
   - The practice forum is gone, because nobody else could see the posts. The real groups are on Communities.
3. Read the English on every page. Find native speakers for the other three languages.
4. The logo was drawn by a team member (she said so on December 24). Ask that person to agree in writing that Imminent may use it.
5. Ask a real attorney the questions in `LEGAL-REVIEW.md`. The pages lower the risk but can't guarantee that nobody will sue.
6. She has more notes about the design and content. She is saving them for later.

## How the site is built now

- `css/styles.css`: the only stylesheet. Colors, sizes and spaces are at the top.
- `js/tasks.js` (27 tasks and their links), `js/lessons.js` (33 lessons), `js/places.js` (25 groups, the three ways to meet people, and the links on Immigration and ICE), `js/areas.js` (cities, ZIP codes and counties with positions, from the US Census), `js/languages.js` (chooses the language, and the menu words), `js/lang/es.js`, `ko.js`, `zh.js` (all page text in that language). **To change text, edit these.**
- `js/art.js`: the drawings, as code.
- `js/core.js`: saved progress, header, menu, footer and shared parts.
- `js/pages/`: one file for each page. `language.js` makes the lesson route, one lesson, and Pronunciation Studio. `help.js` makes two pages (immigration, ICE). `timeline.js` is Build your journey, inside `journey.html`.
- `js/pages/info.js`: the six trust pages (privacy, terms, disclaimer, accessibility, about, credits), the contact details and the start date.
- `assets/leaflet/`: the map code, version 1.9.4, stored here with its license. `data/region-outline.js`: county lines, used if the map pictures don't load.
- `404.html`, `sitemap.xml`, `assets/share.png`: page not found, list of pages for search engines, picture for shared links.
- `tests/checks.js`: the checks. `tests/smoke.js`: runs them with `npm test`.

## Decisions made

- Progress is lost when the tab closes until the person presses "Keep it on this device". Reason: many people use library or shared computers. The button is on My Journey, Language Learning and Profile and needs no name.
- A task shows one step at a time. Finished steps are saved.
- Build your journey still uses the same questions and order rules.
- "Find local help" no longer sends typed words to Google. It links to our groups, 211 and Findhelp.
- The search and filter on Immigration Support is gone. The new search page covers the whole site and runs in the browser.
- The map loads only after a button, with a note that OpenStreetMap can see the person's IP address.
- "Listen" uses a voice stored on the device when there is one, so the phrase is not sent anywhere.
- The short disclaimer shows on Immigration Support, ICE information, the legal tasks and the legal list in Communities.
- No event dates are copied. Groups with a calendar have a link to it.
- Outside the six counties around Sacramento, people see 211 and Findhelp.
- Old posts from the practice forum still show on Profile, on the device that has them. They can be read and deleted.
- A new stage needs a new drawing in `js/art.js`.

## Local groups: how they were checked

Each of the 25 was read on its own website on December 24, 2026. `source` and `checked` in `js/places.js` say where and when. Check them again every few months.

Left out, because their own website did not confirm enough:
- Arab Community Center for Immigrant Services: its site says "temporarily closed".
- San Juan Adult School and Charles A. Jones: their class pages did not open.
- Elk Grove and Roseville adult schools: not confirmed.
- Korean and Filipino community groups: no working official website found.
- Roseville and Placer libraries: nothing for newcomers confirmed.
- Tết Festival 2027: no exact date on the group's website yet.
- Shops and restaurants: none confirmed.

## Tested on December 24, 2026

All in Chrome, on a Mac.
- `npm test`: all 291 check runs pass (97 checks, each at 360, 768 and 1280 px). They cover every page in four languages, all 27 tasks, saving, progress from the older version, damaged data, deleting, lessons, recording, the planner, groups, map and search. To finish sooner, run parts at the same time with `WIDTH=360` or `PART=1/2` before `npm test`. If Playwright can't find its browser, run `CHROME=/path/to/chrome npm test`.
- Every button, menu and choice was clicked (106), every link between pages was opened (77), and every form got good, empty and strange answers.
- Every page was used with only the keyboard. An automated accessibility check (axe) found no problems on any page.
- 320 px wide, 200% zoom, blocked storage, full storage, no microphone, no voices. On slow 3G with a slow phone, a page opens in about 5 seconds (about 180 KB).
- Outside links: some official sites refuse scripts. Those were opened in a browser earlier the same day.
- Not tested: Safari, Firefox, real phones and screen readers.
- Phase 8 fixed: finishing a task opened from Home jumped away before you could see "Next"; very long words made My Journey too wide; the translation note was not inside a landmark; browsers with no speech tool are handled more safely.

## For later phases

- The footer still says "educational prototype". Remove it only when it is no longer true (contact email live and the site published).
- When the site is published, change `DATE` in `js/pages/info.js` to that day.
- If the site ever loads or saves something new, change the Privacy page.
- Native speakers need to check the Spanish, Korean and Chinese text. Send them `translations/es.csv`, `ko.csv` or `zh.csv`. Put their fixes into `js/lang/`. When a whole language is checked, change the note at the top of the pages (`lang-note` in `js/core.js`) and the Accessibility page.
- The address of the public website is written in the share tags of each page, `sitemap.xml`, and `404.html`. If the address changes, change it there.
- A browser in Spanish, Korean or Chinese gets a link to that language on the first visit. The picker stays inside the Menu.

## Rules from the brief

- Plain HTML, CSS and JavaScript. No framework, no build step.
- Commit at the end of each phase. No merge or deploy until Alessandra says so. No pull request until she approves; then the title is the branch name and the description is empty.
- Name is always "Imminent". Keep the logo. Header: Menu left, logo centered, account link right. Language picker goes inside the Menu.
- Blue is the main color. No orange, brown or terracotta. Light background.
- She dislikes pill shapes, dark outlines on beige, and decoration with no purpose. She likes underlined text links for smaller actions and setting task status from the circle.
- Never invent listings, events, numbers, quotes or partners. If an official page doesn't confirm it, leave it out and note it here.
- Never ask for immigration status, A-numbers, passport numbers, case details or exact addresses. Never give case advice.
- Space, from her "too cramped" feedback: one main thing per screen, about 100 words or fewer on the first screen, body text 18 to 20 px. Changed on December 25, 2026: 56 to 96 px between sections, no empty left column, and useful content is in view, not closed. Only long notes are closed.
- No analytics, ads or trackers. Saved progress must survive the update.
- After the Phase 1 answers, work through Phases 2 to 8 without asking. Stop after Phase 8.
- The full brief is the first message of the "Finish Imminent" project thread. Ask Alessandra for it if you can't see it.

## Languages: how they work (Phase 7)
- We treated the English of December 24, 2026 as final, because the brief says to keep going without asking. Small English fixes are still easy.
- English stays in the page code: `t('Search')`. The translation is in `js/lang/es.js` as `'Search': 'Buscar'`. If you change an English sentence, change the left side in all three files too. Until then people see the English.
- After a text change, run `node translations/check.js`. It finds missing or old sentences and writes the three CSV files again. Reviewer notes typed into a CSV are lost when it runs, so copy them out first.
- Only the chosen language file is loaded. `?lang=es` at the end of an address opens a page in Spanish.
- English on purpose: phrases to practice and their answers, names of groups, addresses, signs in the drawings, and browser voice names.
- Privacy, Terms and Disclaimer say that the English page is the official one.
- Search works in all four languages, and English words also work in the other three.
