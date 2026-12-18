const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
 for(const vp of [{width:1440,height:900},{width:844,height:390},{width:375,height:667}]){
  const p=await b.newPage({viewport:vp});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);
  const r=await p.evaluate(()=>{const o=[];o.push('menu sw '+document.documentElement.scrollWidth+'/'+innerWidth);
   save.xp=300000;save.seen=true;openMenu();o.push('menu2 sw '+document.documentElement.scrollWidth);
   newGame(0,{mode:'delve',depth:10});closeModal();G.wave=29;G.paidWave=29;G.lives=1e6;G.inWave=true;G.spawnQ=[{at:1e6,t:0,mods:{}}];const K=mkEnemy(KING,0,100,{});G.enemies.push(K);let ec=0,jam=0;for(let i=0;i<60*25;i++){update(1/60);if(K.shield>0)ec++;}jam=G.enemies.filter(e=>e.t===JAM).length;render();
   o.push('king eclipse frames '+ec+' jammers '+jam+' d '+K.d.toFixed(0));
   const small=[...document.querySelectorAll('#top button')].filter(b=>b.offsetParent).map(b=>b.id+':'+Math.round(b.getBoundingClientRect().height));o.push('top '+small.join(' ')+' game sw '+document.documentElement.scrollWidth);
   fieldGuide();return o});
  console.log(vp.width,r.join(' | '));await p.screenshot({path:'fin-'+vp.width+'.png'});await p.close()}
 console.log('ERRS',errs);await b.close()})();
