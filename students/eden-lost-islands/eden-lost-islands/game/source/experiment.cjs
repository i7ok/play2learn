const fs=require('fs'),assert=require('assert/strict')
const read=f=>fs.readFileSync(f,'utf8'),atlas=JSON.parse(read('maps.json'))
const routes=JSON.parse(read('routes.js').split('const routes=')[1].split('\n')[0])
function test(mode,practice){
 const ga=!['starter','SA'].includes(mode)
 let core=read('core.js')
 if(['starter','GA'].includes(mode))core=core.replace('k<20&&t>0','k<0&&t>0')
 if(mode==='greedy')core=core.replace('delta>=0?1:Math.exp(delta/t),u=rng()', 'delta>=0?1:0,u=rng()')
 const world=mode==='campaign'?read('world.js'):read('world.js').replace('tests.push(bred(e))','tests.push(true)')
 const {V3,M,establish,sow,sunrise,firstGarden,holdGate,bred}=new Function('atlasData',core+'\n'+world+'\nreturn {V3,M,establish,sow,sunrise,firstGarden,holdGate,bred}')(atlas)
 return function(i,seed){
 let e=i?establish(i):V3.migrate(M.ecoNew()),steps=0,attempts=0,downhill=0,planted=false
 assert(e.lines.every(l=>l.g[3]<4))
 const put=(id,c)=>assert(i?sow(e,id,c):M.ecoPlant(e,id,c))
 for(const pair of i?routes[i]:[[0,6],[1,15],[1,21],[2,1]])put(...pair)
 function cross(b,t,a=2){
  if(!ga)return b
  const p=V3.previewCross(e,seed,[a,b]),j=p.options.findIndex(({g})=>g[0]===1&&(t==='bridge'?g[4]===1:t==='fruit'?g[1]*g[2]>=2:g[6]>=3))
  assert(j>=0);e=V3.commitCross(e,seed,p,j,'mix');return e.lines.at(-1).id
 }
 const cell=[26,4,29,12,23,76][i],bed=[31,11,30,32,32,68][i]
 if(i<4)put(cross(0,'fruit'),cell)
 if(i===5)put(cross(0,'fruit',cross(0,'bridge')),cell)
 if(i>=4)put(cross(3,'tall'),i===4?cell:5)
 const harvest=c=>{
  const r=V3.harvest(e,seed,c);e=r.state
  for(const t of r.traces){
   steps+=t.steps.length;downhill+=t.steps.filter(x=>x.accepted&&x.delta<0).length
   if(mode==='greedy')assert(!downhill)
  }
 }
 for(let d=1;d<=24;d++){
  if(i)sunrise(e);else{e=M.ecoStep(e);e.restored=holdGate(e,firstGarden(e)&&(mode!=='campaign'||bred(e))&&!e.last.stress&&!e.last.death&&e.animals.every((v,j)=>v>0&&e.food[j]>=4*v))}
  if(i===4&&d===2){harvest(13);for(const c of [14,15])put(e.lines.find(l=>l.parents.length===1&&l.count).id,c)}
  const h=e.plants.find(p=>p.cell===cell&&p.batch)
  if(h&&!planted&&attempts<10){
   attempts++;harvest(cell)
   const kids=e.lines.filter(l=>l.parents.length===1&&l.parents[0]===h.line&&l.count)
   const kid=kids.find(l=>l.g[i===5?5:3]===(i===5?3:4))||kids[0]
   if(kid.g[i===5?5:3]===(i===5?3:4)||attempts===10||mode==='GA'||mode==='starter'){put(kid.id,bed);planted=true}
  }
  if(e.restored||d===24)return [i+1,seed,mode,+e.restored,+(e.restored&&bred(e)),d,attempts,steps,downhill]
 }
 }
}
const rows=['island,seed,mode,ecology,lineageAtWin,days,harvests,steps,downhill']
for(const mode of ['starter','GA','SA','greedy','hybrid','campaign']){
 const run=test(mode)
 for(let i=0;i<6;i++){
 const a=Array.from({length:100},(_,j)=>run(i,Number(process.argv[2]||57901)+j))
 rows.push(...a.map(v=>v.join(',')));console.log(mode,i+1,...[3,4,7,8].map(j=>a.reduce((s,v)=>s+v[j],0)))
 }
}
fs.writeFileSync(process.argv[3]||'independent.csv',rows.join('\n'))
