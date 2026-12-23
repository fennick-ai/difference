const D=process.argv[2];global.DIFF=require(D+'/core.js');const C=DIFF;
for(const f of ['sin','cos','log']){let best=null;
 for(let o=1;o<=6;o++)for(let g=0;g<=6;g++){const rs=C.greedy(f,o,g);const t=C.tabulate(f,o,g,rs);if(t.bad)continue;const cost=t.seedCost;if(!best||cost<best.cost)best={o,g,cost,seg:rs.length+1}}
 console.log(f,JSON.stringify(best))}
