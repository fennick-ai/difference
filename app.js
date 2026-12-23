(function(){
const C=DIFF,L=LEVELS,W=8;
const $=(s,r)=> (r||document).querySelector(s);
const el=(t,a,h)=>{const e=document.createElement(t);if(a)for(const k in a){if(k==='class')e.className=a[k];else e.setAttribute(k,a[k])}if(h!=null)e.innerHTML=h;return e};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let stars={};try{stars=JSON.parse(localStorage.getItem('difference.stars')||'{}')}catch(e){}
const saveStars=(key,n)=>{if((stars[key]||0)<n){stars[key]=n;try{localStorage.setItem('difference.stars',JSON.stringify(stars))}catch(e){}}};
const starStr=n=>'<span class="stz">'+[0,1,2].map(i=>'<i class="star'+(i<n?' on':'')+'"></i>').join('')+'</span>';
// ---- audio
let ac=null,muted=false;
function A(){if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}return ac}
function click(f,g,d){if(muted)return;const a=A();if(!a)return;const t=a.currentTime;const o=a.createOscillator(),v=a.createGain();o.type='square';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.5,t+d);v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v).connect(a.destination);o.start(t);o.stop(t+d)}
const tick=()=>click(900+Math.random()*200,.04,.03),thunk=()=>click(180,.08,.08);
function chime(){if(muted)return;const a=A();if(!a)return;[660,880,1320].forEach((f,i)=>{const t=a.currentTime+i*.12,o=a.createOscillator(),v=a.createGain();o.type='sine';o.frequency.value=f;v.gain.setValueAtTime(.12,t);v.gain.exponentialRampToValueAtTime(.0001,t+.7);o.connect(v).connect(a.destination);o.start(t);o.stop(t+.8)})}
// ---- engine drawing
const COLW=46,ROWH=78;
function digitsOf(cols){return cols.map(v=>C.digits(v,W))}
function drawEngine(cv,n,disp,o){
  o=o||{};const w=130+W*COLW+(o.read===false?10:190),h=30+(n+1)*ROWH;
  if(cv.width!==w)cv.width=w;if(cv.height!==h)cv.height=h;
  const g=cv.getContext('2d');g.clearRect(0,0,w,h);
  const bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#33200f');bg.addColorStop(1,'#1d130a');g.fillStyle=bg;g.fillRect(0,0,w,h);
  g.textAlign='center';g.textBaseline='middle';
  for(let k=n;k>=0;k--){
    const r=n-k,y=18+r*ROWH,cy=y+ROWH/2-4;
    const act=disp.act&&disp.act.includes(k);
    // rail
    g.fillStyle=act?'#5a431b':'#2a1a0c';g.fillRect(8,y+2,w-16,ROWH-8);g.strokeStyle='#6a4f22';g.strokeRect(8.5,y+2.5,w-17,ROWH-9);
    g.fillStyle='#e2b955';g.font='bold 20px Georgia,"DejaVu Sans","Segoe UI Symbol",sans-serif';g.textAlign='left';g.fillText('D'+k,20,cy-8);
    g.fillStyle='#a89570';g.font='11px Georgia,"DejaVu Sans","Segoe UI Symbol",sans-serif';g.fillText(k===n&&n>0?'constant':k===0?'printed':'',20,cy+12);
    g.textAlign='center';
    // arrow showing adding
    if(act){g.fillStyle='#e2b955';g.font='12px Georgia,"DejaVu Sans","Segoe UI Symbol",sans-serif,"DejaVu Sans","Segoe UI Symbol",sans-serif';g.fillText('▲ adds D'+(k+1),70,y+ROWH-12)}
    for(let j=0;j<W;j++){
      const x=110+(W-1-j)*COLW,wx=x+3,wy=cy-29,ww=COLW-8,wh=58;
      const grd=g.createLinearGradient(wx,0,wx+ww,0);grd.addColorStop(0,'#8a6a2c');grd.addColorStop(.5,'#e8c76a');grd.addColorStop(1,'#7a5a22');
      g.fillStyle=grd;rr(g,wx-3,wy-3,ww+6,wh+6,6);g.fill();
      g.fillStyle='#efe3c3';rr(g,wx,wy,ww,wh,3);g.fill();
      const a=disp.a[k][j],b=disp.b[k][j],d=(b-a+10)%10;const u=disp.u;const e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
      const pos=a+d*e;const fl=Math.floor(pos),fr=pos-fl;
      g.save();g.beginPath();g.rect(wx,wy,ww,wh);g.clip();
      for(let q=-2;q<=2;q++){const val=((fl+q)%10+10)%10;const yy=cy+(q-fr)*30;const dist=Math.abs(q-fr);g.fillStyle='rgba(30,18,6,'+Math.max(.08,1-dist*.55)+')';g.font=(dist<.6?'bold 30px':'22px')+' Georgia,"DejaVu Sans","Segoe UI Symbol",sans-serif';g.fillText(val,wx+ww/2,yy)}
      const sh=g.createLinearGradient(0,wy,0,wy+wh);sh.addColorStop(0,'rgba(0,0,0,.35)');sh.addColorStop(.3,'rgba(0,0,0,0)');sh.addColorStop(.7,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=sh;g.fillRect(wx,wy,ww,wh);
      g.restore();
      if(disp.f&&disp.f[k]&&disp.f[k][j]){g.fillStyle='#d4402a';g.beginPath();g.moveTo(wx+ww-2,wy+4);g.lineTo(wx+ww+7,wy+10);g.lineTo(wx+ww-2,wy+16);g.fill()}
      if(o.edit&&o.hover&&o.hover.k===k&&o.hover.j===j){g.fillStyle='#e2b955';g.font='12px Georgia,"DejaVu Sans","Segoe UI Symbol",sans-serif,"DejaVu Sans","Segoe UI Symbol",sans-serif';g.beginPath();g.moveTo(wx+ww/2-5,wy-4);g.lineTo(wx+ww/2+5,wy-4);g.lineTo(wx+ww/2,wy-11);g.fill();g.beginPath();g.moveTo(wx+ww/2-5,wy+wh+4);g.lineTo(wx+ww/2+5,wy+wh+4);g.lineTo(wx+ww/2,wy+wh+11);g.fill()}
    }
    if(o.read!==false){const v=C.num(disp.b[k]);g.textAlign='right';g.fillStyle='#f5d98a';g.font='15px ui-monospace,Menlo,monospace';const sv=C.sgn(v,W);g.fillText(String(sv),w-18,cy-5);g.fillStyle='#a89570';g.font='10px Georgia,"DejaVu Sans","Segoe UI Symbol",sans-serif';g.fillText(v>=C.mod(W)/2?'(complement)':'',w-18,cy+13);g.textAlign='center'}
  }
}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
// ---- app state
let tab='set',idx=0,E=null;
const lvlList=t=>t==='set'?L.set:t==='mis'?L.mis:t==='tab'?L.tab:t==='ae'?L.ae:[];
const TABS=[['set','Engine'],['mis','Proofs'],['tab','Tables'],['ae','Cards'],['sand','Sandbox']];
function nav(){
  const t=$('#tabs');t.innerHTML='';TABS.forEach(([k,n])=>{const b=el('button',{class:tab===k?'on':''},n);b.onclick=()=>go(k,0);t.appendChild(b)});
  const l=$('#lv');l.innerHTML='';lvlList(tab).forEach((lv,i)=>{const s=stars[tab+':'+lv.id]||0;const b=el('button',{class:i===idx?'on':'',title:lv.title},(i+1)+'<span class="st">'+(s?starStr(s):'&nbsp;')+'</span>');b.onclick=()=>go(tab,i);l.appendChild(b)});
}
function go(t,i){stopRun();tab=t;idx=i;nav();const m=$('#main');m.innerHTML='';
  if(t==='set'||t==='sand')viewEngine(m);else if(t==='mis')viewMis(m);else if(t==='tab')viewTab(m);else viewAE(m);
  try{history.replaceState(null,'','#'+t+(i||''))}catch(e){}}
let busy=false,stopFlag=false;function stopRun(){stopFlag=true;busy=false;E&&(E.dead=true)}
function msg(box,text,cls){box.className='msg '+(cls||'');box.innerHTML=text;box.hidden=!text}
// ================= ENGINE VIEW =================
function viewEngine(m){
  const sand=tab==='sand',lv=sand?null:L.set[idx];
  const order=lv?lv.co.length-1:6;const ncols=sand?7:(lv.hidden?7:Math.min(7,order+2));const n=ncols-1;
  E={n,cols:Array(7).fill(0),setup:null,r:0,printed:[],fails:0,usedAuto:false,solved:false,hover:null,disp:null,speed:230,lv,dead:false};
  const left=el('div',{class:'pane left'}),right=el('div',{class:'right'});m.append(left,right);
  const cv=el('canvas');left.appendChild(cv);E.cv=cv;
  const brief=el('div',{class:'pane brief'});right.appendChild(brief);
  brief.innerHTML=sand?'<h2>Sandbox</h2><p>Free wheels, seven columns. Click above or below a digit to turn it, double-click a row’s name to type a number (negative numbers become ten’s complement). The engine prints D0 each turn. Load a polynomial below to set up the differences for you.</p>':'<h2>'+(idx+1)+'. '+lv.title+'</h2><p>'+lv.brief+'</p>';
  const ws=el('div',{class:'pane'});right.appendChild(ws);
  if(!sand){
    const seq=C.mkTable(lv.co,lv.x0,lv.given);const t=C.diffTable(seq);const cols=Math.min(t.length,order+2);
    let h='<h3>Worksheet <span class="small">(first '+lv.given+' lines of the proof)</span></h3><table class="ws"><tr><th>x</th><th>f</th>';for(let k=1;k<cols;k++)h+='<th>Δ'+k+'</th>';h+='</tr>';
    for(let i=0;i<seq.length;i++){h+='<tr><td>'+(lv.x0+i)+'</td>';for(let k=0;k<cols;k++){const v=t[k][i];if(v===undefined){h+='<td class="hole"></td>';continue}const cst=t[k].length>=2&&t[k].every(x=>x===t[k][0]);h+='<td class="'+(i===0?'lead ':'')+(cst?'const':'')+'">'+v+'</td>'}h+='</tr>'}
    h+='</table><div class="small" style="margin-top:4px">Brass cells are the first entry of each column — the wheel settings if the engine starts at the first line. Green = constant.</div><div class="bar"><button class="btn alt" id="auto">Auto-set wheels (loses 3rd star)</button><button class="btn alt" id="hintb">Hint</button></div><div class="small" id="hint" hidden>'+lv.hint+'</div>';
    ws.innerHTML=h;
    $('#auto',ws).onclick=()=>{if(E.r)resetRun();const co=C.leading(C.mkTable(lv.co,lv.x0,order+1),order);E.cols=Array(7).fill(0);co.forEach((v,k)=>E.cols[k]=C.enc(v,W));E.usedAuto=true;E.setup=null;refresh();say('Wheels set from the differences.','')};
    $('#hintb',ws).onclick=()=>{$('#hint',ws).hidden=false};
  }else{
    ws.innerHTML='<h3>Load a polynomial</h3><div class="small">Coefficients c0 c1 c2 … of f(x)=c0+c1x+c2x²…, first x:</div><div class="bar"><input id="co" value="0 0 1" size="12" style="background:#150d07;color:#f5d98a;border:1px solid #6a4f22"><input id="x0" value="0" size="4" style="background:#150d07;color:#f5d98a;border:1px solid #6a4f22"><button class="btn alt" id="ld">Set wheels</button></div>';
    $('#ld',ws).onclick=()=>{const co=$('#co',ws).value.trim().split(/[\s,]+/).map(Number).filter(x=>!isNaN(x));const x0=+$('#x0',ws).value||0;if(co.length>7||!co.length)return;resetRun();const ord=co.length-1;const ls=C.leading(C.mkTable(co,x0,ord+1),ord);E.cols=Array(7).fill(0);ls.forEach((v,k)=>E.cols[k]=C.enc(v,W));E.setup=null;refresh()};
  }
  const ctl=el('div',{class:'pane'});right.appendChild(ctl);
  ctl.innerHTML='<div class="bar"><button class="btn" id="run">Run</button><button class="btn alt" id="step">Turn once</button><button class="btn alt" id="reset">Reset</button><button class="btn alt" id="clr">Clear wheels</button><label class="small">speed <input type="range" id="spd" min="0" max="3" value="1" style="width:70px"></label></div><div class="msg" id="msg" hidden></div><h3 style="margin-top:10px">Printed tape</h3><div class="tape" id="tape">(nothing printed yet)</div>';
  E.msgBox=$('#msg',ctl);E.tape=$('#tape',ctl);
  $('#run',ctl).onclick=()=>runAll();$('#step',ctl).onclick=()=>stepOnce();$('#reset',ctl).onclick=()=>{resetRun();refresh()};
  $('#clr',ctl).onclick=()=>{if(busy)return;resetRun();E.cols=Array(7).fill(0);refresh()};
  $('#spd',ctl).oninput=e=>{E.speed=[0,230,90,25][e.target.value]};E.speed=230;
  E.edit=()=>!busy&&E.r===0;
  // interaction
  const pos=ev=>{const rc=cv.getBoundingClientRect(),sx=cv.width/rc.width;const x=(ev.clientX-rc.left)*sx,y=(ev.clientY-rc.top)*sx;const r=Math.floor((y-18)/ROWH);if(r<0||r>n)return null;const k=n-r;const j=W-1-Math.floor((x-110)/COLW);if(j<0||j>=W)return{k,j:null,x,y};const cy=18+r*ROWH+ROWH/2-4;return{k,j,up:y<cy}};
  cv.onmousemove=ev=>{const p=pos(ev);E.hover=p&&p.j!=null?p:null;paint()};cv.onmouseleave=()=>{E.hover=null;paint()};
  const bump=(p,dlt)=>{if(!E.edit())return;const d=C.digits(E.cols[p.k],W);d[p.j]=(d[p.j]+dlt+10)%10;E.cols[p.k]=C.num(d);E.setup=null;refresh();tick()};
  cv.onclick=ev=>{const p=pos(ev);if(!p||p.j==null)return;bump(p,p.up?1:-1)};
  cv.onwheel=ev=>{const p=pos(ev);if(!p||p.j==null||!E.edit())return;ev.preventDefault();bump(p,ev.deltaY<0?1:-1)};
  cv.ondblclick=ev=>{const p=pos(ev);if(!p||!E.edit())return;if(p.j!=null&&p.x>110)return;const s=prompt('Set D'+p.k+' to (negative numbers allowed):',String(C.sgn(E.cols[p.k],W)));if(s==null)return;const v=parseInt(s,10);if(isNaN(v))return;E.cols[p.k]=C.enc(v,W);E.setup=null;refresh()};
  refresh();
  if(!sand)say('Set the wheels, then press Run.','');
}
function say(t,c){if(E&&E.msgBox)msg(E.msgBox,t,c)}
function refresh(){E.disp={a:digitsOf(E.cols),b:digitsOf(E.cols),u:1,f:null,act:null};paint()}
function paint(){if(E&&E.cv)drawEngine(E.cv,E.n,E.disp,{edit:E.edit&&E.edit(),hover:E.hover})}
function resetRun(){if(E.setup){E.cols=E.setup.slice();E.setup=null}E.r=0;E.printed=[];E.tape.innerHTML='(nothing printed yet)';E.solved=false;busy=false;stopFlag=false;say(E.lv?'Wheels back where you set them.':'','')}
async function animTurn(){
  const fr=C.frames(E.cols.slice(0,E.n+1),E.n,W);const nc=C.turn(E.cols.slice(0,E.n+1),E.n,W);
  let prev=digitsOf(E.cols.slice(0,E.n+1));
  for(const f of fr){
    if(E.dead||stopFlag)break;
    E.disp={a:prev,b:f.d,u:0,f:f.f,act:f.act};
    if(E.speed>0){const t0=performance.now();const dur=E.speed;let tk=false;await new Promise(res=>{const loop=t=>{const u=Math.min(1,(t-t0)/dur);E.disp.u=u;paint();if(!tk&&u>.2){tk=true;f.f.some(r=>r.some(x=>x))?thunk():tick()}if(u<1&&!E.dead)requestAnimationFrame(loop);else res()};requestAnimationFrame(loop)})}
    else{E.disp.u=1;paint()}
    prev=f.d.map(r=>r.slice());
  }
  for(let k=0;k<=E.n;k++)E.cols[k]=nc[k];
  E.disp={a:digitsOf(E.cols),b:digitsOf(E.cols),u:1,f:null,act:null};paint();
}
function printRow(){
  const lv=E.lv;if(!E.setup)E.setup=E.cols.slice();
  const v=E.cols[0],sv=C.sgn(v,W);let ok=true,cls='';
  const x=lv?lv.x0+E.r:E.r;
  let line='<span class="exp">'+String(x).padStart(5)+'</span>  '+String(sv).padStart(10);
  if(lv){const ex=lv.f(x);ok=C.enc(ex,W)===v;line+=ok?'  <span class="ok">ok</span>':'  <span class="no">WRONG, expected '+ex+'</span>'}
  if(E.r===0)E.tape.innerHTML='';
  E.tape.insertAdjacentHTML('beforeend','<div>'+line.replace(/ /g,'&nbsp;')+'</div>');E.tape.scrollTop=1e9;
  E.printed.push(sv);E.r++;return ok;
}
async function stepOnce(){
  if(busy)return;busy=true;stopFlag=false;E.dead=false;
  const ok=printRow();
  if(!E.lv||ok){if(!(E.lv&&E.r>=E.lv.rows)){await animTurn()}}
  busy=false;afterRow(ok);
}
function afterRow(ok){
  const lv=E.lv;if(!lv)return;
  if(!ok){E.fails++;say('Row '+E.r+' is wrong. Every wheel has to be right: a wrong figure in D<sub>k</sub> reaches the printed column after k turns. Reset and look again.','bad');return 'stop'}
  if(E.r>=lv.rows&&!E.solved){E.solved=true;let s=1;if(E.fails===0)s=2;if(E.fails===0&&!E.usedAuto)s=3;saveStars('set:'+lv.id,s);nav();chime();
    say('Printed '+lv.rows+' lines, every one right. <span class="stars">'+starStr(s)+'</span>'+(s<3?'<div class="small">'+(E.usedAuto?'Setting the wheels yourself earns the third star. ':'')+(E.fails?'A clean first run earns the second.':'')+'</div>':'')+(idx<L.set.length-1?'<div class="bar"><button class="btn" id="nx">Next table →</button></div>':''),'good');
    const nx=$('#nx');if(nx)nx.onclick=()=>go('set',idx+1)}
}
async function runAll(){
  if(busy)return;if(E.r>0&&E.solved)resetRun();
  busy=true;stopFlag=false;E.dead=false;const lim=E.lv?E.lv.rows:40;
  while(!stopFlag&&!E.dead&&E.r<lim){
    const ok=printRow();
    if(E.lv&&!ok){busy=false;afterRow(ok);return}
    if(!(E.lv&&E.r>=lim))await animTurn();
    if(E.lv&&E.r>=lim){busy=false;afterRow(true);return}
  }
  busy=false;
}
// ================= MISPRINTS =================
function viewMis(m){
  const lv=L.mis[idx];const left=el('div',{class:'pane left'}),right=el('div',{class:'right'});m.append(left,right);
  const vals=lv.printed.slice();let edits=0;let solved=false;
  const ncol=lv.order+1;
  right.innerHTML='';
  const br=el('div',{class:'pane brief'},'<h2>'+(idx+1)+'. '+lv.title+'</h2><p>'+lv.brief+'</p><p class="small">This table is the values of a polynomial of order '+lv.order+'. Differences go up to order '+(lv.order+1)+': a clean table has the last column all zero.</p>');
  const st=el('div',{class:'pane'},'<div class="msg" id="st"></div><div class="bar"><button class="btn alt" id="rs">Restore as printed</button></div>');
  right.append(br,st);
  const wrap=el('div',{style:'overflow:auto;max-height:78vh'});left.appendChild(wrap);
  const inputs=[];
  let h='<table class="ws"><thead><tr><th>x</th><th>printed f(x)</th>';for(let k=1;k<=ncol;k++)h+='<th>Δ'+k+'</th>';h+='</tr></thead><tbody id="tb"></tbody></table>';wrap.innerHTML=h;
  const tb=$('#tb',wrap);
  for(let i=0;i<vals.length;i++){const tr=el('tr');tr.appendChild(el('td',null,String(lv.x0+i)));const td=el('td');const inp=el('input',{value:vals[i],'data-i':i});inp.addEventListener('change',()=>{const v=parseInt(inp.value,10);if(isNaN(v)){inp.value=vals[i];return}if(v!==vals[i]){vals[i]=v;edits++}recalc()});td.appendChild(inp);tr.appendChild(td);inputs.push(inp);for(let k=1;k<=ncol;k++)tr.appendChild(el('td'));tb.appendChild(tr)}
  function recalc(){
    const t=C.diffTable(vals,ncol);const rows=tb.children;
    for(let i=0;i<vals.length;i++){inputs[i].className=vals[i]!==lv.printed[i]?'edited':'';for(let k=1;k<=ncol;k++){const c=rows[i].children[k+1];const v=t[k]&&t[k][i];c.className='';if(v===undefined){c.textContent='';c.className='hole';continue}c.textContent=v;if(k===lv.order){/*top order should be constant*/}}}
    // colour: top-order column deviations from mode
    const top=t[lv.order];const cnt={};top.forEach(v=>cnt[v]=(cnt[v]||0)+1);let mode=top[0],mc=0;for(const v in cnt)if(cnt[v]>mc){mc=cnt[v];mode=+v}
    top.forEach((v,i)=>{if(v!==mode)rows[i].children[lv.order+1].className='bad'});
    const nxt=t[ncol];if(nxt)nxt.forEach((v,i)=>{if(v!==0)rows[i].children[ncol+1].className='bad'});
    const clean=top.every(v=>v===top[0])&&(!nxt||nxt.every(v=>v===0));
    const right_=vals.every((v,i)=>v===lv.truth[i]);
    const bx=$('#st',st);
    if(right_){if(!solved){solved=true;const nerr=Object.keys(lv.errs).length;const s=edits<=nerr?3:edits<=nerr+2?2:1;saveStars('mis:'+lv.id,s);nav();chime();
        msg(bx,'Clean: every difference of order '+lv.order+' is constant. <span class="stars">'+starStr(s)+'</span> <div class="small">'+edits+' edits for '+nerr+' error'+(nerr>1?'s':'')+'.</div>'+(idx<L.mis.length-1?'<div class="bar"><button class="btn" id="nx">Next proof →</button></div>':''),'good');const nx=$('#nx');if(nx)nx.onclick=()=>go('mis',idx+1)}}
    else{solved=false;msg(bx,clean?'The differences are clean, but not the table you started from: you changed good figures too. Edits: '+edits:'The order-'+lv.order+' differences are not constant. Edits so far: '+edits,clean?'bad':'')}
  }
  $('#rs',st).onclick=()=>{vals.splice(0,vals.length,...lv.printed);inputs.forEach((x,i)=>x.value=vals[i]);edits=0;solved=false;recalc()};
  recalc();
  window.__misSet=(i,v)=>{inputs[i].value=v;inputs[i].dispatchEvent(new Event('change'))};
}
// ================= TABLES =================
function viewTab(m){
  const lv=L.tab[idx],F=C.FUNS[lv.fun],n=F.x1-F.x0+1;
  const left=el('div',{class:'pane left'}),right=el('div',{class:'right'});m.append(left,right);
  const S={order:3,guard:0,restarts:[],auto:false};
  left.innerHTML='<canvas id="ch" width="800" height="300"></canvas><div class="bar"><label>Order <select id="ord">'+[1,2,3,4,5,6].map(o=>'<option'+(o===3?' selected':'')+'>'+o+'</option>').join('')+'</select></label><label>Guard digits <input type="range" id="gd" min="0" max="6" value="0" style="width:120px"> <b id="gv">0</b></label><button class="btn alt" id="clr">Clear restarts</button><button class="btn alt" id="aut">Auto-restart (loses 3rd star)</button></div><div class="small" style="margin-top:6px">Click the chart to add or remove a restart. Each bar is a printed line: grey is right, red is wrong; the faint line is the engine’s drift from the true value in units of the last printed digit.</div>';
  right.innerHTML='<div class="pane brief"><h2>'+(idx+1)+'. '+lv.title+'</h2><p>'+lv.brief+'</p><p class="small">'+F.name+', '+F.dec+' decimals. Engine has '+C.WL+' wheels per column. Par: '+lv.par+' hand-computed seed numbers (a restart costs order + 1 of them).</p></div><div class="pane"><div class="msg" id="res"></div></div>';
  const cv=$('#ch',left);let T=null,solved=false;
  function calc(){T=C.tabulate(lv.fun,S.order,S.guard,S.restarts);draw();
    const cost=T.seedCost;const b=$('#res',right);
    let t='<b>'+T.starts.length+'</b> segment'+(T.starts.length>1?'s':'')+' × '+(S.order+1)+' = <b>'+cost+'</b> seeds (par '+lv.par+'). Wrong figures: <b>'+T.bad+'</b> of '+n+'.';
    if(T.bad===0){let s=cost<=lv.par?(S.auto?2:3):cost<=Math.ceil(lv.par*1.35)?2:1;if(!solved||true){solved=true;saveStars('tab:'+lv.id,s);nav()}
      t+='<br>Every figure is right. <span class="stars">'+starStr(s)+'</span>'+(idx<L.tab.length-1?'<div class="bar"><button class="btn" id="nx">Next table →</button></div>':'');msg(b,t,'good');const nx=$('#nx',b);if(nx)nx.onclick=()=>go('tab',idx+1)}
    else{const w=T.wrong.slice(0,6).map(i=>F.x0+i).join(', ');msg(b,t+'<div class="small">First wrong at x = '+w+(T.wrong.length>6?' …':'')+'</div>','')}
  }
  function draw(){const g=cv.getContext('2d'),w=cv.width,h=cv.height;g.fillStyle='#1d130a';g.fillRect(0,0,w,h);const mx=36,pw=w-mx-8,bw=Math.max(1,pw/n);const mid=h/2;
    g.strokeStyle='#4a3315';g.beginPath();g.moveTo(mx,mid);g.lineTo(w-8,mid);g.stroke();g.fillStyle='#a89570';g.font='11px Georgia,"DejaVu Sans","Segoe UI Symbol",sans-serif';g.textAlign='right';g.fillText('+1',mx-4,mid-h*.3);g.fillText('0',mx-4,mid);g.fillText('−1',mx-4,mid+h*.3);
    for(const r of T.starts){if(r>0){g.strokeStyle='#e2b955';g.beginPath();g.moveTo(mx+r*bw,6);g.lineTo(mx+r*bw,h-16);g.stroke()}}
    for(let i=0;i<n;i++){const x=mx+i*bw;g.fillStyle=T.err[i]?'#d4402a':'#4a3d2a';const e=Math.max(-3,Math.min(3,T.err[i]));const hh=T.err[i]?Math.max(6,Math.abs(e)*h*.15):3;g.fillRect(x,e>=0?mid-hh:mid,Math.max(1,bw-.5),hh)}
    g.strokeStyle='rgba(226,185,85,.5)';g.beginPath();T.dev.forEach((d,i)=>{const y=mid-Math.max(-1.6,Math.min(1.6,d))*h*.3;i?g.lineTo(mx+i*bw+bw/2,y):g.moveTo(mx+bw/2,y)});g.stroke();
    g.fillStyle='#a89570';g.textAlign='center';for(let q=0;q<=4;q++){const i=Math.round(q*(n-1)/4);g.fillText(F.x0+i,mx+i*bw+bw/2,h-3)}}
  $('#ord',left).onchange=e=>{S.order=+e.target.value;S.auto=S.auto;calc()};
  $('#gd',left).oninput=e=>{S.guard=+e.target.value;$('#gv',left).textContent=S.guard;calc()};
  $('#clr',left).onclick=()=>{S.restarts=[];S.auto=false;calc()};
  $('#aut',left).onclick=()=>{S.restarts=C.greedy(lv.fun,S.order,S.guard);S.auto=true;calc()};
  cv.onclick=ev=>{const rc=cv.getBoundingClientRect(),sx=cv.width/rc.width;const x=(ev.clientX-rc.left)*sx;const bw=(cv.width-44)/n;const i=Math.round((x-36)/bw);if(i<=0||i>=n)return;const j=S.restarts.indexOf(i);if(j>=0)S.restarts.splice(j,1);else S.restarts.push(i);calc()};
  calc();
  window.__tab={S,calc,get T(){return T}};
}
// ================= CARDS =================
function viewAE(m){
  const lv=L.ae[idx];const left=el('div',{class:'pane left cards'}),right=el('div',{class:'right'});m.append(left,right);
  const key='difference.prog.'+lv.id;let prog=[];try{prog=JSON.parse(localStorage.getItem(key)||'[]')}catch(e){}
  let mach=null,curTest=0,solved=false;
  right.innerHTML='<div class="pane brief"><h2>'+(idx+1)+'. '+lv.title+'</h2><p>'+lv.brief+'</p><p class="small">Cards: <b>+ − × ÷</b> V[c] ← V[a] op V[b] (÷ is whole-number division). <b>=</b> copies. <b>SET</b> puts a number in a column. <b>BACK</b>: if V[a] ≠ 0, go back b cards (b=1 repeats the card before). Unset columns start at 0.</p></div><div class="pane"><h3>Store</h3><div id="store" style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px"></div><div class="bar"><select id="tsel"></select><button class="btn alt" id="stp">Step</button><button class="btn alt" id="rst">Restart</button><button class="btn" id="runall">Run all tests</button></div><div class="msg" id="msg" hidden></div><div class="tests" id="tests"></div></div>';
  left.innerHTML='<h3>Card chain <span class="small">(read from the top)</span></h3><div id="rows"></div><div class="bar"><button class="btn alt" id="add">+ Add card</button><button class="btn alt" id="clr">Clear</button><span class="small" id="cnt"></span></div>';
  const vsel=(v,cb,t)=>{const s=el('select',null,Array.from({length:10},(_,i)=>'<option value="'+i+'"'+(i===v?' selected':'')+'>V'+i+'</option>').join(''));s.onchange=()=>cb(+s.value);if(t)s.title=t;return s};
  function save(){try{localStorage.setItem(key,JSON.stringify(prog))}catch(e){}}
  function rows(){
    const R=$('#rows',left);R.innerHTML='';
    prog.forEach((c,i)=>{const r=el('div',{class:'row'+(mach&&mach.last===i?' cur':'')});r.appendChild(el('span',{class:'n'},String(i+1)));
      const os=el('select',null,['+','-','×','÷','=','SET','BACK'].map(o=>'<option'+(o===c.op?' selected':'')+'>'+o+'</option>').join(''));os.onchange=()=>{c.op=os.value;if(c.op==='SET'&&c.a==null)c.a=0;if(c.op==='BACK'&&!(c.b>0))c.b=1;save();rows()};r.appendChild(os);
      const T=(s)=>r.appendChild(el('span',{class:'small'},s));
      if(['+','-','×','÷'].includes(c.op)){r.appendChild(vsel(c.c,v=>{c.c=v;save()}));T('←');r.appendChild(vsel(c.a,v=>{c.a=v;save()}));T(c.op);r.appendChild(vsel(c.b,v=>{c.b=v;save()}))}
      else if(c.op==='='){r.appendChild(vsel(c.c,v=>{c.c=v;save()}));T('←');r.appendChild(vsel(c.a,v=>{c.a=v;save()}))}
      else if(c.op==='SET'){r.appendChild(vsel(c.c,v=>{c.c=v;save()}));T('←');const ni=el('input',{type:'number',value:c.a});ni.onchange=()=>{c.a=parseInt(ni.value,10)||0;save()};r.appendChild(ni)}
      else{T('if');r.appendChild(vsel(c.a,v=>{c.a=v;save()}));T('≠ 0, back');const ni=el('input',{type:'number',value:c.b,min:1});ni.onchange=()=>{c.b=Math.max(1,parseInt(ni.value,10)||1);save()};r.appendChild(ni)}
      const mk=(t,f,ti)=>{const b=el('button',{title:ti},t);b.onclick=f;r.appendChild(b)};
      mk('↑',()=>{if(i>0){[prog[i-1],prog[i]]=[prog[i],prog[i-1]];save();rows()}},'up');mk('↓',()=>{if(i<prog.length-1){[prog[i+1],prog[i]]=[prog[i],prog[i+1]];save();rows()}},'down');mk('dup',()=>{prog.splice(i+1,0,{...c});save();rows()},'duplicate');mk('del',()=>{prog.splice(i,1);save();rows()},'delete');
      R.appendChild(r)});
    $('#cnt',left).textContent=prog.length+' cards (par '+lv.par.cards+')';
  }
  function store(){const S=$('#store',right);S.innerHTML='';for(let i=0;i<10;i++){const v=mach?mach.V[i]:(lv.tests[curTest][i]!=null?BigInt(lv.tests[curTest][i]):0n);const s=String(v);const d=el('div',{style:'background:'+(mach&&mach.wrote===i?'#5a431b':'#150d07')+';border:1px solid '+(i===lv.out?'#e2b955':'#4a3315')+';padding:3px 5px;font:12px ui-monospace,Menlo,monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'},'<span style="color:#a89570">V'+i+(i===lv.out?' out':'')+'</span> '+(s.length>14?s.slice(0,12)+'…':s));d.title=s;S.appendChild(d)}}
  const tsel=$('#tsel',right);lv.tests.forEach((t,i)=>tsel.appendChild(el('option',{value:i},'test '+(i+1)+': '+t.join(', '))));tsel.onchange=()=>{curTest=+tsel.value;mach=null;rows();store()};
  $('#stp',right).onclick=()=>{if(!mach||mach.done&&mach.err===null&&mach.pc>=prog.length){mach=C.AE.make(prog,lv.tests[curTest])}mach.step();rows();store();if(mach.err)msg($('#msg',right),mach.err,'bad');else msg($('#msg',right),mach.done?'Chain finished after '+mach.steps+' cards. V'+lv.out+' = '+mach.V[lv.out]+' (should be '+lv.f(lv.tests[curTest])+').':'', 'good' )};
  $('#rst',right).onclick=()=>{mach=null;rows();store();msg($('#msg',right),'')};
  $('#add',left).onclick=()=>{if(prog.length>=40)return;prog.push({op:'+',a:0,b:0,c:0});save();rows()};
  $('#clr',left).onclick=()=>{prog=[];save();mach=null;rows()};
  function runAll(){
    const T=$('#tests',right);T.innerHTML='';let ok=true,ms=0;
    lv.tests.forEach(t=>{const r=C.AE.run(prog,t);const want=BigInt(lv.f(t));const got=r.V[lv.out];const p=!r.err&&got===want;if(!p)ok=false;ms=Math.max(ms,r.steps);
      T.appendChild(el('div',{class:p?'p':'f'},(p?'pass ':'FAIL ')+'['+t.join(', ')+'] → V'+lv.out+' = '+(r.err?r.err:String(got).slice(0,24))+(p?'':' (want '+want+')')+' · '+r.steps+' cards'))});
    const b=$('#msg',right);
    if(ok&&prog.length){let s=1;if(prog.length<=lv.par.cards)s=2;if(prog.length<=lv.par.cards&&ms<=lv.par.steps)s=3;saveStars('ae:'+lv.id,s);nav();chime();
      msg(b,'All '+lv.tests.length+' tests pass with '+prog.length+' cards, at most '+ms+' cards worked. <span class="stars">'+starStr(s)+'</span><div class="small">Two stars need ≤ '+lv.par.cards+' cards; three also need ≤ '+lv.par.steps+' steps on the longest test.</div>'+(idx<L.ae.length-1?'<div class="bar"><button class="btn" id="nx">Next program →</button></div>':''),'good');const nx=$('#nx',b);if(nx)nx.onclick=()=>go('ae',idx+1)}
    else msg(b,prog.length?'Not yet: some tests fail.':'The chain is empty.','bad');
  }
  $('#runall',right).onclick=runAll;
  rows();store();
  window.__ae={lv,get prog(){return prog},set prog(v){prog=v;save();rows()},runAll};
}
// ================= title / about =================
function titleAnim(){
  const cv=$('#tcv'),g=cv.getContext('2d');let cols=[0,1,2,0],t0=performance.now(),prev=digitsOf(cols),next=prev,last=0;
  const nn=2;let alive=true;
  (function loop(t){if(!alive||$('#title').hidden)return;
    const el_=t-t0;const cyc=Math.floor(el_/1100);if(cyc!==last){last=cyc;prev=digitsOf(cols.concat([0]).slice(0,nn+1).map(v=>v));cols=C.turn(cols,nn,W);next=digitsOf(cols)}
    const u=Math.min(1,(el_%1100)/500);
    // reuse drawing at smaller scale
    const tmp=document.createElement('canvas');drawEngine(tmp,nn,{a:prev.slice(0,nn+1),b:next.slice(0,nn+1),u,f:null,act:null},{read:false});
    cv.width=tmp.width;cv.height=tmp.height;g.drawImage(tmp,0,0);cv.style.width='100%';
    requestAnimationFrame(loop)})(t0);
}
$('#go').onclick=()=>{$('#title').hidden=true;A();};
$('#aboutb').onclick=()=>$('#about').hidden=false;$('#aboutx').onclick=()=>$('#about').hidden=true;
$('#mute').onclick=()=>{muted=!muted;$('#mute').style.opacity=muted?.4:1};
const h=(location.hash||'').slice(1);const hm=h.match(/^(set|mis|tab|ae|sand)(\d*)$/);
if(location.search.includes('skip=1')||hm)$('#title').hidden=true;else titleAnim();
go(hm?hm[1]:'set',hm&&hm[2]?+hm[2]:0);
window.__diff={go,get E(){return E},get tab(){return tab},get idx(){return idx},stepOnce,runAll,setCols:a=>{E.cols=Array(7).fill(0);a.forEach((v,k)=>E.cols[k]=C.enc(v,W));E.setup=null;refresh()},get busy(){return busy},speed:v=>{E.speed=v},stars:()=>stars};
})();
