// node tests/tree-test.js <model|ui|resume|all>
const { chromium } = require('playwright');
const path = require('path');
const HTML = path.join(__dirname, '../public/index.html');
const want = process.argv[2] || 'all';
let b, fails = 0, errs = [];
const ok = (c, msg) => { if (!c) { fails++; console.log('  FAIL ' + msg); } else console.log('  ok   ' + msg); };
const near = (a, x) => Math.abs(a - x) < 1e-6 * Math.max(1, Math.abs(x));
const BASE = {xp:9000,seen:true,tutDone:true,hero:'marlo',bonus:400,geodes:5,set:{low:true},logSeen:99,pzSeen:99};
async function load(w, h, nodes) {
  const ctx = await b.newContext({viewport:{width:w,height:h},hasTouch:w<760,isMobile:w<760}); ctx.setDefaultTimeout(4000);
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.addInitScript(s => { if (sessionStorage.getItem('__i')) return; sessionStorage.setItem('__i', '1'); localStorage.setItem('depthward_save_v1', JSON.stringify(s)); }, Object.assign({}, BASE, {nodes: nodes || {}}));
  await p.goto('file://' + HTML); await p.waitForTimeout(400); return p;
}
const T = {};
T.model = async () => {
  let p = await load(1280, 800, {e1:true, e2:true, zz:true});
  let r = await p.evaluate(() => ({rk: rk('e1'), sp: sigilsSpent(), has: has('e1'), rv: rv('e1', [1, 2, 3]), rv0: rv('a1', [1, 2, 3], 9)}));
  ok(r.rk === 1 && r.has === true && r.sp === 2 && r.rv === 1 && r.rv0 === 9, 'RF1 legacy save reads as rank 1, spent 2: ' + JSON.stringify(r));
  r = await p.evaluate(() => { const o = {}; o.e2first = buyRank(NODE.e2); /* e2 II needs e1 II */ o.e1 = buyRank(NODE.e1); o.e2 = buyRank(NODE.e2); o.sp = sigilsSpent(); o.r = [rk('e1'), rk('e2')]; o.m = buyRank(NODE.m_eco); o.e4 = buyRank(NODE.e4); return o; });
  ok(r.e2first === false && r.e1 === true && r.e2 === true && r.sp === 6 && r.r + '' === '2,2' && r.m === false && r.e4 === false, 'order rules: ' + JSON.stringify(r));
  r = await p.evaluate(() => { save.bonus = -1000; const before = JSON.stringify(save.nodes); const got = buyRank(NODE.e3); const same = JSON.stringify(save.nodes) === before; save.bonus = 400; return {got, same}; });
  ok(r.got === false && r.same, 'RF2 no Sigils: refused, nothing changed');
  r = await p.evaluate(() => { save.nodes = {}; const per = []; for (const br of TREE) { const s0 = sigilsSpent(); for (let R = 1; R <= 3; R++) for (const n of br.nodes) if (!buyRank(n)) return 'stuck ' + n.id + R; const mBefore = rk(br.mastery.id); if (!buyRank(br.mastery)) return 'mastery stuck'; per.push(sigilsSpent() - s0); if (buyRank(br.nodes[0]) || buyRank(br.mastery)) return 'overbuy'; } return {per, total: sigilsSpent(), free: sigilsFree(), tot: sigilsTotal()}; });
  ok(r.per && r.per + '' === '50,50,50,50' && r.total === 200 && r.free === r.tot - 200, 'costs: 50 per branch, 200 total: ' + JSON.stringify(r));
  // effects at full tree
  r = await p.evaluate(() => { const o = {};
    o.cm = costMult(); o.tcd = troopCd({cd: 100}); o.tp = troopPow(); o.hl = heroStartLvl() - 2; o.hc = heroCost() / (Math.round(HEROES.marlo.cost * .84 * .4 / 5) * 5);
    o.hab = heroAbCd({hero: 'marlo'}) / HEROES.marlo.ab.cd;
    newGame(3, {mode: 'delve'}); closeModal(); o.gold = G.gold; o.lives = G.lives; o.sw = G.secondWind;
    G.gold = 1e6; tryPlace('pick', 300, 300); let t = G.towers[0]; if (!t) { for (let x = 60; x < 900 && !G.towers.length; x += 40) for (let y = 60; y < 560 && !G.towers.length; y += 40) tryPlace('pick', x, y); t = G.towers[0]; }
    o.rate = TD.pick.rate / t.s.rate; o.range = t.s.range / TD.pick.range; o.pierce = t.s.pierce - TD.pick.pierce; o.armor = !!t.s.armor; o.pdmg = t.s.dmg / TD.pick.dmg;
    o.sell = sellVal({spent: 1000});
    return o; });
  ok(near(r.cm, .84) && near(r.tcd, 65) && r.tp === 2 && r.hl === 7 && near(r.hc, 1) && near(r.hab, .55), 'full: cost/troop/hero numbers ' + JSON.stringify(r));
  ok(r.gold === 1150 && r.lives === 160 && r.sw === true && r.sell === 950, 'full: gold 1150, lives 160, sell 950');
  ok(near(r.rate, 1.16) && near(r.range, 1.18) && r.pierce === 2 && r.armor && near(r.pdmg, 1.2), 'full: pick rate/range/pierce/damage ' + [r.rate, r.range, r.pierce, r.pdmg]);
  r = await p.evaluate(() => { const o = {};
    const pay = w => { G.inWave = true; G.wave = w; G.paidWave = w - 1; const g0 = G.gold; endWave(); closeModal(); return G.gold - g0; };
    G.towers = []; G.pz = 0; o.p4 = pay(4); o.p5 = pay(5);
    // second wind shield
    return o; });
  ok(r.p4 === Math.round((130 + 32) * 1.5) && r.p5 === 2 * Math.round((130 + 40) * 1.5), 'payout x1.5, Motherlode doubles wave 5: ' + r.p4 + ' ' + r.p5);
  r = await p.evaluate(() => { const o = {};
    G.secondWind = true; G.lives = 1; G.inv = 0; G.over = false; G.won = false; leak({t: 0, x: 0, y: 0, hp: 1}); o.inv = G.inv; o.lives = G.lives;
    // field promotion III: refresh at wave 5 start
    for (const k in G.troops) G.troops[k] = 50; G.inWave = false; G.wave = 4; G.paidWave = 4; G.enemies = []; startWave(); o.fp5 = Object.values(G.troops).every(v => v === 0);
    G.inWave = false; G.enemies = []; G.queue = []; for (const k in G.troops) G.troops[k] = 50; G.wave = 5; G.paidWave = 5; startWave(); o.fp6 = Object.values(G.troops).every(v => v > 0);
    // last stand
    G.maxLives = 160; G.lives = 160; for (const k in G.troops) G.troops[k] = 50; update(1 / 30); const a = 50 - Object.values(G.troops)[0];
    G.lives = 30; G.inv = 99; for (const k in G.troops) G.troops[k] = 50; update(1 / 30); const c = 50 - Object.values(G.troops)[0]; o.ls = c / a;
    return o; });
  ok(near(r.inv, 7) && r.lives === 1, 'Second Wind III shield 7s: ' + r.inv);
  ok(r.fp5 && r.fp6, 'Field Promotion III refreshes troops on wave 5 only');
  ok(Math.abs(r.ls - 2) < .01, 'Last Stand doubles troop recharge: ' + r.ls);
  r = await p.evaluate(() => { const o = {}; G.enemies = []; G.queue = []; G.inWave = false;
    const h = {type: 'hero', hero: 'marlo', x: 480, y: 300, lvl: 5, hxp: 0, tiers: [0, 0], spent: 0, buf: {}, pops: 0}; computeStats(h); G.towers.push(h); G.heroCd = 0;
    let n = 0; const ex = explode; window.__n = 0; explode = function () { window.__n++; return ex.apply(this, arguments); };
    useHero(); o.first = window.__n; for (let i = 0; i < 60; i++) update(1 / 30); o.second = window.__n; o.xp = (() => { const hh = {lvl: 1, hxp: 0, hero: 'marlo', x: 0, y: 0, type: 'hero', tiers: [0, 0], buf: {}}; heroXP(hh, 10); return hh.hxp; })();
    // perfect calibration
    return o; });
  ok(r.first === 1 && r.second === 2, "Legend's Echo fires a second time: " + r.first + '→' + r.second);
  ok(near(r.xp, 20), 'Field Rations III: hero XP x2: ' + r.xp);
  r = await p.evaluate(() => PCAL(10, {owner: {type: 'pick'}}) / 10 + ',' + PCAL(10, {owner: {type: 'hero'}}) / 10 + ',' + PCAL(10, null) / 10);
  ok(r === '1.1,1,1', 'Perfect Calibration +10% for defences only: ' + r);
  r = await p.evaluate(() => { const o = {}; const keep = save.nodes;
    G.flash = 0; G.heroCd = 0; G.echoT = 0; G.towers = G.towers.filter(t => t.type !== 'hero'); const h = {type: 'hero', hero: 'iris', x: 480, y: 300, lvl: 5, hxp: 0, tiers: [0, 0], spent: 0, buf: {}, pops: 0}; computeStats(h); G.towers.push(h);
    useHero(); for (let i = 0; i < 36; i++) update(1 / 30); o.flash = G.flash;
    save.nodes = {h1: 3}; o.h1 = heroStartLvl(); save.nodes = {h1: 1, h5: 1}; o.h11 = heroStartLvl(); save.nodes = {h1: 3, h5: 1}; o.h31 = heroStartLvl(); save.nodes = {h1: 3, h5: 3}; o.h33 = heroStartLvl(); save.nodes = keep;
    G = null; newGame(0, {mode: 'unf'}); closeModal(); o.unfLives = G.maxLives; for (const k in G.troops) G.troops[k] = 50; update(1 / 30); o.unfLS = Math.round((50 - Object.values(G.troops)[0]) * 30 * 100) / 100; return o; });
  ok(r.flash > 4.5, 'review I1: echo does not shorten the first cast (flash ' + r.flash.toFixed(2) + ')');
  ok(r.h1 === 5 && r.h11 === 5 && r.h31 === 7 && r.h33 === 9, 'review I2: Mentorship ranks still count with Hall of Fame: ' + [r.h1, r.h11, r.h31, r.h33]);
  ok(r.unfLives === 1 && r.unfLS === 2, 'review I3: Last Stand is active in Unforgiving: ' + r.unfLS);
  r = await p.evaluate(() => { G = null; save.nodes = {}; persist(); const o = {sp: sigilsSpent(), cm: costMult(), hl: heroStartLvl(), tp: troopPow()}; newGame(3, {mode: 'delve'}); closeModal(); o.gold = G.gold; o.lives = G.lives; o.sw = G.secondWind; return o; });
  ok(r.sp === 0 && r.cm === 1 && r.hl === 1 && r.tp === 1 && r.gold === 750 && r.lives === 100 && r.sw === false, 'empty tree = baseline: ' + JSON.stringify(r));
  r = await p.evaluate(() => { G = null; save.nodes = {e1: 1, e2: 1, e3: 1, e4: 1, e5: 1, a1: 1, a3: 1, c1: 1, c2: 1, c3: 1, h1: 1, h3: 1, h5: 1}; const o = {cm: costMult(), tcd: troopCd({cd: 100}), tp: troopPow(), hl: heroStartLvl(), hab: heroAbCd({hero: 'marlo'}) / HEROES.marlo.ab.cd, sell: sellVal({spent: 1000})}; newGame(3, {mode: 'delve'}); closeModal(); o.gold = G.gold; o.lives = G.lives; return o; });
  ok(near(r.cm, .92) && near(r.tcd, 80) && r.tp === 1.5 && r.hl === 5 && near(r.hab, .7) && r.sell === 850 && r.gold === 900 && r.lives === 125, 'rank I = today\'s values: ' + JSON.stringify(r));
  await p.close();
};
T.ui = async () => {
  let p = await load(390, 844, {e1:true, e2:true, zz:true});
  await p.evaluate(() => openTree()); await p.waitForTimeout(150);
  let r = await p.evaluate(() => { const q = id => document.querySelector('#branches [data-n="' + id + '"]'); const pips = id => q(id).querySelectorAll('.rpip.on').length + '/' + q(id).querySelectorAll('.rpip').length; return {e1: pips('e1'), e3: pips('e3'), e1txt: q('e1').textContent, mast: document.querySelectorAll('#branches .node.mast').length, mlock: q('m_eco').classList.contains('lock'), head: document.querySelector('#tree .toprow').parentNode.textContent}; });
  ok(r.e1 === '1/3' && r.e3 === '0/3', 'RF1 pips show ranks: ' + r.e1 + ' ' + r.e3);
  ok(/Next:.*250/.test(r.e1txt) && /2/.test(r.e1txt), 'next rank text + cost shown: ' + r.e1txt.replace(/\s+/g, ' ').slice(0, 90));
  ok(r.mast === 4 && r.mlock, 'four Mastery cards, locked');
  ok(/2\s*\/\s*200/.test(r.head), 'header shows spent of 200');
  const free0 = await p.evaluate(() => sigilsFree());
  await p.click('#branches [data-n="e1"]'); await p.waitForTimeout(100);
  r = await p.evaluate(() => ({rk: rk('e1'), free: sigilsFree()}));
  ok(r.rk === 2 && r.free === free0 - 2, 'tap ranks up and charges 2');
  await p.click('#branches [data-n="e4"]', {force: true}); await p.click('#branches [data-n="m_eco"]', {force: true}); await p.waitForTimeout(100);
  r = await p.evaluate(() => ({e4: rk('e4'), m: rk('m_eco'), free: sigilsFree()}));
  ok(r.e4 === 0 && r.m === 0 && r.free === free0 - 2, 'RF2 unavailable taps change nothing');
  r = await p.evaluate(() => { for (let R = 1; R <= 3; R++) for (const n of TREE[0].nodes) while (rk(n.id) < R) if (!buyRank(n)) return 'stuck'; openTree(); const q = document.querySelector('#branches [data-n="e1"]'); return {max: /Max/.test(q.textContent), mlock: document.querySelector('#branches [data-n="m_eco"]').classList.contains('lock')}; });
  ok(r.max && r.mlock === false, 'rank III shows Max; Mastery unlocks');
  await p.click('#branches [data-n="m_eco"]'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => rk('m_eco') === 1 && sigilsSpent() === 50), 'Mastery bought, branch = 50');
  r = await p.evaluate(() => { const sw = document.documentElement.scrollWidth, tw = $('tree').scrollWidth; const small = [...document.querySelectorAll('#tree button')].filter(x => x.getBoundingClientRect().height < 43.5).map(x => (x.id || x.dataset.n) + ':' + Math.round(x.getBoundingClientRect().height)); return {sw, tw, iw: innerWidth, small}; });
  ok(r.sw <= r.iw && r.tw <= r.iw && r.small.length === 0, 'phone: no sideways scroll, buttons >=44: ' + JSON.stringify(r));
  await p.click('#treeReset'); await p.waitForTimeout(100); if (await p.evaluate(() => sigilsSpent() > 0)) { await p.click('#treeReset'); await p.waitForTimeout(100); }
  r = await p.evaluate(() => { const o = {sp: sigilsSpent(), free: sigilsFree() === sigilsTotal(), cm: costMult()}; newGame(0, {mode: 'delve'}); closeModal(); o.gold = G.gold; G = null; return o; });
  ok(r.sp === 0 && r.free && r.cm === 1 && r.gold === 750, 'RF3 reset refunds all and removes effects');
  await p.close();
  p = await load(1440, 900, {e1: 3, a1: 2}); await p.evaluate(() => openTree());
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelectorAll('#branches .branch').length === 4), 'wide: four branches, no sideways scroll');
  await p.close();
};
T.resume = async () => {
  const p = await load(390, 844, {a1: true});
  const r = await p.evaluate(() => { newGame(0, {mode: 'delve'}); closeModal(); G.gold = 9999; for (let x = 60; x < 900 && G.towers.length < 2; x += 40) for (let y = 60; y < 560 && G.towers.length < 2; y += 40) tryPlace('pick', x, y); const r0 = G.towers[0].s.rate; saveRun(); G = null; save.bonus = 400; while (rk('a1') < 3) buyRank(NODE.a1); buyRank(NODE.a2); const rs = loadRun(); newGame(rs.mi, {resume: rs}); closeModal(); const r1 = G.towers[0].s.rate; startWave(); for (let i = 0; i < 300; i++) update(1 / 30); return {n: G.towers.length, ratio: r0 / r1, armor: !!G.towers[0].s.armor}; });
  ok(r.n === 2 && Math.abs(r.ratio - 1.16 / 1.08) < 1e-6 && r.armor, 'RF4 resumed run recomputes with new ranks: ' + JSON.stringify(r));
  await p.close();
};
(async () => {
  b = await chromium.launch();
  for (const k of Object.keys(T)) if (want === 'all' || want === k) { console.log('[' + k + ']'); try { await T[k](); } catch (e) { fails++; console.log('  FAIL threw: ' + e.message.split('\n')[0]); } }
  if (errs.length) { fails++; console.log('ERRS', errs.slice(0, 5)); }
  console.log(fails ? `RESULT: ${fails} FAILED` : 'RESULT: ALL PASS');
  await b.close(); process.exit(fails ? 1 : 0);
})();
