// node menu-test.js <group|all> [html]
const { chromium } = require('playwright');
const path = require('path');
const HTML = process.argv[3] || path.join(__dirname, '../public/index.html');
const want = process.argv[2] || 'all';
const LV16 = {xp:9000,seen:true,tutDone:true,hero:'marlo',bonus:4,nodes:{e1:1,e2:1,a1:1},cleared:{shaft:1},depth:{shaft:1},best:{shaft:30,veins:14},geodes:85,set:{low:true},logSeen:99,pzSeen:99};
const NEW = null;
const MAXED = {xp:400000,seen:true,tutDone:true,hero:'marlo',bonus:4,cleared:{shaft:1,veins:1,gorge:1,maw:1,flood:1,cross:1,lightless:1,heart:1},best:{},geodes:5,set:{low:true},logSeen:99,pzSeen:99};
const MORE = ['bHow','bGuide','bArm','bMast','bRec','bAch','bLog','bSet','bSnd','bMus'];
const MAIN = ['bTree','bRiv','bShop'];
let b, fails = 0, errs = [];
const ok = (c, msg) => { if (!c) { fails++; console.log('  FAIL ' + msg); } else console.log('  ok   ' + msg); };
async function load(w, h, saveObj, extra, ctxOpts) {
  const ctx = await b.newContext(Object.assign({viewport:{width:w,height:h},hasTouch:w<760,isMobile:w<760}, ctxOpts||{}));
  ctx.setDefaultTimeout(4000); const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.addInitScript(([s, x]) => { if (sessionStorage.getItem('__init')) return; sessionStorage.setItem('__init', '1'); if (s) localStorage.setItem('depthward_save_v1', JSON.stringify(s)); if (x) for (const k in x) localStorage.setItem(k, x[k]); }, [saveObj, extra || null]);
  await p.goto('file://' + HTML); await p.waitForTimeout(500);
  return p;
}
const vis = (p, sel) => p.locator(sel).first().isVisible();
const hgt = (p, sel) => p.evaluate(s => Math.round(document.querySelector(s).getBoundingClientRect().height), sel);
const tapH = async (p, id) => { await p.locator(`[data-acc="${id}"] .acc-h`).first().click(); await p.waitForTimeout(320); };
const closeM = p => p.evaluate(() => closeModal());

const G = {};
G.header = async () => {
  let p = await load(390, 844, LV16);
  for (const id of MAIN) { ok(await vis(p, '#' + id), id + ' visible'); ok(await hgt(p, '#' + id) >= 44, id + ' >=44 tall (' + await hgt(p, '#' + id) + ')'); }
  for (const id of MORE) ok(!(await vis(p, '#' + id)), id + ' hidden while More closed');
  await tapH(p, 'more');
  for (const id of MORE) { ok(await vis(p, '#' + id), id + ' visible after More'); ok(await hgt(p, '#' + id) >= 44, id + ' >=44 (' + await hgt(p, '#' + id) + ')'); }
  ok(await p.getAttribute('[data-acc="more"] .acc-h', 'aria-expanded') === 'true', 'More aria-expanded true');
  await p.click('#bRec'); await p.waitForTimeout(150);
  ok((await p.textContent('#modal')).includes('Records'), 'Records modal opens');
  ok(!(await vis(p, '[data-acc="more"] .acc-dot')), 'no More dot when log all seen');
  await p.close();
  p = await load(390, 844, Object.assign({}, LV16, {logSeen:0}));
  ok(await vis(p, '[data-acc="more"] .acc-dot'), 'More dot when log has unseen entries');
  await p.close();
  p = await load(1440, 900, LV16);
  for (const id of MAIN.concat(MORE)) ok(await vis(p, '#' + id), 'wide: ' + id + ' visible');
  ok(!(await vis(p, '[data-acc="more"] .acc-h')), 'wide: no More header');
  await p.close();
};
G.rows = async () => {
  let p = await load(390, 844, LV16);
  const sum = id => p.textContent(`[data-acc="${id}"] .acc-sum`);
  const names = await p.evaluate(() => [MAPS[dailyDef().mi].name, MAPS[weeklyDef().mi].name]);
  for (const id of ['daily','weekly','expedition','hero']) ok(await p.getAttribute(`[data-acc="${id}"] .acc-h`, 'aria-expanded') === 'false', id + ' starts closed');
  ok((await sum('daily')).includes(names[0]), 'daily summary names mine: ' + await sum('daily'));
  ok(/wave 0\/20/.test(await sum('daily')), 'review#5 daily summary shows best wave');
  await tapH(p, 'more'); ok(await p.evaluate(() => $('bTree').getBoundingClientRect().top < $('bHow').getBoundingClientRect().top), 'review#8 main buttons stay above More panel'); await tapH(p, 'more');
  ok((await sum('weekly')).includes(names[1]), 'weekly summary names mine: ' + await sum('weekly'));
  ok((await sum('expedition')).includes('Best 0/5'), 'expedition summary: ' + await sum('expedition'));
  ok((await sum('hero')).includes('Marlo Vance'), 'hero summary: ' + await sum('hero'));
  ok(await vis(p, '[data-acc="daily"] .acc-dot'), 'daily dot'); ok(await vis(p, '[data-acc="weekly"] .acc-dot'), 'weekly dot');
  ok(!(await vis(p, '#bDaily')), 'daily body hidden when closed');
  await tapH(p, 'daily'); ok(await vis(p, '#bDaily'), 'daily opens');
  await tapH(p, 'weekly'); ok(await vis(p, '#bWeekly'), 'weekly opens');
  await tapH(p, 'expedition'); ok(await vis(p, '#bExp'), 'expedition opens');
  await tapH(p, 'hero'); ok(await p.locator('#heroes .hcard:visible').count() === 4, 'hero opens with 4 cards');
  await p.locator('#heroes .hcard', {hasText:'Iris Quill'}).click(); await p.waitForTimeout(300);
  ok(await p.getAttribute('[data-acc="hero"] .acc-h', 'aria-expanded') === 'true', 'RF2 hero row stays open after pick');
  ok((await sum('hero')).includes('Iris Quill'), 'RF2 hero summary updates: ' + await sum('hero'));
  await tapH(p, 'daily'); ok(!(await vis(p, '#bDaily')), 'daily closes again');
  // returning from a game closes rows
  await p.evaluate(() => { newGame(0, {mode:'delve'}); closeModal(); clearRun(); G = null; openMenu(); });
  ok(await p.getAttribute('[data-acc="hero"] .acc-h', 'aria-expanded') === 'false', 'rows closed after returning from a game');
  await p.close();
  p = await load(390, 844, NEW); await closeM(p);
  await p.evaluate(() => { save.seen = true; save.tutDone = true; closeModal(); openMenu(); });
  for (const [id, L] of [['daily',3],['weekly',5],['expedition',8]]) {
    ok(await p.getAttribute(`[data-acc="${id}"] .acc-h`, 'aria-disabled') === 'true', 'RF1 ' + id + ' locked');
    ok((await p.textContent(`[data-acc="${id}"] .acc-sum`)).toLowerCase().includes('level ' + L), 'RF1 ' + id + ' says level ' + L);
    await p.locator(`[data-acc="${id}"] .acc-h`).click({force:true}); await p.waitForTimeout(250); ok(await p.getAttribute(`[data-acc="${id}"] .acc-h`, 'aria-expanded') === 'false', 'RF1 ' + id + ' does not open');
  }
  const top = await p.evaluate(() => document.querySelector('#maps .map').getBoundingClientRect().top);
  ok(top < 844, 'RF1 first mine on first screen (top ' + Math.round(top) + ')');
  await p.close();
  // run in progress
  p = await load(390, 844, LV16);
  await p.evaluate(() => { newGame(0, {mode:'delve'}); closeModal(); G.gold = 9999; tryPlace('pick', 480, 300); saveRun(); G = null; openMenu(); });
  ok(await vis(p, '#bResume') && await vis(p, '#bDiscard'), 'RF3 Continue card visible');
  const order = await p.evaluate(() => $('bResume').getBoundingClientRect().top < document.querySelector('[data-acc="daily"]').getBoundingClientRect().top);
  ok(order, 'RF3 Continue card above rows');
  await p.click('#bDiscard'); await p.waitForTimeout(100); ok(!(await vis(p, '#bResume')), 'RF3 Discard works');
  await p.evaluate(() => { newGame(0, {mode:'delve'}); closeModal(); saveRun(); G = null; openMenu(); });
  await p.click('#bResume'); await p.waitForTimeout(200); ok(await p.evaluate(() => !!G && !$('game').classList.contains('hidden')), 'RF3 Continue works');
  await p.close();
  // done + expedition in progress
  p = await load(390, 844, LV16);
  await p.evaluate(() => { const D = dailyDef(); save.dailyDone = save.dailyDone || {}; save.dailyDone[D.key] = 1; save.exp = {node:2,lives:80,maxLives:100,relics:[],stage:'route'}; openMenu(); });
  ok((await p.textContent('[data-acc="daily"] .acc-sum')).includes('Cleared'), 'daily done summary');
  ok(!(await vis(p, '[data-acc="daily"] .acc-dot')), 'daily done: no dot');
  ok((await p.textContent('[data-acc="expedition"] .acc-sum')).includes('Mine 2 of 5'), 'expedition progress summary');
  ok(await vis(p, '[data-acc="expedition"] .acc-dot'), 'expedition dot');
  await p.close();
};
G.mines = async () => {
  let p = await load(390, 844, LV16);
  const info = await p.evaluate(() => { const L = curLevel(); const lk = MAPS.filter(m => m.lvl > L); return {L, n: lk.length, next: Math.min(...lk.map(m => m.lvl)), un: MAPS.length - lk.length}; });
  const hs = await p.evaluate(() => [...document.querySelectorAll('#maps .map:not(.locked)')].map(m => Math.round(m.getBoundingClientRect().height)));
  ok(hs.length === info.un && hs.every(h => h >= 56 && h <= 84), 'unlocked mine rows 56-84 tall: ' + hs);
  const txt = await p.textContent('#maps .map');
  ok(/Upper Shaft/.test(txt) && /Best 30\/30/.test(txt), 'row shows name + best: ' + txt.replace(/\s+/g, ' ').slice(0, 80));
  ok(await vis(p, '#maps .map .pill'), 'difficulty pill visible');
  ok(await p.locator('#maps .map.locked:visible').count() === 0, 'locked mines hidden');
  const ls = await p.textContent('[data-acc="locked"] .acc-h');
  ok(new RegExp(info.n + ' more mines?').test(ls) && ls.includes('level ' + info.next), 'locked summary: ' + ls.trim() + ' (want ' + info.n + ', level ' + info.next + ')');
  const wh = await p.evaluate(() => document.querySelector('#menu .wrap').scrollHeight);
  ok(wh <= 1350, 'closed page height ' + wh + ' <= 1350');
  await tapH(p, 'locked');
  ok(await p.locator('#maps .map.locked:visible').count() === info.n, 'locked mines shown after tap');
  await p.locator('#maps .map.locked').first().click(); await p.waitForTimeout(150);
  ok(await p.evaluate(() => $('modal').classList.contains('hidden')), 'locked mine does not open briefing');
  await p.locator('#maps .map').first().click(); await p.waitForTimeout(200);
  ok(!(await p.evaluate(() => $('modal').classList.contains('hidden'))), 'one tap opens briefing');
  const cw = await p.evaluate(() => { const h = document.querySelector('#modal h2'); const c = h.nextElementSibling; return c && c.tagName === 'CANVAS' ? Math.round(c.getBoundingClientRect().width) : 0; });
  ok(cw >= 300, 'briefing picture ' + cw + ' wide');
  ok(await p.evaluate(() => { const c = document.querySelector('#modal canvas'); const d = c.getContext('2d').getImageData(190, 120, 1, 1).data; return d[3] > 0; }), 'briefing picture is drawn');
  await p.close();
  for (const [w, h] of [[390,844],[360,640],[844,390],[667,375],[1440,900]]) {
    p = await load(w, h, LV16); await p.evaluate(() => briefing(0)); await p.waitForTimeout(200);
    const r = await p.evaluate(() => { const d = document.querySelector('#modal [data-act="play:0:delve"]').getBoundingClientRect(); const c = d.top; let el = document.querySelector('#modal [data-act="play:0:delve"]').parentNode; while (el && getComputedStyle(el).overflowY === 'visible') el = el.parentNode; return {bot: Math.round(d.bottom), card: Math.round(el.getBoundingClientRect().bottom)}; });
    ok(r.bot <= r.card, `review#1 ${w}x${h}: Delve button visible without scrolling (${r.bot} <= ${r.card})`);
    await p.close();
  }
  p = await load(390, 844, MAXED);
  ok(await p.evaluate(() => MAPS.every(m => m.lvl <= curLevel())), 'MAXED save unlocks all');
  ok(await p.locator('[data-acc="locked"]').count() === 0, 'RF5 no locked row when all unlocked');
  await p.close();
};
G.wide = async () => {
  let p = await load(1440, 900, LV16);
  const n = await p.evaluate(() => [...document.querySelectorAll('#menu .acc-b')].length);
  ok(await vis(p, '#bDaily') && await vis(p, '#bWeekly') && await vis(p, '#bExp') && await p.locator('#heroes .hcard:visible').count() === 4, 'wide: all bodies open (' + n + ')');
  const g = await p.evaluate(() => { const ms = [...document.querySelectorAll('#maps .map')].map(m => m.getBoundingClientRect()); return {cols: new Set(ms.map(r => Math.round(r.left))).size, minH: Math.round(Math.min(...ms.map(r => r.height))), n: ms.length, vis: ms.every(r => r.height > 0)}; });
  ok(g.cols >= 3 && g.minH >= 200 && g.n === 8 && g.vis, 'wide: mines grid ' + JSON.stringify(g));
  ok(!(await vis(p, '[data-acc="locked"] .acc-h')), 'wide: no locked header');
  await p.close();
  p = await load(390, 844, LV16);
  await tapH(p, 'daily');
  await p.setViewportSize({width:1440,height:900}); await p.waitForTimeout(300);
  ok(await p.locator('#bDaily:visible').count() === 1, 'RF4 wide after resize: daily visible once');
  await p.setViewportSize({width:390,height:844}); await p.waitForTimeout(300);
  ok(await p.locator('#bDaily:visible').count() === 1, 'RF4 back to phone: daily still open once');
  ok(!(await vis(p, '#bWeekly')), 'RF4 back to phone: weekly still closed');
  await p.close();
  for (const w of [360, 390, 414, 1440]) {
    p = await load(w, w > 1000 ? 900 : 844, LV16);
    if (w < 760) { for (const id of ['more','daily','weekly','expedition','hero','locked']) await tapH(p, id); }
    const r = await p.evaluate(() => { const sw = document.documentElement.scrollWidth, mw = $('menu').scrollWidth; const small = [...document.querySelectorAll('#menu button')].filter(b => { const r = b.getBoundingClientRect(); const cs = getComputedStyle(b); return r.height > 0 && cs.visibility !== 'hidden' && cs.pointerEvents !== 'none' && r.height < 43.5; }).map(b => (b.id || b.className) + ':' + Math.round(b.getBoundingClientRect().height)); return {sw, mw, iw: innerWidth, small}; });
    ok(r.sw <= r.iw && r.mw <= r.iw, w + ': no sideways scroll ' + r.sw + '/' + r.mw + '/' + r.iw);
    if (w < 760) ok(r.small.length === 0, w + ': all menu buttons >=44: ' + r.small);
    await p.close();
  }
  p = await load(390, 844, LV16, null, {reducedMotion:'reduce'});
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('#menu .acc-b')).transitionDuration.split(',').every(x => parseFloat(x) === 0)), 'reduced motion: no transition');
  await p.close();
};
(async () => {
  b = await chromium.launch();
  for (const k of Object.keys(G)) if (want === 'all' || want === k) { console.log('[' + k + ']'); try { await G[k](); } catch (e) { fails++; console.log('  FAIL threw: ' + e.message.split('\n')[0]); } }
  if (errs.length) { fails++; console.log('ERRS', errs.slice(0, 5)); }
  console.log(fails ? `RESULT: ${fails} FAILED` : 'RESULT: ALL PASS');
  await b.close(); process.exit(fails ? 1 : 0);
})();
