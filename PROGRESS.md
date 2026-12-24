# Imminent: progress

A new session can continue from this file. Read it first, then Alessandra's brief (the main points are copied at the end).

## Where we are

**Phase 1 has a second round. After seeing A, B and C, Alessandra asked for a redesign based on real sites found online, with choices, and nothing that looks AI-made. D, E and F are the answer. She then said A, B and C are cramped and below website level: they are out, and D, E and F were rebuilt with much more space. STOPPED: waiting for her choice (see "Needs Alessandra"). Do not start Phase 2 before she picks.**
Branch: `finish-imminent`, on this computer only. Nothing is pushed, merged or deployed.

| Phase | State |
|---|---|
| 1. Designs | Two rounds done (A to F), waiting for a choice |
| 2. Design system and shared parts | Next |
| 3. My Journey and Home | Not started |
| 4. Other pages | Not started |
| 5. Communities, map, search | Not started |
| 6. Privacy, terms, other pages | Not started |
| 7. Languages | Not started |
| 8. Testing and launch kit, then STOP | Not started |

## Needs Alessandra

1. Which design: D, E or F? Parts can be mixed. (Recommended: D, with E's one step at a time inside a task.) A, B and C are out.
2. Keep "Profile", saved only on the person's device? (Recommended: yes.)
3. Replace the fake Community Circle forum with a page of real groups? (Recommended: yes.)
4. What name and email go on the contact, privacy and terms pages? (Recommended: a team name and a new email made for Imminent.)

## Second round: D, E and F

Looked at real sites online first, then took one idea from each. No artwork, text or code was copied.

| Design | Idea | Learned from |
|---|---|---|
| D. Your street | Six stages are six places on one street, drawn like the logo. The person from the logo stands where you are. | The Pudding (pudding.cool), New York Public Library (nypl.org) |
| E. Cut paper | Solid blue blocks that fit together. A task shows one step at a time. | Seattle Public Library (spl.org), "Not just another guide to Cologne" (kisd.de/?p=3720), Center for Urban Pedagogy (welcometocup.org) |
| F. Say it | You get around by finishing a sentence. Very large words, one ink. | Settle In (settleinus.org), SF.gov |

- Space rules, from Alessandra's "too cramped" feedback. Keep these in every later phase: one main thing per screen, about 100 words or fewer on the first screen of a computer (six real sites mostly showed 37 to 99; our old task pages had 134 to 154; now most have 17 to 53, and F Home about 100), body text 18 to 20 px, 80 to 168 px between sections, wide page edges. Extra details stay closed until opened.
- In D and E a task shows one step at a time. F shows the full checklist.
- All drawings are code (SVG) in `d/art.js` and `e/art.js`. No stock pictures, no picture generator.
- Fonts: D uses Figtree (already on the site), E uses Source Sans 3, F uses Source Serif 4.
- Checked in Chrome at 360, 768 and 1280 px: same tests as the first round, plus text contrast (4.5 to 1 or better). One contrast warning in D's stage names was a false alarm: the text sits on white, not on the blue.
- Known limits: D needs a new drawing for any new stage. D uses dark outlines, which Alessandra disliked on beige; here they are on blue and match the logo. F's sentences need a different word order in Korean and Chinese.

## Done in Phase 1

- Git check. No uncommitted work, only an untracked `.DS_Store` (a Mac system file).
- The folder was on `editorial-redesign`, 5 commits behind GitHub. Every older branch is already inside `main` on the 3lle-codes repo (`upstream/main`, commit aed9def). Alessandra's own GitHub copy of `main` is 4 commits behind that.
- `finish-imminent` starts from `upstream/main`, the newest code.
- Looked at all 10 pages at 390 and 1280 px wide.
- Built `design-options/` (open `design-options/index.html`).

### Files in design-options

- `index.html`: links and pictures to compare.
- `content.js`: real task and lesson text copied from `app.js`.
- `shared.js`, `shared.css`: header, menu, buttons, demo progress. Demo progress uses its own key, `imminent-design-demo`, in session storage.
- `a/` to `f/`: each has `home.html`, `journey.html`, `language.html`, `design.js`, `design.css`.
- `fonts/`: Source Sans 3 and Source Serif 4 with licenses, taken from our own git history. B, E and F use them.
- Delete the whole folder when the chosen design is live.

### Tested in Chrome

- Each design at 360, 768 and 1280 px: no sideways scrolling, no script errors, no requests to other sites.
- All 27 tasks open from their own link. Opening a task while another is open moves to the new one.
- Menu, step checkboxes, "Mark as done", wrong and right lesson answers, next lesson. The status menu in A and B (C has none yet).
- Not tested yet: Safari, Firefox, real phones, screen readers. `npm test` was not run because Playwright is not installed here. The real site's files have not changed.

## Decisions made

- Background: compared the warm cream with a cool white, side by side with the blue. Cool white won. The cream made the blue look dull.
- The demo shows made-up progress (8 of 27 done) so the designs can be judged in use. The comparison page says so and also links to a first-time view.
- Task text is unchanged for now. Shorten it to a 6th-grade level in Phase 3.
- Commits carry no AI credit lines, as Alessandra asked. `AI-USE.md` is the honest record.

## Found while looking (fix in later phases)

- There are 10 pages, not 11.
- Every page loads Korean and Chinese fonts from Google. Phase 2.
- Communities loads Leaflet from unpkg.com, and map pictures load before anyone asks for the map. Phase 5.
- Guest progress is lost when the tab closes, unless the person makes a "demo profile". Easy to miss. Phase 3 or 4.
- Home on a phone is very long: about 8,400 px. Phase 3.
- On Language Learning, the level and topic pickers fill the first screen and push the lesson down. Phase 4.
- Build your journey says Community Circle has "questions and conversations from other newcomers". Not true today. Phase 4.
- "Find local help" sends what people type to Google when they press Web search or Map search. Say so in Phase 6, or remove it.
- Outside links have not been checked yet. Phase 4.

## Rules from the brief

- Plain HTML, CSS and JavaScript. No framework, no build step.
- Commit at the end of each phase. No push, merge or deploy until Alessandra says so. She opens pull requests herself.
- Name is always "Imminent". Keep the logo. Header: Menu left, logo centered, account link right. Language picker goes inside the Menu.
- Blue is the main color. No orange, brown or terracotta. Light background.
- She dislikes pill shapes, dark outlines on beige, and decoration with no purpose. She likes underlined text links for smaller actions and setting task status from the circle.
- Never invent listings, events, numbers, quotes or partners. If an official page doesn't confirm it, leave it out and note it here.
- Never ask for immigration status, A-numbers, passport numbers, case details or exact addresses. Never give case advice.
- No analytics, ads or trackers. Saved progress must survive the update.
- After the Phase 1 answers, work through Phases 2 to 8 without asking. Stop after Phase 8.
- The full brief is the first message of the "Finish Imminent" project thread. Ask Alessandra for it if you can't see it.
