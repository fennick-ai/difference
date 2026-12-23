(function(root){
const C=root.DIFF;
const poly=co=>x=>{let v=0;for(let i=co.length-1;i>=0;i--)v=v*x+co[i];return v};
const L={};
// --- Engine: set the wheels so the engine prints the table
L.set=[
 {id:'squares',title:'Squares',co:[0,0,1],x0:0,given:6,rows:12,
  brief:'The engine adds each column into the one above it, once per turn, and prints the bottom column. Set the wheels so it prints the squares 0, 1, 4, 9, 16 … Read the first value of each row of differences off the worksheet.',hint:'Second differences of x² are all 2. The wheels need D0=0, D1=1, D2=2.'},
 {id:'cubes',title:'Cubes',co:[0,0,0,1],x0:1,given:7,rows:12,
  brief:'Tabulate x³ starting from x = 1: 1, 8, 27, 64 … Three differences are needed before they stop changing.',hint:'Start the table at x = 1, so D0=1, D1=7, D2=12, D3=6.'},
 {id:'euler',title:'Euler’s primes',co:[41,1,1],x0:0,given:6,rows:14,
  brief:'Euler noticed that x² + x + 41 gives a prime for every x from 0 to 39. Tabulate it from x = 0. Only 41 is on the wheels at the start, and the engine will do the rest.',hint:'D2 = 2, D1 = 2 (from 41 → 43), D0 = 41.'},
 {id:'unknown',title:'Whose table?',co:[5,-3,2,3],x0:0,given:8,rows:14,
  brief:'A printer’s proof has only the first eight lines of a table and nobody knows its formula. Work out how many columns the differences need, then set them and let the engine continue the table.',hint:'Keep taking differences until a row is constant. That decides how many columns are in play; leave the rest at 0.',hidden:true},
 {id:'negative',title:'Below zero',co:[0,-10,1],x0:0,given:6,rows:14,
  brief:'This one goes negative. The wheels have no minus sign: a number below zero is written as ten’s complement, so −9 is 99999991 on eight wheels. The worksheet shows true values; the engine shows wheels.',hint:'D0=0, D1 = −9 = 99999991, D2 = 2.'},
 {id:'quartic',title:'The fourth column',co:[3,0,-1,0,1],x0:0,given:8,rows:14,
  brief:'Four orders of differences. Each column adds into the one above it, so a change in D4 takes four turns to reach the printed column.',hint:'Constant fourth difference is 24.',hidden:true},
 {id:'late',title:'Start late',co:[0,0,1],x0:1000,given:5,rows:12,
  brief:'A table of squares that starts at 1000. The numbers are big but the differences are small, and only they matter.',hint:'D0=1000000, D1=2001, D2=2.'},
 {id:'full',title:'Sixth order',co:[2,0,0,0,0,0,1],x0:0,given:9,rows:12,
  brief:'Babbage’s Engine No. 1 was designed for seven columns and a sixth order of differences. Here is x^6 + 2. All seven columns are in play. The numbers carry a long way.',hint:'Constant sixth difference is 720.',hidden:true},
];
L.set.forEach(l=>{l.f=poly(l.co);l.kind='set'});
// --- Misprints
const swap=(v,i,j)=>{const s=String(Math.abs(v)).split('');const t=s[i];s[i]=s[j];s[j]=t;return +s.join('')};
L.mis=[
 {id:'m1',title:'One wrong figure',co:[4,1,0,1],x0:0,count:14,errs:{8:v=>v+10},order:3,
  brief:'Printed tables have mistakes, and the cheapest check is to difference them. A good table’s top differences are constant. Find the bad figure by where the differences ripple, and type the right value. When the table is clean the check lights.'},
 {id:'m2',title:'Transposed',co:[7,2,-1,0,1],x0:0,count:16,errs:{9:v=>swap(v,1,2)},order:4,
  brief:'A compositor has swapped two digits. The error multiplies through the differences with binomial coefficients: 1, −4, 6, −4, 1 for the fourth order. Look for that pattern.'},
 {id:'m3',title:'Two errors',co:[1,3,0,-2,1],x0:0,count:20,errs:{5:v=>v-7,14:v=>v+120},order:4,
  brief:'Two mistakes this time, far apart. Fix one and the other stays visible.'},
 {id:'m4',title:'Neighbours',co:[10,0,1,0,0,1],x0:0,count:22,errs:{10:v=>v+30,12:v=>v-5},order:5,
  brief:'Two errors two lines apart and a fifth-order table. Their ripples overlap and partly cancel. Fix them one at a time, and use the lower differences as well as the top ones.'},
];
L.mis.forEach(l=>{l.f=poly(l.co);l.kind='mis';l.truth=[];for(let i=0;i<l.count;i++)l.truth.push(l.f(l.x0+i));
  l.printed=l.truth.map((v,i)=>l.errs[i]?l.errs[i](v):v)});
// --- Tabulation lab (pars filled by tools/pars.js)
L.tab=[
 {id:'t1',title:'Sine table',fun:'sin',kind:'tab',par:30,
  brief:'Tabulate sin x° for x = 0 … 90 at 5 decimals. A polynomial of order n only follows the curve for a short stretch, so you restart the engine from true values (n+1 hand-computed numbers each time). Guard digits are extra wheels at the bottom to keep rounding from creeping in. Get every printed figure right with as few seeds as you can.'},
 {id:'t2',title:'Cosine table',fun:'cos',kind:'tab',par:24,
  brief:'The same, for cosine. It curves the other way, so you may want to choose the restarts differently.'},
 {id:'t3',title:'Logarithms',fun:'log',kind:'tab',par:45,
  brief:'Four-figure logarithms of 100 … 400. log x bends hard near the start and relaxes later, so the best restart spacing is not even.'},
];
// --- Analytical Engine: card programs
const T=(arr)=>arr;
L.ae=[
 {id:'a1',title:'Muddle',kind:'ae',inVars:[0,1,2],out:3,
  brief:'The Analytical Engine keeps numbers in a Store of columns V0…V9 and works on them one card at a time: V[c] = V[a] op V[b]. Inputs are in V0, V1, V2. Put a × b + c in V3.',
  tests:[[2,3,4],[0,5,9],[7,7,1],[10,-3,3],[100,100,100]],f:t=>t[0]*t[1]+t[2],par:{cards:2,steps:2}},
 {id:'a2',title:'Triangle numbers',kind:'ae',inVars:[0],out:1,
  brief:'V0 holds n (n ≥ 1). Put 1 + 2 + … + n in V1. The BACK card is what made the engine more than a calculator: if V[a] is not zero, the chain of cards winds back b places and goes round again. Cards can SET a column to a number.',
  tests:[[1],[2],[5],[10],[37],[100]],f:t=>t[0]*(t[0]+1)/2,par:{cards:4,steps:301}},
 {id:'a3',title:'Factorial',kind:'ae',inVars:[0],out:1,
  brief:'V0 holds n (n ≥ 1). Put n! in V1.',
  tests:[[1],[2],[5],[8],[12],[20]],f:t=>{let r=1;for(let i=2;i<=t[0];i++)r*=i;return r},par:{cards:5,steps:62}},
 {id:'a4',title:'Powers',kind:'ae',inVars:[0,1],out:2,
  brief:'V0 = a, V1 = b (b ≥ 1). Put a^b in V2. The Store holds huge numbers, as many figures as you like.',
  tests:[[2,1],[2,10],[3,5],[7,3],[10,12],[2,64]],f:t=>{let r=1;for(let i=0;i<t[1];i++)r*=t[0];return r},par:{cards:5,steps:194}},
 {id:'a5',title:'Fibonacci',kind:'ae',inVars:[0],out:1,
  brief:'V0 = n (n ≥ 1). Put the nth Fibonacci number in V1 (F1 = 1, F2 = 1, F3 = 2, …). Spare columns are free to use as scratch.',
  tests:[[1],[2],[3],[10],[20],[30]],f:t=>{let a=0,b=1;for(let i=0;i<t[0];i++){[a,b]=[b,a+b]}return a},par:{cards:7,steps:152}},
 {id:'a6',title:'Greatest common divisor',kind:'ae',inVars:[0,1],out:0,
  brief:'V0 = a and V1 = b, both positive. Leave gcd(a, b) in V0. Euclid’s method: replace (a, b) with (b, a mod b) until b is 0. The ÷ card gives the whole-number quotient only, so a mod b = a − (a ÷ b) × b.',
  tests:[[12,18],[17,5],[100,75],[1071,462],[7,49],[5,17],[832040,514229]],f:t=>{let a=t[0],b=t[1];while(b){[a,b]=[b,a%b]}return a},par:{cards:6,steps:168}},
 {id:'a7',title:'Choose',kind:'ae',inVars:[0,1],out:2,
  brief:'V0 = n, V1 = k with 1 ≤ k ≤ n. Put the binomial coefficient C(n, k) in V2. Multiplying by (n − j) then dividing by (j + 1) keeps every intermediate value a whole number.',
  tests:[[5,2],[10,3],[10,10],[20,10],[30,4],[52,5]],f:t=>{let r=1n;const n=BigInt(t[0]);for(let j=0n;j<BigInt(t[1]);j++){r=r*(n-j)/(j+1n)}return r},par:{cards:8,steps:62}},
];
root.LEVELS=L;
if(typeof module!=='undefined')module.exports=L;
})(typeof window!=='undefined'?window:globalThis);
