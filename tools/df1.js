const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://localhost:8791/index.html');await p.waitForTimeout(800);await p.screenshot({path:'/tmp/df_title.png'});
await p.click('#go');
await p.evaluate(()=>{__diff.speed(0)});
await p.evaluate(()=>__diff.setCols([0,1,2]));
await p.screenshot({path:'/tmp/df_set.png'});
await p.evaluate(async()=>{await __diff.runAll()});
await p.waitForTimeout(300);
await p.screenshot({path:'/tmp/df_run.png'});
for(const [t,i] of [['mis',1],['tab',0],['ae',2]]){await p.evaluate(([t,i])=>__diff.go(t,i),[t,i]);await p.waitForTimeout(300);await p.screenshot({path:'/tmp/df_'+t+'.png'})}
await p.setViewportSize({width:390,height:800});await p.evaluate(()=>__diff.go('set',0));await p.waitForTimeout(300);await p.screenshot({path:'/tmp/df_phone.png'});
console.log(errs);await b.close()})();
