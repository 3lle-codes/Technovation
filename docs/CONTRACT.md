# The shared contract for the town rebuild

Every agent reads this first. Only the orchestrator changes it. If you need a change, write it in your report.
The brief is `CONTENT-REBUILD.md`. Alessandra wants it kept out of git, so each worktree has a local copy that git ignores. **Never commit it, quote its file name in the site, or remove it from the ignore list.**

## 1. Rules for everyone

1. Read `PROGRESS.md` and keep its rules. Plain HTML, CSS and JavaScript. No framework, no build step, no new dependency for the site.
2. Edit only the files you own (section 9). `CONTENT-REBUILD.md` gives the exact words and sizes: use them.
3. Never invent a fact, listing, number, quote or partner. A fact nobody confirmed goes in `docs/CHECK.md` with the word "Check", and not on a page. **If words are missing in the brief, first use words already on the site. If there are none, leave the part out and list it in your report.** Short control labels (Back, Close, "Step 2 of 5") are fine.
4. Never ask for immigration status, A-numbers, passport numbers or street addresses. Never give case advice.
5. No orange, brown or terracotta, including wood and doors. No gradients, drop shadows, pill shapes, emoji icons or black outlines. No text inside images.
6. Works at 360, 390, 768, 1280 and 1470 px with no sideways scroll. Buttons are at least 44 px high (48 in this rebuild, 56 for the main one). With reduced motion nothing moves.
7. Code style: the same as the files around it. Each page script is wrapped in `Imminent.run(() => { … })`. Escape anything a person typed with `U.esc`.
8. Commits: small, plain messages. No "Co-Authored-By", no session link, no "Generated with". Do not push. Do not open a pull request.
9. Finish with a report: what changed, which tests ran and the result, what you did not test, screenshot paths, words that were missing. The QA report decides whether the work is done, not you.

## 2. Text and languages

- **Text keys.** This repo has no build step and already has 1,043 sentences where the English sentence is the key: `t('Next')`, `rich('Call [211](tel:211).')`. We keep that. Do not make a second system with `area.screen.item` names. The CSV column "Where" says which screen a sentence is from.
- Every visible sentence goes through `t()` or `rich()` with a literal string in single quotes, so `translations/check.js` can find it. Put names in with `{name}`; never glue sentences together.
- **No computer translation of new sentences.** Alessandra's rule. New sentences get `''` in `js/lang/*.js` ("needs translation") and show in English. Only the Content agent edits `js/lang/*` and `translations/*`. Everyone else lists nothing: the tool finds the sentences.
- Phrases to say aloud in English stay in English, with `lang="en"`.

## 3. Answers (`js/answers.js`, orchestrator)

`ANSWERS.get()` gives a full object; a skipped answer is `null`. `ANSWERS.set({ bank: 'no' })` saves and fires `imminent:answers`. `ANSWERS.any()` is true when at least one of q2 to q12 is answered. `ANSWERS.done()` is true after the last question (`ANSWERS.finish()`), also when everything was skipped. `ANSWERS.clear()` starts again.

| Key | Question | Values |
| --- | --- | --- |
| `name` | opening screen | text, 30 letters at most, refused if `U.PRIVATE` matches |
| `lang` | q1 | `en` `es` `ko` `zh` `other` |
| `arrived` | q2 | `week` `month` `half` (1 to 6 months) `more` |
| `place` | q3 | `{ kind, name, label, county, zip?, lat, lon }`, or `{ kind: 'unknown' }` for “I’m not sure yet”, or `{ kind: 'outside', name }` |
| `household` | q4 | list of `me` `partner` `under5` `child` (6 to 18) `older` |
| `sleeping` | q5 | `own` `family` `shelter` `none` |
| `work` | q6 | `job` `looking` `no` |
| `english` | q7 | `none` `few` `daily` `strong` |
| `bank` | q8 | `yes` `no` `unsure` |
| `transport` | q9 | `drive` `transit` `rides` `walk` |
| `doctor` | q10 | `yes` `no` `unsure` |
| `priorities` | q11 | list, in the order chosen, at most 3: `home` `work` `english` `school` `health` `people` `rights` `money` |
| `urgent` | q12 | `today` `deadline` `letter` `nothing` |

**Where answers are saved.** Before “Keep it on this device”: `sessionStorage`, key `imminent.answers`, gone when the tab closes. After it: `localStorage`, same key. `sleeping` and `urgent` are about tonight and are sensitive on a shared phone, so they always stay in `sessionStorage`. What is kept is `homeFirst: true`: housing help stays the first step on later visits, without a reason. `ANSWERS` does this for you. Never write these keys yourself.
Later key, same rule: `imminent.mission`. There is no `imminent.stamps`: a stamp is a finished task in the old store, so the two can never disagree.
Task progress, notes, lessons and own tasks stay in the old store (`U.S`, `U.status`, `U.setStatus`). Old progress must keep loading.

## 4. Quests (`data/quests.js`)

`QUESTS.list` is all 26 tasks, ids unchanged:
`{ id, building, minutes: [from, to], cost, needs, tags, page, checked }`

- Title: `QUESTS.title(id)`, from `js/tasks.js`, already in the chosen language. One source for titles.
- `minutes`: `[20, 45]` means “About 20 to 45 minutes”; `[20, 20]` means “About 20 minutes”. They are the times already on the site; School is 20, from the brief.
- `cost`: `'Free.'` only where a source says so, otherwise `null` and no chip.
- `needs`: function of the answers, returns `false` only when an answer makes the quest irrelevant. **A skipped answer never hides a quest.**
- `tags`: which q11 priorities it belongs to.
- `page`: the text of the new quest page, or `null` while the words are not delivered.
- `QUESTS.url(id)`: where a quest opens. `quest.html?id=` when its words are in, otherwise the old task page. `QUESTS.fromTown(id)` is the same address for someone who came from a room, and `QUESTS.isOpen(id)` says if there is a new page. Always use these functions.

## 5. Buildings (`data/town.js`)

`TOWN.buildings`, nine: `{ id, name, tile: {x,y}, door: {x,y}, helper: { name, role, portrait }, quests: [ids] }`. Ids: `welcome` `home` `rights` `workshop` `school` `clinic` `market` `cafe` `center`.
World 1600 by 1000 px; a tile is 16 px of art drawn at 3x, so 48 px. A building is 7 by 5 tiles. `tile` is the top left tile. `door` is in px, at the middle of the bottom edge. `TOWN.roads` lists road rectangles in tiles.
`TOWN.of(questId)` gives the building.
The brief's table leaves out two tasks: `understand-area` and `find-services`. They are in the Welcome Hall, so that nothing is dropped. `first-steps` is gone since the Wave 2 review: Imi's questions do it. Its old link opens `ask.html`. A page has one or two official sources, in `page.sources`.
Helper names other than Imi are not decided: `name: ''`, show the role.

## 6. The planner (`js/planner.js`, Planner agent)

`PLANNER.plan(answers, finished = id => false)` returns `{ today, week: [], month: [], later: [], reasons: { id: { key, values } }, helpToday: bool }`. It is pure: no page, no storage, runs in Node with only `data/quests.js`.
`PLANNER.reason(r)` returns the sentence in the chosen language. `PLANNER.rows()` gives the order for the rest of the site: `[{ task, tier, score, reason, group }]`, the same shape as `order()` in `js/core.js`, which uses it when `ANSWERS.done()`.

Order: 1 urgent; 2 the priorities from q11, taking the first quest of each in the order chosen, then the second of each, and so on; 3 everything else: quests with a reason first, then the others, both in stage order.
- `sleeping` is `shelter` or `none`: `find-housing-help` is first and `helpToday` is true. `urgent` is `today`: `helpToday` is true.
- `urgent` is `letter` or `deadline`: `understand-documents` is first (after housing if both).
- `today` is the first unfinished quest. `week`: the next 3. `month`: the next 4. `later`: the rest.
- A quest gets a reason only if an answer put it there. No answer, no reason. Never “A good place to start.”

## 7. Help lines (`data/help-lines.js`, orchestrator)

`HELPLINES.today(county)` gives the sentences for the Help today card. `HELPLINES.counties` gives the rows by county. The words were checked on December 25, 2026.
**2-1-1 works only during disasters in El Dorado and Sutter**, and in no other of the six counties ([California Public Utilities Commission](https://www.cpuc.ca.gov/industries-and-topics/internet-and-phone/211-information-services)). Keep the rule for these two only. When the county is known to be one of those, show Findhelp there and never “call 211”. Everywhere else use the brief's exact sentence.

## 8. Addresses and events

| Name in `U.URLS` | Final address | In Wave 1 |
| --- | --- | --- |
| `home` | `index.html` | same |
| `ask` | `ask.html` | Planner builds it |
| `plan` | `plan.html` (`#all` is All steps) | Planner builds it |
| `town` | `town.html` | Wave 2 builds it |
| `book`, `mission` | `book.html`, `mission.html` | Wave 2 builds them |
| `learn` | `english.html` | `language.html` |
| `find` | `find-help.html` (`#lines` is help lines; `#legal`, `#jobs` and so on are filters) | Navigation builds it |
| `rights` | `rights.html` | `town.html#rights`. Since Wave 3, `rights.html`; `immigration.html` and `ice.html` only redirect to it, and nothing links to them |
| `settings` | `settings.html` | Navigation builds it |
| quests | `quest.html?id=` | `QUESTS.url(id)` |

Always use `U.URLS`, never a typed address. Events on `window`: `imminent:answers`, `imminent:stamp`, `imminent:place`, `imminent:kept`, `imminent:forgot`.

Script order on every page: `js/tasks.js lessons.js places.js languages.js`, `data/quests.js data/town.js data/help-lines.js`, `js/core.js`, `js/answers.js js/planner.js`, then the page's own files.
Styles: `css/styles.css`, then your own file if you have one.
Place box (`PLACE`): `html(id, options)`, `ready(id)`, `get(id)`, `reset(id)`, `find(text)`, `county(place)`, `label(place)` keep working as they do now. A place from the box also gets `county`.

## 9. Who owns what in Wave 1

| Agent | Branch | Files |
| --- | --- | --- |
| Planner | `rebuild-planner` | `js/planner.js`, `ask.html`, `js/pages/ask.js`, `plan.html`, `js/pages/plan.js`, `css/plan.css`, `index.html`, `js/pages/home.js`, `timeline.html`, `js/pages/timeline.js`, `journey.html`, `js/pages/journey.js`, `tests/planner.test.js` |
| Navigation and directory | `rebuild-menu-and-directory` | `js/placebox.js`, header, menu and footer in `js/core.js`, sections 2 to 4 of `css/styles.css`, `data/zip-places.js`, `find-help.html`, `js/pages/find-help.js`, `css/find-help.css`, `settings.html`, `js/pages/settings.js`, `communities.html`, `community-circle.html`, `help.html`, `js/pages/communities.js`, `js/pages/help.js`, `js/pages/search.js`, `tests/links.test.js`, `tests/places.test.js` |
| Art | `rebuild-town-art` | `assets/town/*` |
| Content and translation | `rebuild-quest-text` | `data/quests.js` (the `page` texts), `docs/CHECK.md`, `translations/*`, `js/lang/*`, `tests/content.test.js`, `tests/english-lines.js` |
| QA | after the merge | `tests/checks.js`, `tests/smoke.js`, `qa/*` |
| Orchestrator | `rebuild-town` | everything else |

`npm test` runs every `tests/*.test.js` with Node, then the browser checks. `tests/checks.js` still describes the old site: list in your report which checks your change makes out of date. QA updates them.

## 10. Art files (`assets/town/`)

PNG, transparent, drawn at 1x (16 px tiles) and shown at 3x with `image-rendering: pixelated`. No words in any image.

| File | Size at 1x | What |
| --- | --- | --- |
| `building-<id>.png` | 112 × 80 | the nine buildings, door at the bottom middle |
| `room-<id>.png` | 160 × 112 | the nine rooms, 10 by 7 tiles, with a desk |
| `imi.png` | 64 × 24 | Imi, a small round blue bird: 4 frames of 16 × 24, standing and waving |
| `imi-face.png` | 24 × 24 | Imi, for everything Imi says |
| `icon-plan.png`, `icon-town.png` | 24 × 24 | signs for “How it works” on Home |
| `avatar.png` | 64 × 64 | 16 × 16 frames; rows down, left, right, up; 4 walking frames |
| `ground.png`, `grass.png` | see the README there | the whole ground in one picture, and grass that repeats |
| `lamp.png`, `lamp-banner.png` | see the README there | lights that a building gets with stamps |
| `stamp.png` | 32 × 32 | the stamp for a finished quest |
| `home-scene.png` | 227 × 116 | the wide picture on Home: a house, the Welcome Hall with Imi, a school, the avatar on the path |

## 11. Wave 2: the town and the return loop

Already done by the orchestrator: `journey.html` shows one task only (its old first screen goes to `plan.html#all`, `?look=1` goes to `town.html`), `js/walk.js` is gone, `U.URLS.town`, `.book`, `.mission`, `U.listView()`, the event `imminent:stamp`, and the keys below are erased by “Delete my data”.

### Shared parts
- `U.listView()` reads and `U.listView(true)` sets List view. Kept on the device like the text size.
- `imminent:stamp` with `detail.id` fires once when a task becomes Done, before the page is drawn again. Undo takes the stamp away.
- `TOWN.buildings[].about` is what happens inside, in the words of the brief ('' for the Welcome Hall). `TOWN.buildings[].links` are other pages of that building, as names in `U.URLS`.
- `STAMPS` (`js/stamps.js`, Return loop): `STAMPS.count(buildingId)`, with no id the total; `STAMPS.total(buildingId)`; `STAMPS.play(id)` plays the stamp (600 ms, nothing moves with reduced motion) and returns a promise.
- `MISSION` (`js/mission.js`, Return loop): `MISSION.doneToday()`, `MISSION.day()` (0 before the first mission), `MISSION.card()` returns the HTML of a small card that opens `mission.html`.
- The other agent's file may be missing while you work: use `window.STAMPS?.count(id) ?? 0`. Both files load after `js/planner.js`.

### Addresses in the town
| Address | What |
| --- | --- |
| `town.html` | The avatar stands at the door it left last, else at the Welcome Hall |
| `town.html#home` (a building id) | The room. Back and Escape return to that door |
| `town.html?walk=home` | The town, and the avatar walks to that door |
| `town.html?look=1` | Every building lit, and the banner “Build your plan any time: talk to Imi in the Welcome Hall.” Only when there is no plan |
| `town.html?reveal=1` | The plan reveal after Imi's questions, steps 2 and 3 of the brief, about 5 seconds, one tap skips it. Then `location.replace` to `plan.html`. With reduced motion, in List view, or with no plan it goes there at once |
| `journey.html?from=town#task-<id>` | A task opened in a room. After the stamp it returns to `town.html#<building>` |

### Decisions
- **Six seconds.** With keys the speed is always 240 px a second. After a tap or “Go to” a longer walk goes faster, so no walk takes more than 5.5 seconds.
- **“Go to”** is a visible button in the town that lists the nine buildings.
- **List view toggle** is in the town and its rooms (top right) and in Settings. Our header keeps its three parts: Menu, logo, Profile.
- **Words in rooms.** See part 12.
- **No plan yet:** all buildings are lit and there are no numbers.
- **Mission level** comes from question 7: `none` and `few` A1, `daily` A2, `strong` B2, as in `js/pages/ask.js`; with no answer, `U.S.lv`.
- **Forgiving streak.** “Day 4 in town” counts days with a mission. Two missed days in any seven are free. After more, the count starts at 1 at the next mission. Never say that a streak was lost.
- **Calendar.** At most one reminder a day. Tasks from the Rights Hall, the Clinic and Home get a neutral title, because other people may see the calendar.
- **Plan link.** The answers are after `#`, so no server gets them. It never has the name, the place, `sleeping`, `urgent` or `madeAt`. A person who already has a plan is asked before it is replaced.
- **Offline.** `sw.js` asks the network first and uses the saved copy only without a connection, so nobody sees an old fact while online. “Delete my data” also removes it.

### Who owns what in Wave 2
| Agent | Branch | Files |
| --- | --- | --- |
| Town | `rebuild-town-walk` | `town.html`, `js/town.js`, `js/rooms.js`, `css/town.css`, `data/town.js`, `assets/town/*`, `js/pages/settings.js` and `css/settings.css`, `tests/town.test.js` |
| Return loop | `rebuild-return-loop` | `js/stamps.js`, `js/mission.js`, `js/reminders.js`, `js/planlink.js`, `book.html`, `js/pages/book.js`, `mission.html`, `js/pages/mission.js`, `css/return.css`, `manifest.json`, `sw.js`, `assets/icons/*`, `js/pages/plan.js` and `plan.html`, `js/pages/journey.js` and `journey.html`, `js/pages/language.js` and `language.html`, `js/pages/info.js` (privacy text about what is saved), `js/pages/search.js`, the lines in `js/core.js` that start and remove `sw.js`, the manifest line in every page, `tests/return.test.js` |
| QA | after the merge | `tests/checks.js`, `tests/smoke.js`, `qa/*` |
| Orchestrator | `rebuild-town` | everything else, also `js/lang/*` and `translations/*` |

## 12. After the Wave 2 review

- **What a helper says** is in `data/town.js`: `talk.plan`, `talk.other`, `talk.after`, and `talk.urgent` for Home and the Rights Hall. `{name}` is “friend” when the name was skipped. `{place}` is only a place in the six counties; without one, `planNoPlace` or `otherNoPlace` is used. No line may state a law, a deadline or a number that can become wrong.
- **Which one:** right after a finished step, `after` (`town.html?done=<task>#<building>` says which step, and the address is cleaned at once). Then `urgent`: at Home when the person needs help today, and at the Rights Hall also for a letter or a deadline. Then `plan` if a step of the building has a number, else `other`. With every step done, Imi says `all`. Without a plan Imi says her first three sentences.
- **Once a day.** `imminent.town` has `{ at, day, met }`. A helper starts to talk once per local day. It is in `sessionStorage`, and in `localStorage` only after “Keep it on this device”.
- **Market Square** has Ravi (banking) and Bea (transportation). Bea speaks when only transportation is in the plan, or was just finished.
- **Listen** reads the words shown. A voice that is not on the device never gets the name or the city: it says “friend”.
- **In El Dorado and Sutter** the urgent sentence at Home is the Findhelp line of `HELPLINES.today()`, not “call 211”.
- **Today** in the town walks to the door. **My Plan** is the smaller button beside it. In List view Today opens the step.
- **2x.** From 1200 px the town is drawn at 2 times the pictures instead of 3 (`zoom` in `js/town.js`). All numbers in `TOWN` and `WALK` stay the same.
- **The small map** is 160 px wide. It repeats the buildings and “Go to”, so the keyboard and screen readers skip it.
- **Small phones with large letters.** When the buttons at the top take more than a quarter of the town, only Today stays there (`is-tight`). List view, My Plan and Go to move to the bottom, in the place of the small map (Go to does the same). A name that would still be under a button, because its building is almost out of view, is hidden.

## 13. Wave 3, batch 1: Know your rights and the Home quests

- **`rights.html`** (`js/pages/rights.js`, `css/quest.css`) has five parts: `#door`, `#letter`, `#helper`, `#scams`, `#daily`. One is open at a time, `#door` first, so each screen keeps the limit of 5 outside links and every address in the text can be a link.
- **`quest.html?id=`** (`js/pages/quest.js`) shows the words of `page` in `data/quests.js`. `&from=town` goes back to the room after the stamp. An old `journey.html#task-...` link to one of these quests opens the new page.
- **Different words in El Dorado and Sutter:** `today`, `stuck` and each step can be `{ text, no211 }`. An empty `no211` leaves the line out.
- **“Not now”** opens My Plan and changes nothing. A quest page has one Back, at the top. At the end, **“See other School tasks”** opens the building, only when it has other tasks and the person did not come from it. Never “Back to” and the name of a building. The first tick under Bring makes the quest Started. Ticks are in `S.steps['bring-<id>']`.
- **“Quest 2 of 8 in your plan”** counts the numbered steps: today, this week and this month. Without a plan, or for a later step, only the name of the building is there.
- **School** has the same page as the Home quests since December 26, 2026. `wrong.before`, `wrong.say` (with its own Listen button) and `wrong.after211` are shown, and `cost` stands after the time. `___` is a pause for Listen.
- **“Who sends you your electric bill?”** is `page.company` in the utilities quest. `instead` has the parts that SMUD replaces: `today`, `know`, `steps`, `say`, `sources`. Without an answer, and after “I’m not sure”, the usual text stays. The answer is in `S.steps['company-<id>']`, a list of yes and no like the ticks.
- **School** has four sources, because Alessandra asked for them. With the School Directory that makes 5 outside links, the most a page may have.
- In `js/tasks.js` these four have only a title, a time and related tasks.
- **The buttons of the town** are in a white bar over the town from 761 px, so they never cover a building or a name. With empty grass beside the town, the hint stands at the bottom left and the small map at the bottom right (`beside` in `js/town.js`). On phones nothing moved.

## 14. Layout, characters and Back (December 26, 2026)

This part wins where an older part says something else.

- **Characters.** Imi is the only one with a face, and speaks in every room. The other helpers, their names and `voices` are gone. The player is a round blue marker without a face. No line drawings: `js/art.js` is gone.
- **A page** is: Back, h1, at most one sentence, one main action, then the content. `U.header(title, line, options)` writes the top. `U.column(html)` holds text, at most 680 px wide. Two blocks of text never stand side by side.
- **Back.** `U.back(url, name)` goes back in the browser's history if the person came from a page of this site. If not, it opens the parent. The parents are in `PARENT` in `js/core.js`: put a new page there. Only Home, My Plan and The Town have no Back. `tests/back.test.js` opens every page and tries it.
- **All steps** (`journey.html`) has a tile for each of the six stages, a screen for each stage, and a screen for each task. My Plan shows Today, then the rest in closed parts.
- **Learn English** (`language.html`) shows the next lesson, topics and levels. `#a1` to `#c2` open the lessons of a level.
- **“Your progress is saved” or “will be lost”** is only on My Plan, Settings and Profile, once on each.
- **Children** are “under 6” and “6 to 18” in the questions and reasons, like on the school page. Source: [California Department of Education, Education Code 48200](https://www.cde.ca.gov/sp/eo/ce/cetransfers.asp), which says that pupils between 6 and 18 must go to school. The stored words `under5` and `child` stayed, so old answers still work.
- **Repeated sentences:** `node qa/repeats.js` lists every sentence that is on two or more pages, or twice on one.
- **2-1-1** is written with lines between the numbers in every sentence. Web addresses and `tel:211` stay as they are.
