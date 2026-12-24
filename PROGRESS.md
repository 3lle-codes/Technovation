# Imminent: progress

A new session can continue from this file. Read it first, then Alessandra's brief (the main points are copied at the end).

## Where we are

**Phase 1 is finished. STOPPED: waiting for Alessandra's answers (see "Needs Alessandra").**
Branch: `finish-imminent`, on this computer only. Nothing is pushed, merged or deployed.

| Phase | State |
|---|---|
| 1. Three designs | Done, waiting for a choice |
| 2. Design system and shared parts | Next |
| 3. My Journey and Home | Not started |
| 4. Other pages | Not started |
| 5. Communities, map, search | Not started |
| 6. Privacy, terms, other pages | Not started |
| 7. Languages | Not started |
| 8. Testing and launch kit, then STOP | Not started |

## Needs Alessandra

1. Which design: A, B or C? Parts can be mixed. (Recommended: A, with C's one-step-at-a-time lesson.)
2. Keep "Profile", saved only on the person's device? (Recommended: yes.)
3. Replace the fake Community Circle forum with a page of real groups? (Recommended: yes.)
4. What name and email go on the contact, privacy and terms pages? (Recommended: a team name and a new email made for Imminent.)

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
- `a/`, `b/`, `c/`: each has `home.html`, `journey.html`, `language.html`, `design.js`, `design.css`.
- `fonts/`: Source Sans 3 and Source Serif 4 with licenses, taken from our own git history. Only B uses them.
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
