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
| `household` | q4 | list of `me` `partner` `under5` `child` (5 to 17) `older` |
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

`QUESTS.list` is all 27 tasks, ids unchanged:
`{ id, building, minutes: [from, to], cost, needs, tags, page, checked }`

- Title: `QUESTS.title(id)`, from `js/tasks.js`, already in the chosen language. One source for titles.
- `minutes`: `[20, 45]` means “About 20 to 45 minutes”; `[20, 20]` means “About 20 minutes”. They are the times already on the site; School is 20, from the brief.
- `cost`: `'Free.'` only where a source says so, otherwise `null` and no chip.
- `needs`: function of the answers, returns `false` only when an answer makes the quest irrelevant. **A skipped answer never hides a quest.**
- `tags`: which q11 priorities it belongs to.
- `page`: the text of the new quest page, or `null` while the words are not delivered.
- `QUESTS.url(id)`: where a quest opens. In Wave 1 that is the present task page. Always use this function.

## 5. Buildings (`data/town.js`)

`TOWN.buildings`, nine: `{ id, name, tile: {x,y}, door: {x,y}, helper: { name, role, portrait }, quests: [ids] }`. Ids: `welcome` `home` `rights` `workshop` `school` `clinic` `market` `cafe` `center`.
World 1600 by 1000 px; a tile is 16 px of art drawn at 3x, so 48 px. A building is 7 by 5 tiles. `tile` is the top left tile. `door` is in px, at the middle of the bottom edge. `TOWN.roads` lists road rectangles in tiles.
`TOWN.of(questId)` gives the building.
The brief's table leaves out three tasks: `understand-area`, `find-services`, `first-steps`. They are in the Welcome Hall, so that nothing is dropped. `first-steps` (“Choose your first priorities”) is what Imi's questions do, so a plan never contains it; the All steps tab does.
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
**2-1-1 works only during disasters in El Dorado and Sutter** (California Public Utilities Commission). When the county is known to be one of those, show Findhelp there and never “call 211”. Everywhere else use the brief's exact sentence.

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
| `rights` | `rights.html` | `immigration.html`; the words are not delivered yet |
| `settings` | `settings.html` | Navigation builds it |
| quests | `quest.html?id=` | `QUESTS.url(id)` |

Always use `U.URLS`, never a typed address. Events on `window`: `imminent:answers`, `imminent:stamp`, `imminent:place`, `imminent:kept`, `imminent:forgot`.

Script order on every page: `js/tasks.js lessons.js places.js languages.js art.js`, `data/quests.js data/town.js data/help-lines.js`, `js/core.js`, `js/answers.js js/planner.js`, then the page's own files.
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
| `imi.png` | 64 × 24 | Imi: 4 frames of 16 × 24, standing and waving |
| `helper-<id>.png` | 16 × 24 | the other eight helpers |
| `portrait-<id>.png` | 24 × 24 | faces for the dialogue; Imi is `portrait-welcome.png` |
| `avatar.png` | 64 × 64 | 16 × 16 frames; rows down, left, right, up; 4 walking frames |
| `ground.png`, `grass.png` | see the README there | the whole ground in one picture, and grass that repeats |
| `lamp.png`, `lamp-banner.png` | see the README there | lights that a building gets with stamps |
| `stamp.png` | 32 × 32 | the stamp for a finished quest |
| `home-scene.png` | 187 × 154 | Home picture, shown at 560 × 460: the Welcome Hall front, Imi waving at the door, the avatar on the path, two buildings behind, seen from above at an angle |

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
- **Words in rooms.** The nine dialogues are not written. The helper says only words we have: `about`, “Today: {quest title}”, the banner sentence, and Imi's lines from the brief. Show the role of the helper, never an invented name. List what is missing in your report.
- **No plan yet:** all buildings are lit and there are no numbers.
- **Mission level** comes from question 7: `none` and `few` A1, `daily` A2, `strong` B2, as in `js/pages/ask.js`; with no answer, `U.S.lv`.
- **Forgiving streak.** “Day 4 in town” counts days with a mission. Two missed days in any seven are free. After more, the count starts at 1 at the next mission. Never say that a streak was lost.
- **Calendar.** At most one reminder a day. Tasks from the Rights Hall, the Clinic, and `find-housing-help` get a neutral title, because other people may see the calendar.
- **Plan link.** The answers are after `#`, so no server gets them. It never has the name, the place, `sleeping`, `urgent` or `madeAt`. A person who already has a plan is asked before it is replaced.
- **Offline.** `sw.js` asks the network first and uses the saved copy only without a connection, so nobody sees an old fact while online. “Delete my data” also removes it.

### Who owns what in Wave 2
| Agent | Branch | Files |
| --- | --- | --- |
| Town | `rebuild-town-walk` | `town.html`, `js/town.js`, `js/rooms.js`, `css/town.css`, `data/town.js`, `assets/town/*`, `js/pages/settings.js` and `css/settings.css`, `tests/town.test.js` |
| Return loop | `rebuild-return-loop` | `js/stamps.js`, `js/mission.js`, `js/reminders.js`, `js/planlink.js`, `book.html`, `js/pages/book.js`, `mission.html`, `js/pages/mission.js`, `css/return.css`, `manifest.json`, `sw.js`, `assets/icons/*`, `js/pages/plan.js` and `plan.html`, `js/pages/journey.js` and `journey.html`, `js/pages/language.js` and `language.html`, `js/pages/info.js` (privacy text about what is saved), `js/pages/search.js`, the lines in `js/core.js` that start and remove `sw.js`, the manifest line in every page, `tests/return.test.js` |
| QA | after the merge | `tests/checks.js`, `tests/smoke.js`, `qa/*` |
| Orchestrator | `rebuild-town` | everything else, also `js/lang/*` and `translations/*` |
