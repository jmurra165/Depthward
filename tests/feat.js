const { chromium } = require('playwright');
(async()=>{
  const b=await chromium.launch();const O=process.argv[2];
  const errs=[];
  const mk=async(vp,saveObj)=>{const p=await b.newPage({viewport:vp,hasTouch:true,isMobile:true});p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text())});p.on('dialog',d=>d.accept('Mum <b>'));await p.addInitScript(s=>{if(!localStorage.getItem('depthward_save_v1'))localStorage.setItem('depthward_save_v1',s)},JSON.stringify(saveObj));await p.goto('file://'+O);await p.waitForTimeout(500);return p};
  const SV={xp:200000,seen:true,tutDone:true,hero:'marlo',bonus:10,nodes:{e1:1,e2:1,e3:1,a1:1,a2:1,a3:1,c1:1,c2:1,c5:1},depth:{shaft:9}};
  // layout
  for(const w of [360,375,390]){const p=await mk({width:w,height:780},SV);
    const r=await p.evaluate(()=>{newGame(0,{mode:'delve',depth:10});closeModal();G.gold=123456;G.wave=28;tickUI();const f=id=>{const r=$(id).getBoundingClientRect();return id+':'+Math.round(r.left)+'-'+Math.round(r.right)+'h'+Math.round(r.height)};return [f('hPz'),f('hSpeed'),f('hPause'),'sw='+document.documentElement.scrollWidth,'iw='+innerWidth,'topsw='+$('top').scrollWidth].join(' ')});
    console.log('layout',w,r);if(w===390){await p.screenshot({path:'v2-game.png'});await p.evaluate(()=>pauseMenu());await p.screenshot({path:'v2-pause.png'})}await p.close()}
  const p=await mk({width:390,height:844},SV);
  const out=await p.evaluate(async()=>{const o=[];
    // menu renders
    o.push('weekly:'+$('weekly').textContent.slice(0,90));o.push('daily:'+$('daily').textContent.slice(0,80));
    const D1=dailyDef(),W=weeklyDef();o.push('dailyDef '+D1.key+' mi'+D1.mi+' '+D1.list.map(x=>x.id)+' | weekly '+W.key+' mi'+W.mi+' '+W.list.map(x=>x.id));
    o.push('weekKeys '+[new Date(2026,11,18),new Date(2027,0,1),new Date(2027,0,4),new Date(2024,11,30)].map(weekKey));
    // play a daily to victory quickly
    newGame(D1.mi,{daily:D1});closeModal();G.gold=1e6;G.lives=500;
    const place=(k,n)=>{const R=rng(5);let c=0;for(let i=0;i<5000&&c<n;i++){const x=20+R()*920,y=20+R()*560;if(!canPlace(x,y))continue;let near=false;for(const pp of G.paths)for(const s of pp.seg)if(segDist(x,y,s)<80)near=true;if(!near)continue;const n0=G.towers.length;tryPlace(k,x,y);if(G.towers.length>n0){c++;const t=G.towers[G.towers.length-1];for(let j=0;j<4;j++)upgrade(t,0)}}};
    place('tesla',8);place('drill',6);place('pick',4);
    const opts1=draftOptions().map(r=>r.id).join();
    const run=(to)=>{while(G.wave<to&&!G.over){G.gold=1e6;startWave();let s=0;while(G.inWave&&!G.over&&s++<40000)update(1/30);if(G.wave<to)while(G.drafts>0){takeRelic(draftOptions()[0].id)}if(!$('modal').classList.contains('hidden')&&G.wave<to)closeModal()}};
    run(20);
    o.push('daily end: won='+G.won+' over='+G.over+' result='+JSON.stringify(G.result)+' key='+G.rkey+' modalHasCode='+!!document.querySelector('#modal [data-act^="rvcopy"]')+' streak='+save.dailyStreak+' sigbonus='+save.bonus);
    const code=mkCode(G.rkey,G.result);o.push('code '+code+' -> '+JSON.stringify(readCode('hey try this '+code+' ok')));
    o.push('tamper '+JSON.stringify(readCode(code.replace(/.\./,'A.')))+' junk '+readCode('DW-abc.12'));
    // XSS name
    save.name='<img src=x onerror=window.PWN=1>';const c2=mkCode(G.rkey,{w:20,c:499,t:60});save.name='Me';const r2=readCode(c2);addRival(r2);addRival(readCode(mkCode('shaft:x10',{w:3,c:0,t:99})));
    closeModal();G=null;openMenu();rivalsModal();
    o.push('rivals modal: boards='+document.querySelectorAll('#modal .rvb').length+' imgs='+document.querySelectorAll('#modal img').length+' PWN='+window.PWN+' text='+document.querySelector('#modal .rvb').textContent.slice(0,120));
    o.push('dailycard rivals: '+(($('daily').querySelector('.rvl')||{}).textContent||'none'));
    // rivalPlay x10 → allowed (depth 9 cleared on shaft)
    o.push('blocked by run in progress: '+(G===null));clearRun();rivalPlay('shaft:x10');o.push('rivalPlay x10: G='+(G?G.depth:'null'));
    // depth X to wave 30 → king spawns?
    G.gold=1e7;G.lives=1e6;place('tesla',10);place('drill',8);place('frost',4);
    const jam0=waveFor(9).filter(s=>s.t===JAM).length,king=waveFor(30).some(s=>s.t===KING);
    let buried=0;startWave();buried=G.towers.filter(t=>t.jammed>0).length;let s=0;while(G.inWave&&s++<40000)update(1/30);
    G.wave=29;G.paidWave=29;startWave();let sawShield=false,sawFrost=false,kingSeen=false;s=0;while(G.inWave&&!G.over&&s++<200000){update(1/30);for(const e of G.enemies){if(e.t===KING){kingSeen=true;if(e.shield>0)sawShield=true}if(e.frost&&!ET[e.t].boss)sawFrost=true}}
    render();
    o.push(`depthX: jam9=${jam0} kingInWave30=${king} buried=${buried} kingSeen=${kingSeen} eclipse=${sawShield} frostborn=${sawFrost} steps=${s} won=${G.won} ach.king=${!!save.ach.king} ach10=${!!save.ach.abyss10} depth=${save.depth.shaft} modal=${($('modal').textContent||'').slice(0,60)}`);
    closeModal();G=null;openMenu();
    // second wind
    newGame(0,{mode:'unf'});closeModal();G.wave=1;G.enemies.push(mkEnemy(4,0,G.paths[0].len-2,{}),mkEnemy(4,0,G.paths[0].len-6,{}),mkEnemy(4,0,G.paths[0].len-10,{}));G.inWave=true;G.spawnQ=[{at:99,t:0,mods:{}}];for(let i=0;i<20;i++)update(1/60);
    o.push('secondwind unf: over='+G.over+' lives='+G.lives+' inv='+(G.inv||0).toFixed(2));
    // unf rewind
    G.inWave=false;G.spawnQ=[];G.enemies=[];G.wave=0;saveRun();startWave();
    let r=loadRun();o.push('mid flag '+r.mid+' rew '+r.rew);G=null;newGame(r.mi,{resume:r});o.push('after 1st rewind: rew='+G.rew+' forfeit='+!!G.forfeit);startWave();r=loadRun();o.push('mid2 '+r.mid+' rew '+r.rew);G=null;newGame(r.mi,{resume:r});o.push('after 2nd: forfeit='+!!G.forfeit);
    await new Promise(z=>setTimeout(z,1500));o.push('forfeit over='+G.over+' run cleared='+(loadRun()===null)+' modal='+$('modal').textContent.slice(0,90));
    closeModal();G=null;openMenu();
    // boss CC: 3 glacial vents vs leviathan
    newGame(0,{mode:'delve'});closeModal();G.gold=1e6;const q=posAt(G.paths[0],400);let n=0;for(let dx=-60;dx<=60&&n<3;dx+=40)for(const dy of[-45,45]){if(n<3&&canPlace(q.x+dx,q.y+dy)){tryPlace('frost',q.x+dx,q.y+dy);const t=G.towers[G.towers.length-1];for(let j=0;j<4;j++)upgrade(t,0);upgrade(t,1);n++}}
    G.wave=1;G.inWave=true;G.spawnQ=[{at:9999,t:0,mods:{}}];const L=mkEnemy(8,0,330,{});L.hp=L.maxHp=1e9;G.enemies.push(L);let fr=0,tot=0;for(let i=0;i<60*60;i++){update(1/60);tot++;if(L.frozen>0)fr++}
    o.push(`bossCC: vents=${n} leviathan frozen ${(100*fr/tot).toFixed(0)}% of 60s, moved to d=${L.d.toFixed(0)} (from 330)`);
    G.over=true;G=null;openMenu();
    // backup round trip
    backupModal();const bk=$('bkOut').textContent;o.push('backup len '+bk.length+' reads='+(readBackup(bk).xp===save.xp)+' bad='+readBackup('DWS-abc'));closeModal();
    settingsModal();o.push('settings has backup='+!!document.querySelector('#modal [data-act="backup"]'));closeModal();
    award('shop');o.push('menu toast visible='+($('mtoast').children.length>0));
    return o});
  console.log(out.join('\n'));
  await p.evaluate(()=>{rivalsModal()});await p.screenshot({path:'v2-rivals.png'});
  await p.evaluate(()=>{closeModal();briefing(0)});await p.screenshot({path:'v2-brief.png'});
  await p.evaluate(()=>{closeModal()});await p.screenshot({path:'v2-menu.png',fullPage:false});
  console.log('ERRS',errs);await b.close();
})();
