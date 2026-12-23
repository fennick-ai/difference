const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8791/index.html?skip=1');
// real clicks on wheel: level 1 D2 units digit: need canvas coords
await p.evaluate(()=>__diff.go('set',0));
const cv=await p.$('#main canvas');const bb=await cv.boundingBox();const sc=bb.width/ (await cv.evaluate(c=>c.width));
// rows: n=3 (order2 +2 =4 cols => n=3). D1 row index r=n-1=2 ; D2 row r=1
const click=async(k,j,up)=>{const n=3,r=n-k;const x=110+(7-j)*46+20,cy=18+r*78+39-4;await p.mouse.click(bb.x+x*sc,bb.y+(cy+(up?-15:15))*sc)};
await click(2,0,true);await click(2,0,true);await click(1,0,true);
console.log(await p.evaluate(()=>JSON.stringify(__diff.E.cols)));
await p.evaluate(()=>{__diff.E.speed=900});
p.evaluate(()=>__diff.runAll());
await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/df_anim.png'});
await p.evaluate(()=>{__diff.go('set',7);__diff.speed(0);const lv=__diff.E.lv;__diff.setCols(DIFF.leading(DIFF.mkTable(lv.co,lv.x0,7),6));__diff.E.speed=500});
p.evaluate(()=>__diff.stepOnce());await p.waitForTimeout(200);
await p.evaluate(()=>__diff.stepOnce());
await p.waitForTimeout(1300);await p.screenshot({path:'/tmp/df_anim2.png'});
const ref=JSON.parse(fs.readFileSync('/tmp/ref.json'));
await p.evaluate(p=>{__diff.go('ae',5);__ae.prog=p},ref[5]);await p.click('#stp');await p.click('#stp');await p.click('#stp');await p.screenshot({path:'/tmp/df_ae3.png'});
await p.setViewportSize({width:390,height:800});await p.evaluate(()=>__diff.go('set',4));await p.waitForTimeout(300);await p.screenshot({path:'/tmp/df_phone.png',fullPage:true});
console.log(errs);await b.close()})();
