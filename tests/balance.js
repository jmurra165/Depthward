// node tests/balance.js [mapIndex] — plays a fixed simple bot to wave 30 under different tree states and prints how it went.
const { chromium } = require('playwright');const path=require('path');
const mi=+(process.argv[2]||3);
const full=r=>{const n={};for(const b of ['e','a','c','h'])for(let i=1;i<=5;i++)n[b+i]=r;if(r===3)for(const m of ['m_eco','m_ars','m_cmd','m_lore'])n[m]=1;return n};
const CASES={empty:{},rankI:full(1),rankIII:full(3)};
(async()=>{const b=await chromium.launch();
 for(const [name,nodes] of Object.entries(CASES)){const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
  await p.addInitScript(s=>localStorage.setItem('depthward_save_v1',JSON.stringify(s)),{xp:60000,seen:true,tutDone:true,hero:'marlo',bonus:400,nodes,set:{low:true},logSeen:99,pzSeen:99});
  await p.goto('file://'+path.join(__dirname,'../public/index.html'));await p.waitForTimeout(300);
  const r=await p.evaluate((mi)=>{newGame(mi,{mode:'delve'});closeModal();const R=rng(7);const order=['pick','drill','tesla','frost','pick','drill','tesla','pick'];let oi=0;
   const spots=[];for(let i=0;i<4000&&spots.length<60;i++){const x=20+R()*920,y=20+R()*560;let near=false;for(const pp of G.paths)for(const s of pp.seg)if(segDist(x,y,s)<70)near=true;if(near)spots.push([x,y])}
   const spend=()=>{let guard=0;while(guard++<60){const nt=G.towers.filter(t=>t.type!=='hero').length;if(nt<12){const k=order[oi%order.length];if(curLevel()<TD[k].lvl){oi++;continue}const n0=G.towers.length;for(const [x,y] of spots){if(canPlace(x,y)){tryPlace(k,x,y);break}}if(G.towers.length>n0){oi++;continue}break}else{let done=false;for(const t of G.towers){if(t.type==='hero')continue;for(const pi of [0,1]){const g0=G.gold;upgrade(t,pi);if(G.gold<g0){done=true;break}}if(done)break}if(!done)break}}};
   let w=0;while(G.wave<30&&!G.over){spend();startWave();let s=0;while(G.inWave&&!G.over&&s++<60000)update(1/30);while(G.drafts>0)takeRelic(draftOptions()[0].id);if(!$('modal').classList.contains('hidden'))closeModal()}
   return {pz:G.pz,wave:G.wave,over:G.over,lives:Math.round(G.lives),max:G.maxLives,leaked:Math.round(G.leaked),towers:G.towers.length}},mi);
  console.log(name.padEnd(8),JSON.stringify(r));await p.close()}
 await b.close()})();
