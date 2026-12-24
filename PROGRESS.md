# Imminent: progress

A new session can continue from this file. Read it first, then Alessandra's brief (the main points are at the end).

## Where we are

**Alessandra chose design D, "Your street", on December 24, 2026, and asked for it on every page and pushed to GitHub. That is done on the branch `finish-imminent`. It is not merged, so the public website has not changed. Phases 6 and 7 are done too. Alessandra approved opening the pull request (into `main` of 3lle-codes/Technovation), but not merging it. Next: Phase 8.**

| Phase | State |
|---|---|
| 1. Designs | Done. D chosen. The other designs are in git history (commit 4adb9ae) |
| 2. Design system and shared parts | Done |
| 3. My Journey and Home | Done |
| 4. Other pages | Done |
| 5. Communities, map, search | Done, except more groups (see "Left out") |
| 6. Privacy, terms, disclaimer, accessibility, about, credits, `LEGAL-REVIEW.md` | Done, except the name and email |
| 7. Languages (Spanish, Korean, Chinese page text) | Done. Every page is translated by computer and says so. Native speakers still need to check `translations/*.csv` |
| 8. Testing and launch kit, then STOP | Not started |

## Needs Alessandra

1. Before publishing: the public name and email. On December 24 she said to leave them blank with a placeholder, because the site is not officially published yet. Put them in `CONTACT` at the top of `js/pages/info.js`.
2. She has not answered these two, so the recommended choice is live on the branch. She can change it:
   - Profile stays, saved only on the person's device.
   - Community Circle is now a page of real groups. The practice forum is gone, because nobody else could see the posts.
3. Read the English on every page. Translating starts after that.
4. The logo was drawn by a team member (she said so on December 24). Ask that person to agree in writing that Imminent may use it.
5. Ask a real attorney the questions in `LEGAL-REVIEW.md`. The pages lower the risk but can't guarantee that nobody will sue.
6. Say if a pull request can be opened.

## How the site is built now

- `css/styles.css`: the only stylesheet. Colors, sizes and spaces are at the top.
- `js/tasks.js` (27 tasks and their links), `js/lessons.js` (33 lessons), `js/places.js` (25 groups, and the links on Immigration and ICE), `js/areas.js` (cities, ZIP codes and counties with positions, from the US Census), `js/languages.js` (chooses the language, and the menu words), `js/lang/es.js`, `ko.js`, `zh.js` (all page text in that language). **To change text, edit these.**
- `js/art.js`: the drawings, as code.
- `js/core.js`: saved progress, header, menu, footer and shared parts.
- `js/pages/`: one file for each page. `language.js` makes two pages (lessons, pronunciation) and `help.js` makes two (immigration, ICE).
- `js/pages/info.js`: the six trust pages (privacy, terms, disclaimer, accessibility, about, credits), the contact details and the start date.
- `assets/leaflet/`: the map code, version 1.9.4, stored here with its license. `data/region-outline.js`: county lines, used if the map pictures don't load.
- `tests/checks.js`: the checks. `tests/smoke.js`: runs them with `npm test`.

## Decisions made

- Progress is lost when the tab closes until the person presses "Keep it on this device". Reason: many people use library or shared computers. The button is on My Journey and Profile and needs no name.
- A task shows one step at a time. Finished steps are saved.
- Build your journey still uses the same questions and order rules.
- "Find local help" no longer sends typed words to Google. It links to our groups, 211 and Findhelp.
- The search and filter on Immigration Support is gone. The new search page covers the whole site and runs in the browser.
- The map loads only after a button, with a note that OpenStreetMap can see the person's IP address.
- "Listen" uses a voice stored on the device when there is one, so the phrase is not sent anywhere.
- The short disclaimer shows on Immigration Support, ICE information, the legal tasks and the legal list in Communities.
- No event dates are copied. The page links to each group's own calendar.
- Outside the six counties around Sacramento, people see 211 and Findhelp.
- Old posts from the practice forum still show at the bottom of Community Circle on the device that has them. They can be read and deleted.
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

- In Chrome at 360, 768 and 1280 px: every page, all 27 task links, steps, notes, own tasks, saving, progress saved by the older version, damaged saved data, deleting data, lessons, recording, the planner, group search, map, site search and the menu language. All passed.
- Also: text contrast, blocked storage, no sideways scrolling at 640 px (like 200% zoom), and every outside link. Some official sites block scripts, so those were opened in a browser.
- "Getting Started" on the street gives a contrast warning. It is a false alarm: the words sit on white.
- Not tested: Safari, Firefox, real phones, screen readers. `npm test` itself has not run, because Playwright is not installed here. The same checks ran through another Chrome tool.

## For later phases

- The footer still says "educational prototype". Remove it only when it is no longer true (contact email live and the site published).
- When the site is published, change `DATE` in `js/pages/info.js` to that day.
- If the site ever loads or saves something new, change the Privacy page.
- Native speakers need to check the Spanish, Korean and Chinese text. Send them `translations/es.csv`, `ko.csv` or `zh.csv`. Put their fixes into `js/lang/`. When a whole language is checked, change the note at the top of the pages (`lang-note` in `js/core.js`) and the Accessibility page.
- Phase 8: share picture, `sitemap.xml`, 404 page.

## Rules from the brief

- Plain HTML, CSS and JavaScript. No framework, no build step.
- Commit at the end of each phase. No merge or deploy until Alessandra says so. No pull request until she approves; then the title is the branch name and the description is empty.
- Name is always "Imminent". Keep the logo. Header: Menu left, logo centered, account link right. Language picker goes inside the Menu.
- Blue is the main color. No orange, brown or terracotta. Light background.
- She dislikes pill shapes, dark outlines on beige, and decoration with no purpose. She likes underlined text links for smaller actions and setting task status from the circle.
- Never invent listings, events, numbers, quotes or partners. If an official page doesn't confirm it, leave it out and note it here.
- Never ask for immigration status, A-numbers, passport numbers, case details or exact addresses. Never give case advice.
- Space, from her "too cramped" feedback: one main thing per screen, about 100 words or fewer on the first screen, body text 18 to 20 px, 80 to 168 px between sections, wide edges, details closed until opened.
- No analytics, ads or trackers. Saved progress must survive the update.
- After the Phase 1 answers, work through Phases 2 to 8 without asking. Stop after Phase 8.
- The full brief is the first message of the "Finish Imminent" project thread. Ask Alessandra for it if you can't see it.

## Languages: how they work (Phase 7)
- We treated the English of December 24, 2026 as final, because the brief says to keep going without asking. Small English fixes are still easy.
- English stays in the page code: `t('Search')`. The translation is in `js/lang/es.js` as `'Search': 'Buscar'`. If you change an English sentence, change the left side in all three files too. Until then people see the English.
- After a text change, run `node translations/check.js`. It finds missing or old sentences and writes the three CSV files again. Reviewer notes typed into a CSV are lost when it runs, so copy them out first.
- Only the chosen language file is loaded. `?lang=es` at the end of an address opens a page in Spanish, which is useful for flyers.
- English on purpose: phrases to practice and their answers, names of groups, addresses, signs in the drawings, and browser voice names.
- Privacy, Terms and Disclaimer say that the English page is the official one.
- Search works in all four languages, and English words also work in the other three.
