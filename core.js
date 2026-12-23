// Difference — core: wheel arithmetic, difference engine, tabulation lab, analytical engine
(function(root){
const C={};
C.W=8;
C.mod=W=>Math.pow(10,W||C.W);
C.sgn=(v,W)=>{const M=C.mod(W);return v>=M/2?v-M:v};
C.enc=(v,W)=>{const M=C.mod(W);return((v%M)+M)%M};
C.digits=(v,W)=>{W=W||C.W;const d=[];for(let j=0;j<W;j++){d.push(v%10);v=Math.floor(v/10)}return d};
C.num=d=>{let v=0;for(let j=d.length-1;j>=0;j--)v=v*10+d[j];return v};
// forward differences of a sequence: returns table rows [seq, d1, d2...]
C.diffTable=(seq,maxOrd)=>{const rows=[seq.slice()];let cur=seq;for(let k=1;k<=(maxOrd||seq.length-1);k++){if(cur.length<2)break;const nx=[];for(let i=0;i<cur.length-1;i++)nx.push(cur[i+1]-cur[i]);rows.push(nx);cur=nx}return rows};
C.order=(seq)=>{const t=C.diffTable(seq);for(let k=0;k<t.length;k++){if(t[k].length>=2&&t[k].every(x=>x===t[k][0]))return k}return -1};
C.leading=(seq,n)=>{const t=C.diffTable(seq,n);const out=[];for(let k=0;k<=n;k++)out.push(t[k]?t[k][0]:0);return out};
// Engine: cols[k]=integer value mod 10^W, k=0..n (Dn constant). One turn: D_k += D_{k+1} simultaneously.
C.turn=(cols,n,W)=>{const M=C.mod(W);const o=cols.slice();for(let k=0;k<n;k++)o[k]=(cols[k]+cols[k+1])%M;return o};
// Frames for animation of one turn, digit matrix mats[k]=digits array; returns list of {mat, flags, phase, active}
C.frames=(cols,n,W)=>{
  W=W||C.W;const M=cols.map(v=>C.digits(v,W));const fr=[];
  const snap=(ph,fl,act)=>fr.push({d:M.map(r=>r.slice()),f:fl.map(r=>r.slice()),ph,act:act.slice()});
  const none=()=>M.map(()=>new Array(W).fill(0));
  const old=M.map(r=>r.slice());
  for(const ph of [0,1]){
    const act=[];for(let k=ph;k<n;k+=2)act.push(k);
    if(!act.length)continue;
    const fl=none();
    for(const k of act){for(let j=0;j<W;j++){const s=M[k][j]+old[k+1][j];if(s>=10){fl[k][j]=1;M[k][j]=s-10}else M[k][j]=s}}
    snap(ph,fl,act);
    let guard=0;
    while(guard++<W+2){let any=false;const nf=none();
      for(const k of act)for(let j=0;j<W;j++)if(fl[k][j]){any=true;fl[k][j]=0;if(j+1<W){M[k][j+1]++;if(M[k][j+1]>=10){M[k][j+1]=0;nf[k][j+1]=1}}}
      if(!any)break;for(const k of act)for(let j=0;j<W;j++)fl[k][j]=nf[k][j];snap(ph,fl,act)}
    // after phase B uses values from before the turn for odd columns' sources? sources are taken from `old` (simultaneous)
    // keep old for non-active columns consistent for the next phase's source (simultaneous semantic)
    for(let k=0;k<=n;k++)if(!act.includes(k)){}
  }
  return fr;
};
// ---- Tabulation lab ----
C.FUNS={
 sin:{name:'sin x° (x = 0…90)',x0:0,x1:90,dec:5,f:x=>Math.sin(x*Math.PI/180),lab:'sin'},
 cos:{name:'cos x° (x = 0…90)',x0:0,x1:90,dec:5,f:x=>Math.cos(x*Math.PI/180),lab:'cos'},
 log:{name:'log10 x (x = 100…400)',x0:100,x1:400,dec:4,f:x=>Math.log10(x),lab:'log'},
};
C.WL=12; // lab wheels
C.tabulate=(fun,order,guard,restarts)=>{
  const F=C.FUNS[fun],S=Math.pow(10,F.dec+guard),M=C.mod(C.WL);
  const n=F.x1-F.x0+1;const exact=[],ex=[];for(let i=0;i<n;i++){const v=F.f(F.x0+i);ex.push(v*S);exact.push(Math.round(v*Math.pow(10,F.dec)))}
  const starts=[0].concat(restarts.filter(r=>r>0&&r<n).sort((a,b)=>a-b));
  const out=[];const err=[];
  for(let s=0;s<starts.length;s++){
    const a=starts[s],b=s+1<starts.length?starts[s+1]:n;
    const seq=[];for(let i=0;i<=order;i++)seq.push(Math.round(F.f(F.x0+a+i)*S));
    let cols=C.leading(seq.length>order?seq:seq,order).map(v=>C.enc(v,C.WL));
    for(let i=a;i<b;i++){out.push(cols[0]);cols=C.turn(cols,order,C.WL)}
  }
  let bad=0;const wrong=[];const dev=[];
  for(let i=0;i<n;i++){const printed=Math.round(C.sgn(out[i],C.WL)/Math.pow(10,guard));const e=printed-exact[i];err.push(e);dev.push((C.sgn(out[i],C.WL)-ex[i])/Math.pow(10,guard));if(e!==0){bad++;wrong.push(i)}}
  return{n,out,err,dev,bad,wrong,starts,exact,seedCost:starts.length*(order+1)};
};
// greedy: best restarts for given order/guard
C.greedy=(fun,order,guard)=>{const F=C.FUNS[fun],n=F.x1-F.x0+1;const rs=[];let a=0;
  while(a<n){let lo=a+1,hi=n;// longest segment [a,b) all correct
    const ok=b=>{const r=C.tabulate(fun,order,guard,rs.concat([a]).filter(x=>x>0));return true};
    // linear scan by testing with restarts list [..,a,b]
    let best=a+1;
    for(let b=a+1;b<=n;b++){const t=C.tabulate(fun,order,guard,rs.concat([a,b]).filter(x=>x>0&&x<n));
      let good=true;for(let i=a;i<b;i++)if(t.err[i]!==0){good=false;break}
      if(good)best=b;else break}
    a=best;if(a<n)rs.push(a)}
  return rs};
// ---- Misprints ----
C.mkTable=(coef,x0,count)=>{const f=x=>{let v=0;for(let i=coef.length-1;i>=0;i--)v=v*x+coef[i];return v};const t=[];for(let i=0;i<count;i++)t.push(f(x0+i));return t};
// ---- Analytical Engine ----
const AE={};
AE.OPS=['+','-','×','÷','=','SET','BACK'];
// card: {op, a, b, c}  '+','-','×','÷': V[c]=V[a] op V[b];  '=': V[c]=V[a];  'SET': V[c]=a (literal);  'BACK': if V[a]!=0 pc-=b
AE.make=(cards,init)=>{
  const V=Array(10).fill(0n);init.forEach((x,i)=>V[i]=BigInt(x));
  const m={V,pc:0,steps:0,err:null,last:-1,wrote:-1,done:false};
  m.step=()=>{
    if(m.done)return false;
    if(m.pc>=cards.length){m.done=true;return false}
    if(m.steps>=20000){m.err='Too many steps — the engine would run all night.';m.done=true;return false}
    m.steps++;const pc=m.pc,c=cards[pc];let jumped=false;m.last=pc;m.wrote=-1;
    switch(c.op){
      case '+':V[c.c]=V[c.a]+V[c.b];m.wrote=c.c;break;
      case '-':V[c.c]=V[c.a]-V[c.b];m.wrote=c.c;break;
      case '×':V[c.c]=V[c.a]*V[c.b];m.wrote=c.c;break;
      case '÷':if(V[c.b]===0n){m.err='Division by zero at card '+(pc+1)+' — the engine rings its bell and stops.';m.done=true;return false}
        V[c.c]=V[c.a]/V[c.b];m.wrote=c.c;break;
      case '=':V[c.c]=V[c.a];m.wrote=c.c;break;
      case 'SET':V[c.c]=BigInt(c.a);m.wrote=c.c;break;
      case 'BACK':if(V[c.a]!==0n){const np=pc-c.b;if(np<0){m.err='BACK runs off the front of the chain at card '+(pc+1)+'.';m.done=true;return false}m.pc=np;jumped=true}break;
    }
    if(!jumped)m.pc++;
    if(m.pc>=cards.length)m.done=true;
    return true;
  };
  return m;
};
AE.run=(cards,init)=>{const m=AE.make(cards,init);if(!cards.length)return{V:m.V,steps:0,err:null};while(m.step());return{V:m.V,steps:m.steps,err:m.err}};
C.AE=AE;
root.DIFF=C;
if(typeof module!=='undefined')module.exports=C;
})(typeof window!=='undefined'?window:globalThis);
