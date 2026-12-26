/* Lists every sentence that a person can read on two or more pages, or twice on one page. Header, menu and footer are left out, because they are on every page.
   Closed parts are opened first. Buttons and names of 1 to 3 words are left out.   node qa/repeats.js */
const { start, ANA, PAGES } = require('./lib.js');
start(async ({ base, visit }) => {
  const page = await visit(1280, { answers: ANA }), where = new Map();
  await page.goto(base + 'plan.html'); await page.waitForSelector('h1');
  const ids = await page.evaluate(() => ({ tasks: U.TASKS.map(x => [x.id, QUESTS.url(x.id)]), rooms: TOWN.buildings.map(b => b.id), stages: DATA.stages.map(s => s.id) }));
  const views = [...PAGES.filter(f => f !== 'quest.html').map(f => [f, f === 'index.html' ? 'index.html?home=1' : f]), ...['letter', 'helper', 'scams', 'daily'].map(p => [`rights.html#${p}`, `rights.html#${p}`]), ...['a1', 'a2', 'b1', 'b2', 'c1', 'c2'].map(p => [`language.html#${p}`, `language.html#${p}`]), ...ids.stages.map(k => [`journey.html#stage-${k}`, `journey.html#stage-${k}`]), ...ids.tasks.map(([id, url]) => [`step: ${id}`, url]), ...ids.rooms.map(id => [`room: ${id}`, `town.html#${id}`])];
  for (const [name, url] of views) {
    await page.goto('about:blank'); await page.goto(base + url); await page.waitForSelector('h1'); await page.waitForTimeout(150);
    const said = await page.evaluate(() => {
      document.querySelectorAll('details').forEach(d => { d.open = true; }); const main = document.querySelector('main') || document.body, out = [];
      main.querySelectorAll('.sr').forEach(x => x.remove());
      main.innerText.split('\n').forEach(line => line.split(/(?<=[.?!])\s+/).forEach(x => { x = x.trim(); if (x.split(/\s+/).length > 3) out.push(x); })); return out;
    });
    said.forEach(x => { if (!where.has(x)) where.set(x, []); where.get(x).push(name); });
  }
  const twice = [], many = [];
  where.forEach((list, x) => { const pages = [...new Set(list)]; if (pages.length < list.length) twice.push([x, pages.filter(p => list.filter(q => q === p).length > 1)]); if (pages.length > 1) many.push([x, pages]); });
  console.log(`${views.length} views, ${where.size} sentences.\n\nTwice on one page (${twice.length}):`); twice.forEach(([x, p]) => console.log(`- ${x}  [${p.join(', ')}]`));
  console.log(`\nOn two or more pages (${many.length}):`); many.sort((a, b) => b[1].length - a[1].length).forEach(([x, p]) => console.log(`- (${p.length}) ${x}  [${p.slice(0, 4).join(', ')}${p.length > 4 ? ' …' : ''}]`));
});
