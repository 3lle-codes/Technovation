# QA report, wave 2

## After the fixes (written by the person who fixed them, not by QA)

Fixed: 1 to 7, 8 (the help card is now first), 9 (better, not perfect on very low screens), 10 to 16. Bug 3: without saved data Imi now says so before the first question.
Open: 17 waits for the nine dialogues. 18 is a question for Alessandra. 12: My Plan now also counts all 27 tasks.
Home and the line “Every county” in Find help still say 2-1-1 without the exception. That is an older question.

Run again: all checks at 360, 768 and 1280 px (225 of 225 at each), `node --test` (84 of 84), axe (158 views, 0 problems), keyboard at 390 px. The numbers below are from before the fixes.

December 26, 2026. Branch `rebuild-town`, built at commit 67f2062. Chromium only, on Linux. The QA agent built none of it and fixed none of it.

**Result: works from start to end, but not ready. `npm test` fails: 3 of 225 checks fail at each width, each for a real bug. No blocker, 3 major, 15 minor.**

## Checks

| Check | Result | Numbers |
| --- | --- | --- |
| Unit and flow tests (`node --test tests/*.test.js`) | Pass | 84 of 84 |
| Browser checks at 360, 768 and 1280 px | **Fail** | 222 of 225 at each width. The 3 are bugs 1, 2 and 3 |
| Errors in the console | Pass | none in the checks (blocked map pictures are not counted). See bugs 13 and 14 for broken addresses and damaged data |
| axe at 390 and 1470 px (`node qa/axe.js`) | **Fail** | 158 views, 6 with a problem, all bug 4. axe could not decide about contrast in 27 views and about label text in 2 |
| Only the keyboard: Home, 12 questions, reveal, My Plan, town, room, task, stamp, room, town (`node qa/keyboard.js`) | **Fail** | 324 stops at each width. 323 show a ring, are in view and are not covered. 1 has no ring: bug 2 |
| Less motion (`node qa/motion.js`) | Pass | nothing moved at 390 or 1470. The person is at the new place at once. From the last answer to My Plan: 94 and 111 ms |
| Normal motion, when a page opens | Pass | only the door for today moves, in the town, without end. The brief asks for that |
| Longest walk that was timed, Welcome Hall to Clinic | Pass | under 6 seconds at 360, 768 and 1280. The unit test covers every other pair |
| Sideways scroll, cut text, buttons under 44 px, text under 16 px (`node qa/widths.js`) | Pass | 828 views, 0 problems: 6 widths in English, 360 and 390 in es, ko and zh, and the largest text at 360, 390 and 1470 |
| 5 links to other websites at most (`node qa/links.js`) | Pass with exceptions | town, room, List view, book, mission, plan: 0. Immigration 8, ICE 9, Find help 3 without the groups (57 with them). A task has 5 at most |
| Every sentence is in the language files | Pass | 1,198 sentences, 387 wait for a translator |
| Lines still in English | Accepted for now | 155 different lines in each of es, ko and zh. Town 18, Journey Book 23, mission 8, My Plan 11 |
| Colors and style of the drawings | Pass | no pure black. Warm colors only on people. No gradient and no drop shadow in the new files |
| First visit, recorded | Done | 5 videos, 81 to 83 seconds |

## Bugs

### Major

1. **El Dorado County: 14 of 27 tasks say to call 211, which works there only during disasters.**
   Steps: tell Imi “Placerville” and “no safe place tonight”. My Plan is right (“2-1-1 works in your county only during disasters”). Press Start on “Find housing help”.
   Expected: Findhelp, never 211. Actual: “Call 211 or search online for help near you.” and “Try the next county, call 211”. “Find help near you” says “Dial 2-1-1 from any phone”.
   Tasks: understand-area, find-services, first-steps, find-legal-help, find-housing-help, utilities-services, transportation, prepare-resume, employment-resources, cultural-communities, local-events, community-organizations, same-language-community, participate.
   Files: `js/tasks.js` line 9 (the link `local`) and the sentences in these tasks. `HELPLINES.has211(county)` exists and is not used here. This is older than wave 2, but every room leads to these tasks. Home and the general line in Find help also say 2-1-1 without the exception.
2. **The town has no visible focus ring.**
   Steps: open the town, press an arrow key. Also after Escape from a room.
   Expected: the ring of the brief. Actual: nothing. The town has the focus, `outline` is `none`, and the light blue line inside is under the picture of the town. This fails WCAG 2.4.7 (level AA).
   Files: `css/styles.css` line 42 removes the outline, `css/town.css` line 14 draws an inset shadow that `.world` covers.
3. **When the browser blocks saving, 12 answers are lost and there is never a plan.**
   Steps: block cookies and site data, answer Imi's questions, wait for My Plan.
   Expected: a plan, or a warning before the first question. Actual: “Just arrived? Let’s build your plan.” again, next to “You can still use every page.”
   Files: `js/answers.js` keeps the answers only in the page, and `js/pages/ask.js` lines 82 and 84 go to another page.

### Minor

4. **Gray text on a hovered step is too weak**: contrast 4.45, needed 4.5. Steps: a room, mouse on a step. File: `css/town.css`, `.quest:hover` with `--dim` on `--pale`.
5. **The next task forgets the town.** Steps: open a task from a room, finish it, press “Next: …” within a second (or press another task in the list at the side), finish that one. Expected: back to a room. Actual: it stays on the task, and “Back to town” is gone, because the link has no `?from=town`. File: `js/pages/journey.js`, `#next-task` and `row`.
6. **The page leaves by itself 1.3 seconds after “Mark this task done”.** In that time it shows four choices: Next, Not done yet, Back to My Plan, See the steps again. Nobody can read or press them. After that, undo means opening the task again. File: `js/pages/journey.js`, the `imminent:stamp` listener (600 + 700 ms).
7. **Escape while the helper speaks leaves the room.** It is a dialog, so most people expect that Escape closes only the words. File: `js/town.js`, the `keydown` listener.
8. **“If today is hard” is below the first screen on a phone.** With “no safe place tonight” at 390 by 844 px the card starts at 793 px, so only half of its first line is visible. On a real phone with browser bars it is not visible. The order is from the brief, so this needs a decision: put it above “Today”. File: `js/pages/plan.js`, `planView`.
9. **The buttons cover the name of the building on a low screen.** Steps: phone held sideways (844 by 390), or 320 by 500; stand at Home. “Today” covers a part or most of the name “Home”, and “Go to” touches “Rights Hall”. Files: `js/town.js` `paint`, the 110 px limit; `css/town.css` `.hud`.
10. **The mark on the door next to the person can hardly be seen.** It is a white line on a white wall (School, Clinic). The brief asks for light blue. The “Enter” button is clear. File: `css/town.css`, `.is-near .place-door`.
11. **On a phone, the reveal starts with a large empty white box** (358 by 212 px at 390). The steps fill it over 4 seconds, and at half time it is still half empty. File: `css/town.css`, `.reveal-list`, rows are hidden but keep their space.
12. **Two different totals.** With everything finished, My Plan and Imi say “26 of 26 done” and the Journey Book says “27 of 27 done”. On My Plan the buildings on the small map then turn pale, as if they were not part of the plan. Files: `js/pages/plan.js`, `js/rooms.js` `lines`.
13. **A broken address stops the page.** `journey.html#%` is an empty page. `town.html#%` opens the town but it does not react. `book.html#%`, `mission.html#%`, `plan.html#%` and `index.html#%` show the page with an error in the console. Files: `js/town.js` `hash`, `js/pages/journey.js` `hash`, `js/core.js` `start`: `decodeURIComponent` without `try`.
14. **Damaged tab data closes all rooms.** With `imminent.town` = `{"met":7}` in sessionStorage, every room fails with “met.includes is not a function” until the tab closes. Six other kinds of damaged data were fine. File: `js/rooms.js`, `enter`.
15. **“Next” is the only button on the last thing a helper says**, also when there is only one bubble. It closes the talk, so “Close” or “See the steps” would be true. File: `js/rooms.js`, `sheet`.
16. **The hint says “Arrow keys, or tap a building” on phones**, which have no arrow keys. The words are from the brief. File: `js/town.js`, `stage`.
17. **Most helpers do not speak in sentences**: “Finding a place, renting rights, utilities”. The nine dialogues are not written, as the contract says. File: `data/town.js`, `about`.
18. **Nothing in the town shows the way to today's building.** At the start only the Welcome Hall (390 px), or the lower half of the town (1470 px), is on the screen; the glowing door is outside it. The line “Today: Enroll your child in school” opens My Plan, not the School. “Go to” shows a 1, but it does not say that 1 is today. The brief says the line opens My Plan, so this is a question for the owner.

## Tried by hand, no problem found

- Phone: 60 quick taps in random places while walking. The person was never off the road or out of view. A second tap on the same building goes in at once, on purpose.
- Taps on trees and far corners, three times each at 390 and 1470. Turning the phone in the middle of a walk. 1920 and 2560 px wide screens.
- Keys with Go to, the menu or the search box open: nobody walks, and “wasd” can be typed. Escape closes only the box.
- Back and Forward between town, room and task. Reload in a room. Back during the stamp.
- No plan, every task finished, and progress from the first version: stamps for old finished tasks are in the Journey Book.
- No safe place: the calendar file, the friend link and the friend's page have no name, place, shelter, health or legal word. The calendar and link show school and job steps, and the link has the answer about a doctor as a number. That follows the contract.
- A name with HTML stays text on 5 pages and in the reveal. 30 letters without a space fit. 6 hostile plan links are refused.
- Offline after the first visit: 7 addresses open. “Delete my data” from Settings and from Profile, kept and not kept: storage, saved copy and worker are gone, and the next page does not bring them back.
- Finish and undo. Two quick tasks: both stamps count (but see bug 5).
- A mission from 23:58 to 00:03 counts for the day it began. If someone goes to another app at midnight in the middle of it, it starts again with the questions of the new day.

## How it looks

- Good: the town, the rooms and the Journey Book have one style, sharp pixels and clear names. The names stay dark on pale buildings.
- At 1470 px a room fills about 60% of the screen and the lower part is empty. The size of 480 px is from the brief.
- During a walk on a phone, names of buildings at the side are cut (“me Hall”, “Comm”).
- Numbers on buildings jump (1, 2, 3, 8), because each shows only its first step.
- In Spanish, Korean and Chinese names are mixed: “Escuela” next to “Welcome Hall”. They wait for translation.

## Changed in the tests

- Removed: the two checks of the street and the check of the first screen of My Journey. These parts no longer exist. The check of “first step” is covered by My Plan.
- Moved to `plan.html#all`: own tasks, very long words, progress from the first version.
- New: book, mission and town in all page and language checks; 12 checks for the town, rooms, List view, stamp, reveal, mission, keeping, calendar, friend link and offline; 3 checks that fail now (bugs 1 to 3). 225 checks, before 173.
- A check runs without the offline copy unless it has `worker: true`.
- `.world` is not counted as text outside the screen, because the town is larger than the screen on purpose.

## Not tested

- Safari, Firefox, a real phone, a real screen reader, voice control, 200% zoom.
- Opening the calendar file in Google, Apple or Outlook. Adding the site to a home screen.
- Real map pictures (blocked here), and whether links to other websites open.
- The Spanish, Korean and Chinese words. Speed on a slow phone or a slow connection. Printing.
