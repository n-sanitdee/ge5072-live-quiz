// The course folders on #host and the GE5071 games: every game is listed under its slide reference, nothing is
// preselected, one section's version of each of the 14 games plays its first two questions on a projector and a
// phone, and one game plays to the podium. Screenshots in tests/out/ge5071/.
//   npm run emulators   # terminal 1
//   npm run dev:emu     # terminal 2
//   node tests/ge5071-test.ts
import {mkdirSync, readFileSync, readdirSync} from 'node:fs';
import {type Browser, type Page, chromium, devices} from 'playwright';

const BASE = 'http://localhost:5173/';
const OUT = 'tests/out/ge5071';
mkdirSync(OUT, {recursive: true});
let failures = 0;
const check = (label: string, ok: boolean, extra = '') => {
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${extra ? ` (${extra})` : ''}`);
};
type FileSet = {course: string; title: string; questions: {q: string; answers: string[]; correct: number[]; time: number}[]};
const SETS = readdirSync('src/sets/ge5071').map((f) => JSON.parse(readFileSync(`src/sets/ge5071/${f}`, 'utf8')) as FileSet);
const GE5072 = readdirSync('src/sets').filter((f) => f.endsWith('.json')).map((f) => (JSON.parse(readFileSync(`src/sets/${f}`, 'utf8')) as FileSet).title);

const cr: Browser = await chromium.launch();
async function openHost(w = 1280, h = 720): Promise<Page> {
  const p = await (await cr.newContext({viewport: {width: w, height: h}})).newPage();
  p.setDefaultTimeout(12000);
  p.on('pageerror', (e) => check('no page error on the projector', false, e.message));
  await p.goto(`${BASE}#host`);
  await p.waitForSelector('text=Create game');
  return p;
}

// ── the teacher page
const page = await openHost();
const folders = await page.$$eval('.folder', (els) => els.map((e) => [e.querySelector('summary b')!.textContent, (e as HTMLDetailsElement).open]));
check('two folders, GE5071 first and open, GE5072 closed', JSON.stringify(folders) === JSON.stringify([['GE5071 · Semester 2/2026', true], ['GE5072 · Semester 1/2026', false]]), JSON.stringify(folders));
check('nothing is selected at the start', (await page.locator('.sec.on, .set-item.on').count()) === 0 && (await page.locator('button:has-text("Create game")').isDisabled()));
const labels = await page.$$eval('button.sec', (els) => els.map((e) => e.getAttribute('aria-label')!));
check('56 GE5071 games, names = the files', labels.length === 56 && SETS.every((s) => labels.includes(s.title)), `${labels.length}`);
const rows = await page.$$eval('.game', (els) => els.map((e) => `${e.querySelector('b')!.textContent} ${[...e.querySelectorAll('button.sec')].map((b) => b.firstChild!.textContent).join(' ')}`));
console.log(rows.map((r) => `      ${r}`).join('\n'));
await page.screenshot({path: `${OUT}/setup-1280.png`});
await page.screenshot({path: `${OUT}/setup-1280-full.png`, fullPage: true});
await page.click('.folder:nth-of-type(2) summary');
const old = await page.$$eval('.folder:nth-of-type(2) .set-item b', (els) => els.map((e) => e.textContent!));
check(`all ${GE5072.length} GE5072 sets are in the GE5072 folder`, old.length === GE5072.length && GE5072.every((t) => old.includes(t)));
check('GE5072 headings unchanged', (await page.locator('.folder:nth-of-type(2) .set-group').count()) === 4);
await page.screenshot({path: `${OUT}/setup-5072-open.png`, fullPage: true});
await page.click('.folder:nth-of-type(2) .set-item >> nth=0');
await page.click('text=Create game');
await page.waitForSelector('.pin');
check('a GE5072 game shows its own course', (await page.textContent('.h-bar .brand'))!.trim() === 'HakootGE5072');
page.once('dialog', (d) => void d.accept());
await page.click('text=Cancel game');
await page.waitForSelector('text=Create game');
await page.context().close();

// ── play
async function play(set: FileSet, k: number, toEnd: boolean) {
  const [, ref] = set.title.split(' · ');
  const big = k % 2 === 0;
  const host = await openHost(big ? 1920 : 1280, big ? 1080 : 720);
  const phone = await (await cr.newContext({...devices['Pixel 7'], viewport: {width: 375, height: 667}})).newPage();
  phone.setDefaultTimeout(12000);
  phone.on('pageerror', (e) => check(`${ref}: no page error on the phone`, false, e.message));
  await host.click(`button.sec[aria-label="${set.title}"]`);
  check(`${ref}: the selected game is named above Create`, (await host.textContent('.picked b')) === set.title);
  await host.fill('.field:has-text("Reading time") input', '1');
  await host.click('text=Create game');
  const pin = (await host.textContent('.pin'))!.replace(/\s/g, '');
  check(`${ref}: lobby shows the name and the course`, (await host.textContent('.lobby-title b')) === set.title && (await host.textContent('.h-bar .brand')) === 'HakootGE5071');
  await phone.goto(`${BASE}?pin=${pin}`);
  await phone.waitForSelector('.join-set');
  check(`${ref}: the phone shows the name and the course`, (await phone.textContent('.join-set')) === set.title && (await phone.textContent('.brand')) === 'HakootGE5071');
  await phone.screenshot({path: `${OUT}/${ref}-phone-join.png`});
  await phone.fill('#nick', 'Ploy');
  await phone.click('button:has-text("Join")');
  await phone.waitForSelector("text=You're in!");
  await host.waitForSelector('.names .name');
  await host.screenshot({path: `${OUT}/${ref}-lobby.png`});
  const n = toEnd ? set.questions.length : 2;
  let right = 0;
  for (let i = 0; i < n; i++) {
    const q = set.questions[i];
    if (i === 0) await host.click('.h-controls .btn.primary'); // Start; later questions open with Skip leaderboard
    await phone.waitForSelector('.p-tiles:not(.locked) .tile');
    const shownQ = await host.textContent('.q-text');
    const fits = await host.evaluate(() => [...document.querySelectorAll('.q-text, .h-tiles .tile')].every((e) => {
      const r = e.getBoundingClientRect();
      return r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1 && e.scrollHeight <= e.clientHeight + 2;
    }));
    const pFits = await phone.evaluate(() => [...document.querySelectorAll('.p-tiles .tile')].every((e) => e.getBoundingClientRect().bottom <= innerHeight + 1) && document.documentElement.scrollWidth <= innerWidth + 1);
    if (shownQ !== q.q || !fits || !pFits) check(`${ref} Q${i + 1}: right question, fits both screens`, false, `${shownQ} · projector ${fits} · phone ${pFits}`);
    if (i === 0) await Promise.all([host.screenshot({path: `${OUT}/${ref}-q1.png`}), phone.screenshot({path: `${OUT}/${ref}-q1-phone.png`})]);
    await phone.locator('.p-tiles .tile').nth(q.correct[0] - 1).click();
    await phone.waitForSelector('.result'); // the only player has answered: the question closes by itself
    if (/correct/i.test((await phone.textContent('.result'))!)) right++;
    if (i < n - 1) await host.click('button:has-text("Skip leaderboard")');
    if (i < n - 1) await phone.waitForSelector('.result', {state: 'detached'});
  }
  check(`${ref}: ${n} questions played, every keyed answer scored as correct`, right === n, `${right}/${n}`);
  if (toEnd) {
    await host.click('.h-controls .btn.primary');
    await host.waitForSelector('.podium');
    check(`${ref}: the results name the game`, (await host.textContent('.podium-title')) === set.title);
    await host.waitForTimeout(2200);
    await host.screenshot({path: `${OUT}/${ref}-podium.png`});
  } else {
    host.once('dialog', (d) => void d.accept());
    await host.click('text=End game');
    await host.waitForSelector('.podium');
  }
  const seen = `${await host.textContent('body')}${await phone.textContent('body')}${await phone.title()}${await host.title()}`;
  check(`${ref}: no GE5072 on either screen`, !/GE5072 |Live Quiz/.test(seen));
  await host.click('text=Finish & delete game data');
  await host.waitForSelector('text=Create game');
  await Promise.all([host.context().close(), phone.context().close()]);
}

// a different section for each game
const refs = [...new Set(SETS.map((s) => s.title.split(' · ')[1]))];
const jobs = refs.map((ref, k) => ({k, set: SETS.filter((s) => s.title.split(' · ')[1] === ref)[k % 4], toEnd: ref === '1A'}));
await Promise.all([0, 1, 2, 3].map(async () => {
  for (let j = jobs.shift(); j; j = jobs.shift()) await play(j.set, j.k, j.toEnd).catch((e) => check(j!.set.title, false, String(e).slice(0, 300)));
}));
await cr.close();
console.log(failures ? `\n${failures} FAILED` : '\nALL PASSED');
process.exit(failures ? 1 : 0);
