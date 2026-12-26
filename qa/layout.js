/* Pictures of every kind of page, whole, on a phone and on a computer. WIDTH=390 node qa/layout.js (or 1470). OUT is the folder. ONLY=word takes some of them. */
const { start, wait, OUT, ANA } = require('./lib.js'), W = +(process.env.WIDTH || 390), path = require('path'), fs = require('fs');
const LIST = [
  ['01-home', 'index.html?home=1', null], ['02-ask-start', 'ask.html', null], ['03-question', 'ask.html#1', null], ['04-question-last', 'ask.html#12', null],
  ['05-my-plan', 'plan.html', ANA], ['06-all-steps', 'journey.html', ANA], ['07-one-group', 'journey.html#stage-housing-daily-life', ANA], ['08-one-task', 'journey.html#task-banking', ANA],
  ['09-rights-door', 'rights.html', ANA], ['10-rights-scams', 'rights.html#scams', ANA], ['11-find-help', 'find-help.html', ANA], ['12-learn-english', 'language.html', ANA], ['13-one-level', 'language.html#a1', ANA], ['14-one-lesson', 'language.html#lesson', ANA],
  ['15-settings', 'settings.html', ANA], ['16-profile', 'profile.html', ANA], ['17-quest', 'quest.html?id=school-enrollment', ANA], ['18-room', 'town.html#market', ANA], ['19-menu', 'index.html?home=1', null, p => p.click('#menu-button')],
  ['20-daily-mission', 'mission.html', ANA], ['21-journey-book', 'book.html', ANA], ['22-town', 'town.html', ANA], ['23-town-list', 'town.html', ANA, p => p.click('#view')], ['24-search', 'search.html#rent', ANA], ['25-privacy', 'privacy.html', ANA], ['26-not-found', '404.html', null], ['27-no-plan', 'plan.html', null], ['28-help-lines', 'find-help.html#county', ANA]
];
start(async ({ base, visit }) => {
  fs.mkdirSync(OUT, { recursive: true });
  for (const [name, url, answers, act] of LIST.filter(x => x[0].includes(process.env.ONLY || ''))) {
    const p = await visit(W, { answers, deviceScaleFactor: +(process.env.SCALE || 2) }); await p.goto(base + url); await p.waitForSelector('h1'); if (act) await act(p); await p.evaluate(() => document.fonts.ready); await wait(300);
    await p.screenshot({ path: path.join(OUT, `${name}-${W}.png`), fullPage: !/menu|room|22-town/.test(name) }); const h = await p.evaluate(() => [document.documentElement.scrollHeight, document.documentElement.scrollWidth]);
    console.log(name, W, h.join(' x '), p.errors.join(' | ')); await p.context().close();
  }
});
