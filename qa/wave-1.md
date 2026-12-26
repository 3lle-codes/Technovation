# After the fixes

December 26, 2026, by the orchestrator, after the report below. The report itself is unchanged.

| Check | Result |
| --- | --- |
| `node --test tests/*.test.js` | 41 of 41 pass |
| Browser checks | 173 of 173 at 360, 768 and 1280 px |
| axe at 390 and 1470 px | 94 views, no problems. It could not decide about contrast in 19 views |
| Only the keyboard | 218 stops at each width, all in view and with a focus ring |
| Motion | nothing moves when a page opens. Less motion: nothing moves at all |

- Fixed: bugs 1 to 13, 17, 18 and 19. For bug 4, only “housing first” is kept on later visits, without the reason.
- Fixed from “Plans”: steps with a reason come before steps with none; no “Set up water, power and internet” for someone in a shelter; choosing banking or health care always adds that step.
- Fixed from “How it looks”: the page headers use the pixel buildings on pale blue. The street on My Journey stays until the town replaces it.
- Still open: 14 (the note about the translation), 15 (no quest exists for a partner or an older family member), 16 (old page names in some sentences), and the two legal steps that look alike.
- The checks after the fixes were run by the orchestrator, not by the QA agent.

# QA report, wave 1

December 26, 2026. Branch `rebuild-town`, commit 0261793. Chromium only, on Linux. The QA agent built none of it and fixed none of it.

**Result: not ready. `npm test` fails: 5 of 173 checks fail at each width, each for a real bug. No blocker, 5 major, 14 minor.** The 12 questions, My Plan, the menu, the search box, Find help and the redirects work from start to end.

## Checks

| Check | Result | Numbers |
| --- | --- | --- |
| Tests without a browser (`node --test tests/*.test.js`) | Pass | 38 of 38 |
| Browser checks at 360 px | **Fail** | 168 of 173 |
| Browser checks at 768 px | **Fail** | 168 of 173 |
| Browser checks at 1280 px | **Fail** | 168 of 173 |
| Errors in the console | Pass | none (blocked map pictures are not counted) |
| axe at 390 and 1470 px (`node qa/axe.js`) | **Fail** | 94 views, 1 problem, on My Plan (seen in 6 views). axe could not decide about contrast in 45 views and label text in 2 |
| Only the keyboard, Home to a finished task (`node qa/keyboard.js`) | **Fail** | 216 stops at each width. All have a focus ring. At 390 px 3 stops are covered, at 1470 px 1 |
| Less motion, Home to a finished task and the map (`node qa/motion.js`) | Pass | nothing moved, at 390 and 1470 |
| Normal motion, when a page opens | **Fail** | the drawing in the page header slides for 500 ms on 15 pages |
| No sideways scroll, no cut text (`node qa/widths.js`) | Pass | 490 views: 6 widths in English, 360 and 390 in es, ko and zh, and the largest text at 390 (en, es) |
| 5 links to other websites at most (`node qa/links.js`) | Pass with exceptions | Immigration 8 and ICE 9 (exceptions until `rights.html`). Find help has 57, of which 54 belong to groups. A task has 5 at most, 67 in all 27 |
| Every sentence is in the language files (`node translations/check.js`) | Pass | 1,168 sentences, 354 wait for a translator |
| Lines still in English (`node tests/english-lines.js`) | Accepted for now | 149 different lines in each of es, ko and zh. Menu 10, Home 20, questions 11 on the first screen, My Plan 11 with no answers, Find help 21, Settings 13, My Journey 40, 27 tasks 76 |
| Ten ZIP codes against real cities | **9 of 10** | 95616 Davis, 95630 Folsom, 95661 Roseville, 95667 Placerville, 95691 West Sacramento, 95746 Granite Bay, 95758 Elk Grove, 95901 Marysville and 95993 Yuba City are right (from general knowledge, 95746 and 95661 also searched for). 95604 is wrong: web search titles say Auburn |
| Five map windows, and then all 21 | **Fail** | each shows its description, kinds, Call, Directions and Website where we have them. At 1470 and 1280 px the zoom buttons cover the start of the name in at least 2 of 21. No cover at 768, 390 and 360 |
| Plans of 10 people (`node qa/people.js`) | **Fail** | the first step is right for all 10. See bugs 4 and 5 and “Plans” |
| First visit, recorded | Done | 5 videos, 77 to 80 seconds |

## Bugs

### Major

1. **An address, a phone number, an email or an A-number is accepted as a place.** Question 3: type `123 Main Street`, `me@example.com` or `A12345678` and press Next. It is saved as an outside place, Next again goes on, and “Keep on this device” would keep it. `my passport is lost` gives the title “Ana’s plan for settling in my passport is lost”. Find help refuses the same text. File: `js/pages/ask.js`, `placeReady()` does not use `PLACE.ready()`.
2. **A spelling mistake becomes a place outside our area.** Question 3: type `Rosevile`, press Escape or tap beside the box, press Next. The page says “We don’t have local listings for Rosevile yet”, and that is saved. Roseville is one of our cities. The same happens with `sac`. Same function as bug 1.
3. **The bar with Next hides the answer that has the keyboard.** Question 11 at 390 px: press Tab until “People who speak my language”. 0% of it is visible. Also question 4 at 360 px, and question 11 at 1280 and 1470 px. This fails WCAG 2.2, 2.4.11 (level AA). File: `css/plan.css`, `.ask-buttons` (sticky, with no scroll padding). Picture 26.
4. **The next day, the plan forgets that someone has no safe place.** “Tonight” answers are deleted when the tab closes, as agreed. Then “Find housing help” drops from step 1 to about step 14 and the Help today card is gone. A person with their own place gets “Find housing help” back. Steps: answer “no safe place tonight” and “looking for work”, without choosing “A safe place to live”, keep the plan, open it in a new tab. Files: `js/planner.js`, `docs/CONTRACT.md` part 3. This needs a decision, for example Imi asks again, or only the place in the order is kept.
5. **A new place or name in Profile does not reach the plan.** Profile: change Davis to Placerville, press Save. My Plan still shows Davis, with help lines of Yolo County, and Find help still uses Davis. File: `js/pages/profile.js` never calls `ANSWERS.set`.

### Minor

6. The School step says “About 20 minutes” in the plan and “30 to 60 minutes” on the page that Start opens. Files: `data/quests.js`, `js/tasks.js`.
7. The word above the title in the Today card has a contrast of 4.3, and 4.5 is needed. File: `css/plan.css`, `.today-where`.
8. At 1470 px, the zoom buttons cover the first letters in the window of Asian Resources. Steps: Find help, Open the map, press that marker. Files: `css/find-help.css`, `js/pages/find-help.js`. Picture 23.
9. The drawing in the page header slides in when 15 pages open. The brief says no motion on page loads. File: `css/styles.css` line 263, `.slim-art`.
10. Imi waves for 1.6 seconds at each question on a computer. The brief does not ask for it. File: `css/plan.css` line 114.
11. ZIP code 95604 shows “Carnelian Bay”, at Lake Tahoe. It is a post office box ZIP code of Auburn. 95620 (Dixon) shows “Near University of California-Davis”. File: `data/zip-places.js`.
12. A screen reader hears “1 suggestions”. File: `js/placebox.js`.
13. “Delete my data” says it erases tasks, notes, lessons, links and nickname. It also erases the answers to Imi, the language and the text size, and does not say so. Files: `js/pages/settings.js`, `js/pages/profile.js`.
14. In Spanish, Korean and Chinese a note says “A computer translated this page”, above text that is mostly English. File: `js/core.js`.
15. Question 4 says partners and older family need different steps, but “A partner” and “An older family member” change nothing in the plan. File: `js/planner.js`.
16. Old names are still in the text: “our Communities page”, “our Language Learning page”, “Build your journey”, “My Journey”. Files: `js/tasks.js` lines 157 and 227, `js/walk.js`, `js/pages/journey.js`, `js/pages/search.js`, `js/pages/profile.js`.
17. On a phone, Find help shows the form and then the note about the map. The first group starts about 930 px down, after the first screen. File: `js/pages/find-help.js`.
18. At 768 px, the Home picture is cut: the roofs of the two houses and the person on the path are missing. File: `css/plan.css`.
19. “On a shared or library computer, your plan is erased when you close the tab.” It is erased on every device until someone presses Keep, and the sentence sounds as if that is only on shared ones. File: `js/pages/plan.js`.

## Plans that look wrong to a real newcomer

These follow the contract, so they are questions for the owner, not only code. Bug 4 is the worst one.

- **An answer with a reason can stand behind steps with no reason.** A retired parent who speaks almost no English gets “Practice English” as the last step of all. A mother in a shelter with no bank account gets four legal steps before “Learn about bank accounts”. Steps with a reason could come first.
- **A mother with a baby in a shelter** gets “Understand renting” and “Set up water, power and internet” this week. She has no home to connect yet.
- **A retired parent** gets five “meet people” steps in the first eight.
- **A single man with a job who drives** chose “Banking and money”. He has an account, so that choice changes nothing, and nothing tells him. He also gets three legal steps with no reason in his first eight, and “Get around Sacramento” later.
- “Find a real immigration lawyer or representative” and “Find qualified immigration legal help” follow each other in most plans and look like the same step.
- Question 11 asks about “your first month”, also to someone who came more than 6 months ago. These are the words of the brief.

## How it looks

- Good: the questions and My Plan have space, one main button and a clear order. No page looked crowded at 1470 px.
- **Two styles.** Home, the questions and My Plan have pixel drawings on pale blue. Find help, Settings, the task pages and “Just let me look around” have the old bright blue band and the stick figure with black outlines and words in the drawing. The person passes from one to the other when pressing Start.
- Find help is the most crowded page: the title is close to the top edge of its band, with the text, a link, the form and a drawing under it.
- On a phone each question is there twice, in the bubble and as the title. The brief asks for both, but it uses the first 340 px of the screen.
- On My Plan the numbers on the small town jump (1, 2, 3, 8), because a building shows only its first step.

## Changed in the tests

- Out of date and written again: menu, Home, place box, the questions, plan, Communities (now Find help), language choice, old addresses. The check of the street now runs only on My Journey.
- Checks that only changed with the design: the menu may be narrower than 360 px on a phone narrower than 390.
- New checks for everything in the work order; there are 173 checks now, each at three widths. `ONLY=word` runs the checks with that word in the name. A check can now walk over more than one page.
- Not weakened: old progress, damaged data, nothing kept before the person agrees, private data, console errors, sideways scroll, button size.

## Not tested

- Safari, Firefox, a real phone, a real screen reader, voice control, 200% zoom.
- The real map pictures. This computer can't reach OpenStreetMap, so the map showed the county lines.
- If the links to other websites open, and if the facts on them are still right.
- The Spanish, Korean and Chinese words. Only the layout was checked.
- Printing on paper. A PDF was made and has all steps.
- Blocked or full storage with the new answers, and a slow connection.
- `town.html`, `english.html`, `rights.html`, `quest.html`, List view, stamps, the mission, the calendar file and the friend link: not built yet.
