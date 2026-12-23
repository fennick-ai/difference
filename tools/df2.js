const {chromium}=require('playwright');const fs=require('fs');
const D=process.env.HOME+'/site/sites/difference/';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://localhost:8791/index.html?skip=1');
// engine levels
for(let i=0;i<8;i++){
 const r=await p.evaluate(async i=>{__diff.go('set',i);__diff.speed(0);const lv=__diff.E.lv;const ord=lv.co.length-1;const ls=DIFF.leading(DIFF.mkTable(lv.co,lv.x0,ord+1),ord);__diff.setCols(ls);await __diff.runAll();return document.querySelector('#msg').textContent.slice(0,60)},i);
 console.log('set',i,r)}
// animated run for level 1 w/ default speed fast
let r=await p.evaluate(async()=>{__diff.go('set',7);__diff.speed(25);const lv=__diff.E.lv;const ls=DIFF.leading(DIFF.mkTable(lv.co,lv.x0,7),6);__diff.setCols(ls);const t=performance.now();await __diff.runAll();return [performance.now()-t,document.querySelector('#msg').textContent.slice(0,40)]});console.log('anim full',r);
// mis
for(let i=0;i<4;i++){r=await p.evaluate(i=>{__diff.go('mis',i);const lv=LEVELS.mis[i];for(const k in lv.errs)__misSet(+k,lv.truth[k]);return document.querySelector('#st').textContent.slice(0,70)},i);console.log('mis',i,r)}
// tab
for(let i=0;i<3;i++){r=await p.evaluate(i=>{__diff.go('tab',i);const lv=LEVELS.tab[i];const o={sin:[4,4],cos:[5,6],log:[4,6]}[lv.fun];__tab.S.order=o[0];__tab.S.guard=o[1];__tab.S.restarts=DIFF.greedy(lv.fun,o[0],o[1]);__tab.calc();return document.querySelector('#res').textContent.slice(0,120)},i);console.log('tab',i,r)}
// ae
const ref=JSON.parse(fs.readFileSync('/tmp/ref.json'));
for(let i=0;i<7;i++){r=await p.evaluate(([i,prog])=>{__diff.go('ae',i);__ae.prog=prog;__ae.runAll();return document.querySelector('#msg').textContent.slice(0,90)},[i,ref[i]]);console.log('ae',i,r)}
await p.screenshot({path:'/tmp/df_ae2.png'});
console.log(await p.evaluate(()=>JSON.stringify(__diff.stars())));
console.log(errs);await b.close()})();
