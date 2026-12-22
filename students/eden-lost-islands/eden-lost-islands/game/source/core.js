const ECO=(()=>{
const RULESET = 'eco-r1-dev08.3';
const GENES = ['water','yield','nutrition','growth','seeds','drought','size'];
const START = [
  ['lungwort','Медуница',[3,1,1,3,4,1,1]],
  ['apple','Яблоня',[4,4,2,2,1,0,4]],
  ['silver','Серебрянка',[1,1,1,2,2,3,1]],
  ['cranberry','Брусника',[2,3,2,2,1,1,2]]
];
const CELLS = Array.from({length:36}, (_,i)=>i).filter(i=>![0,8,14,22,27,35].includes(i));
const REQUIRED_POPULATION = 3;
const SPECIES = ['rabbit','butterfly'];
const genomeOf = values => Object.fromEntries(GENES.map((k,i)=>[k,values[i]]));
const integer = (n,min,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
function validGenome(v) {
  return !!v && Object.keys(v).length===7
    && GENES.every(k=>integer(v[k],k==='drought'?0:1,['nutrition','drought'].includes(k)?3:4))
    && GENES.slice(1).reduce((sum,k)=>sum+v[k],0)<=10+v.water;
}
const isBank = i => [14,22,27].some(j=>Math.abs(i%6-j%6)+Math.abs(Math.floor(i/6)-Math.floor(j/6))===1);
const isDry = day => day%5===3 || day%5===4;
const demandOf = g => g.water+Math.floor(g.size/2);
function createIsland({id='awakening',stage=0}={},seed=41) {
  if(typeof id!=='string'||!id||!integer(stage,0,2)||!integer(seed,0,0xffffffff)) throw Error('IslandConfig');
  return {id,day:0,stage,plants:[],ledger:[],water:12,food:[0,0],animals:[0,0],
    stressDays:0,stable:0,restored:false,clues:[],letter:false,chapterComplete:false,
    rng:seed,weather:{dry:null,nextDry:false},cursor:0,window:[],manual:{water:[],cleared:false}};
}
function validate(state,lines) {
  const s=state;
  if(!s||typeof s.id!=='string'||!s.id||!integer(s.day,0)||!integer(s.stage,0,2)
    ||!integer(s.water,0,24)||!integer(s.cursor,0)||!integer(s.rng,0,0xffffffff)
    ||!integer(s.stressDays,0)||!integer(s.stable,0)||!Array.isArray(s.clues)
    ||!s.clues.every(x=>typeof x==='string'&&x)||new Set(s.clues).size!==s.clues.length
    ||!['restored','letter','chapterComplete'].every(k=>typeof s[k]==='boolean')
    ||!s.weather||!(s.weather.dry===null||typeof s.weather.dry==='boolean')||typeof s.weather.nextDry!=='boolean'
    ||!Array.isArray(s.food)||s.food.length!==2||!s.food.every(n=>integer(n,0))
    ||!Array.isArray(s.animals)||s.animals.length!==2||!s.animals.every(n=>integer(n,0,3))
    ||!Array.isArray(s.window)||s.window.length>5||!s.window.every(x=>x&&integer(x.start,0,24)&&integer(x.end,0,24)&&integer(x.overflow,0,24))
    ||!Array.isArray(s.plants)||s.plants.length>6||!Array.isArray(s.ledger)||!Array.isArray(s.manual?.water)
    ||typeof s.manual.cleared!=='boolean') return false;
  const ids=new Set(),cells=new Set();
  for(const p of s.plants) {
    if(!p||typeof p.id!=='string'||!p.id||ids.has(p.id)||!CELLS.includes(p.cell)||cells.has(p.cell)
      ||typeof p.lineId!=='string'||!integer(p.progress60,0,360)||!integer(p.stress,0,2)
      ||(lines&&!validGenome(Object.hasOwn(lines,p.lineId)&&lines[p.lineId]?.genome))) return false;
    ids.add(p.id);cells.add(p.cell);
  }
  if(new Set(s.manual.water).size!==s.manual.water.length||s.manual.water.some(id=>!ids.has(id))) return false;
  const batches=new Set();
  return s.ledger.every(b=>{
    if(!b||!ids.has(b.plantId)||batches.has(b.plantId)||b.day!==s.day||!integer(b.remaining,0,4)
      ||(b.remaining>0&&lines&&b.remaining!==lines[s.plants.find(p=>p.id===b.plantId).lineId].genome.seeds)) return false;
    batches.add(b.plantId);
    return s.plants.find(p=>p.id===b.plantId).progress60===360;
  });
}
function advance(snapshot,actions={}) {
  const {island,lines}=snapshot;
  if(!lines||!validate(island,lines)) throw Error('InvalidSnapshot');
  const s=structuredClone(island);
  const watered=actions.water??s.manual.water;
  const cleared=actions.cleared??s.manual.cleared;
  if(!Array.isArray(watered)||new Set(watered).size!==watered.length
    ||watered.some(id=>!s.plants.some(p=>p.id===id))||typeof cleared!=='boolean') throw Error('InvalidActions');
  const day=++s.day, dry=isDry(day), events=[];
  const emit=(type,data={})=>events.push({type,day,...data});
  const replenishment=dry?7:15;
  const start=s.water, available=Math.min(24,start+replenishment);
  const overflow=start+replenishment-available;
  const byCell=s.plants.slice().sort((a,b)=>a.cell-b.cell);
  const index=s.cursor%Math.max(1,byCell.length);
  const plots=[...byCell.slice(index),...byCell.slice(0,index)].map(p=>{
    const g=lines[p.lineId].genome;
    return {p,g,r:demandOf(g),limit:(isBank(p.cell)?4:3)-2*Number(dry),a:0};
  });
  let free=available,oldWater=start;
  for(const x of plots) {
    if(watered.includes(x.p.id)) {
      const reserve=Math.min(2,x.r,oldWater);
      oldWater-=reserve;free-=reserve;x.a=reserve;x.limit+=reserve;
    }
    x.limit=Math.min(x.r,x.limit);
  }
  for(let issued=true;free>0&&issued;) {
    issued=false;
    for(const x of plots) if(free>0&&x.a<x.limit) {x.a++;free--;issued=true;}
  }
  s.water=free;
  s.cursor++;
  s.weather={dry,nextDry:isDry(day+1)};
  const food=[0,0], dead=new Set();
  let severe=false;
  s.ledger=[];
  for(const {p,g,r,a} of plots) {
    const h=a===0?0:Math.min(r,a+(dry?Math.min(g.drought,r-1):0));
    const heavy=2*h<r;
    if(a<r) emit('WaterShort',{plantId:p.id,cell:p.cell,received:a,demand:r});
    p.progress60=Math.min(360,p.progress60+Math.round(h>=r?360:360*(h/r)*(0.6+0.1*g.growth)));
    p.stress=heavy?p.stress+1:0;
    severe ||= heavy;
    if(heavy) emit('Wilt',{plantId:p.id,cell:p.cell,stress:p.stress});
    if(p.stress===3) {
      dead.add(p.id);emit('Death',{plantId:p.id,cell:p.cell});continue;
    }
    if(p.progress60===360) {
      const fruit=Math.floor(g.yield*g.nutrition*h/r);
      const nectar=Math.floor((g.seeds+g.growth-1)*h/(2*g.yield*g.nutrition*r));
      food[0]+=fruit;food[1]+=nectar;
      if(!heavy) s.ledger.push({plantId:p.id,day,remaining:g.seeds});
      emit('Harvest',{plantId:p.id,cell:p.cell,food:[fruit,nectar],seeds:heavy?0:g.seeds});
    }
  }
  s.plants=s.plants.filter(p=>!dead.has(p.id));
  const before=s.animals.slice(), consumed=[], hungry=[];
  for(let k=0;k<2;k++) {
    const capacity=Math.min(3,Math.floor(food[k]/4)), n=before[k];
    const next=n+Math.sign(capacity-n);
    s.animals[k]=next;
    consumed[k]=Math.min(food[k],4*next);
    hungry[k]=consumed[k]<4*next;
    if(next!==n) emit(next<n?'Migration':n===0?'Arrival':'Birth',{species:SPECIES[k],before:n,after:next,capacity});
  }
  s.food=food;
  s.stressDays=severe?s.stressDays+1:0;
  const migration=s.animals.some((n,k)=>n<before[k]);
  const healthy=s.animals.every(n=>n>=REQUIRED_POPULATION)&&!hungry.some(Boolean)&&!severe
    &&!dead.size&&!watered.length&&!cleared&&s.water>=2;
  if(healthy) {
    s.stable++;
    s.window=[...s.window,{start,end:s.water,overflow}].slice(-5);
    emit('StableDay',{streak:s.stable});
    if(!s.restored&&s.window.length===5&&s.water>=s.window[0].start) {
      s.restored=true;emit('Restored');
    }
  } else {s.stable=0;s.window=[];}
  s.chapterComplete ||= s.restored&&s.clues.length>=2&&s.letter;
  s.manual={water:[],cleared:false};
  const balances={day,dry,start,replenishment,available,overflow,end:s.water,
    allocations:plots.map(x=>({plantId:x.p.id,cell:x.p.cell,demand:x.r,received:x.a})),
    food,consumed,surplus:food.map((n,k)=>n-consumed[k]),hungry,animalsBefore:before,animalsAfter:s.animals.slice(),
    alive:s.plants.length,healthy,qualified:healthy};
  return {state:s,events,balances};
}
function forecast(snapshot,cell=null,line=null,days=10) {
  if(!integer(days,1,30)||!snapshot.lines||!validate(snapshot.island,snapshot.lines)) throw Error('ForecastInput');
  let island=structuredClone(snapshot.island);
  const lines=structuredClone(snapshot.lines);
  if(cell!==null) {
    if(!CELLS.includes(cell)||!validGenome(line?.genome)||typeof line.id!=='string'||!line.id) throw Error('ForecastCandidate');
    const replaced=island.plants.find(p=>p.cell===cell);
    if(!replaced&&island.plants.length===6) throw Error('ForecastFull');
    island.plants=island.plants.filter(p=>p!==replaced);
    island.ledger=island.ledger.filter(b=>b.plantId!==replaced?.id);
    let id='forecast';
    while(Object.hasOwn(lines,id)||island.plants.some(p=>p.id===id)) id+='_';
    lines[id]=line;
    island.plants.push({id,lineId:id,cell,progress60:0,stress:0});
  } else if(line!==null) throw Error('ForecastCandidate');
  island.manual={water:[],cleared:false};
  const rows=[];
  for(let i=0;i<days;i++) {
    const {state,balances,events}=advance({island,lines});
    rows.push({...balances,events});island=state;
  }
  return rows;
}

return {RULESET,GENES,START,CELLS,SPECIES,genomeOf,validGenome,createIsland,validate,advance,forecast,REQUIRED_POPULATION};})();
const SEARCH=(()=>{

// DEV-08: genotype selection and adaptation, independent of island recovery.
const GA_GOALS=['fruit','nectar','water','growth','drought','seeds'];
const demand=g=>g.water+Math.floor(g.size/2);
function production(g,h=demand(g)) {const r=demand(g);return [Math.floor(g.yield*g.nutrition*h/r),Math.floor((g.seeds+g.growth-1)*h/(2*g.yield*g.nutrition*r))]}
function dryProduction(g){const r=demand(g),h=Math.min(r,1+Math.min(g.drought,r-1));return {h,food:production(g,h)}}
function targetValue(g,goal){const [f,n]=production(g);return ({fruit:f,nectar:n,water:6-demand(g),growth:g.growth,drought:g.drought,seeds:g.seeds})[goal]}
const GOAL_MAX={fruit:12,nectar:3,water:5,growth:4,drought:3,seeds:4};
// GA approaches the donor gradually; SA alone can explore beyond parental capacity.
function selectionPlan(main,donor,goal){
  if(!ECO.validGenome(main)||!ECO.validGenome(donor)||!GA_GOALS.includes(goal))throw Error('SearchParents');
  const baseline=targetValue(main,goal),ceiling=Math.max(baseline,targetValue(donor,goal));
  return {baseline,ceiling,target:baseline+Math.ceil((ceiling-baseline)/2)};
}
function selectionAllowed(g,goal,plan){return ECO.validGenome(g)&&targetValue(g,goal)<=plan.ceiling}
// A loss may only be inherited from a weaker donor, never exceed that donor,
// and must satisfy the original per-cross loss caps. Size is neutral.
function selectionTradeoffAllowed(main,donor,g){
  if(![main,donor,g].every(ECO.validGenome))return false;
  const losses=(base,candidate)=>[candidate.water-base.water,...['yield','nutrition','growth','seeds','drought'].map(k=>base[k]-candidate[k])];
  const actual=losses(main,g),donorLoss=losses(main,donor);
  if(actual.filter(x=>x>0).length>3||actual.some((x,i)=>x>Math.min(1,Math.max(0,donorLoss[i]))))return false;
  const before=[production(main),dryProduction(main).food],other=[production(donor),dryProduction(donor).food],after=[production(g),dryProduction(g).food];
  return demand(g)-demand(main)<=Math.min(1,Math.max(0,demand(donor)-demand(main))) &&
    after.every((f,i)=>f.every((n,k)=>before[i][k]-n<=Math.min(2,Math.max(0,before[i][k]-other[i][k]))));
}
function selectionScore(g,goal,plan){
  if(!plan||!GOAL_MAX[goal]||!selectionAllowed(g,goal,plan))throw Error('SelectionDomain');
  return 1-Math.abs(targetValue(g,goal)-plan.target)/GOAL_MAX[goal];
}
function adaptationGoal(g){const [f,n]=production(g);return f/12>=n/3?'fruit':'nectar'}
function adaptationScore(g,goal){const i=goal==='fruit'?0:1,max=i===0?12:3;const {h,food}=dryProduction(g);return .60*food[i]/max+.15*h/demand(g)+.15*production(g)[i]/max+.10*(6-demand(g))/5}
const vector = genome => ECO.GENES.map(gene=>genome[gene]);
const key = genome => vector(genome).join(',');
const canonical = value => value===null || typeof value!=='object' ? JSON.stringify(value)
  : Array.isArray(value) ? '['+value.map(canonical).join(',')+']'
  : '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}';

function hash(value) {
  let h=0xcbf29ce484222325n;
  for(const char of canonical(value)) h=BigInt.asUintN(64,(h^BigInt(char.codePointAt(0)))*0x100000001b3n);
  return h.toString(16).padStart(16,'0');
}

function searchRng(seed) {
  let state=seed>>>0;
  return ()=>{
    state=(state+0x6D2B79F5)>>>0;
    let t=Math.imul(state^(state>>>15),state|1);
    t^=t+Math.imul(t^(t>>>7),t|61);
    return ((t^(t>>>14))>>>0)/4294967296;
  };
}

function evaluateGenome(genome,method,goal,plan){
  if(!ECO.validGenome(genome)||!(method==='ga'?GA_GOALS.includes(goal):method==='sa'&&['fruit','nectar'].includes(goal)))throw Error('SearchGoal');
  return {score:method==='ga'?selectionScore(genome,goal,plan):adaptationScore(genome,goal),water:demand(genome)};
}

const compare = (a,b) => b.score-a.score || (a.distance??0)-(b.distance??0) || a.water-b.water || key(a.genome).localeCompare(key(b.genome),'en');
const choose = (items,rng) => items[Math.floor(rng()*items.length)];
const acceptanceProbability = (delta,temperature) => delta>=0 ? 1 : Math.exp(delta/temperature);

function neighbors(genome,distance) {
  const result=[];
  const base=vector(genome);
  for(let i=0;i<base.length;i++) {
    for(const a of [-1,1]) {
      const first=base.slice();
      first[i]+=a;
      if(distance===1) result.push(ECO.genomeOf(first));
      else for(let j=i+1;j<base.length;j++) for(const b of [-1,1]) {
        const second=first.slice();
        second[j]+=b;
        result.push(ECO.genomeOf(second));
      }
    }
  }
  return result.filter(ECO.validGenome);
}

function childOf(a,b,preferred,rng,mutate) {
  const cut=1+Math.floor(rng()*6);
  const genome=ECO.genomeOf(vector(a.genome).slice(0,cut).concat(vector(b.genome).slice(cut)));
  const preferences=[];
  for(const {gene,value} of preferred) {
    const kept=rng()<.75;
    genome[gene]=kept ? value : (a.genome[gene]===value ? b.genome[gene] : a.genome[gene]);
    preferences.push({gene,kept});
  }
  let mutation=null;
  if(mutate && rng()<.25) {
    const gene=choose(ECO.GENES,rng);
    const step=choose([-1,1],rng);
    genome[gene]+=step;
    mutation={gene,step};
  }
  const morph=a.morph&&b.morph ? Object.fromEntries([...new Set([...Object.keys(a.morph),...Object.keys(b.morph)])].sort()
    .map(gene=>[gene,choose([a.morph[gene],b.morph[gene]].filter(v=>v!==undefined),rng)])) : null;
  return {genome,morph,cut,preferences,mutation};
}

function genetic(lines,preferences,rng,budget,record,allowed) {
  const original=lines.map(line=>key(line.genome));
  let population=lines.map(line=>record(line.genome,{generation:0,lineId:line.id,morph:line.morph??null}));
  let best=population.slice().sort(compare)[0], offspring=null;
  for(let generation=0;;generation++) {
    const old=population;
    const target=generation===0 ? old : [old.slice().sort(compare)[0]];
    const tournament=pool=>{
      const a=choose(pool,rng);
      const b=choose(pool.filter(p=>p!==a),rng)??a;
      return compare(a,b)<=0?a:b;
    };
    while(target.length<8 && record.count()<budget) {
      const a=generation===0 ? old[0] : tournament(old);
      const b=generation===0 ? old[1] : tournament(old.filter(p=>p!==a));
      let child, attempts=0;
      do {
        child=childOf(a,b,preferences,rng,generation>0);
        attempts++;
      } while(!allowed(child.genome)&&attempts<12);
      if(!allowed(child.genome)) child={genome:allowed(a.genome)?a.genome:lines[0].genome,morph:allowed(a.genome)?a.morph:lines[0].morph??null,fallback:true};
      const next=record(child.genome,{...child,generation,parents:[a.nfe,b.nfe],attempts});
      if(compare(next,best)<0) best=next;
      if(!original.includes(key(next.genome))&&(!offspring||compare(next,offspring)<0)) offspring=next;
      target.push(next);
    }
    population=target;
    if(record.count()===budget) return {best,offspring};
  }
}

// A single adaptation is local to the original parent, not just to the previous step.
const SA_LIMITS=Object.freeze({soft:Object.freeze({distance:2,fruit:2,nectar:2}),strong:Object.freeze({distance:3,fruit:4,nectar:2})});
function adaptationAllowed(parent,candidate,strength){
  const limits=SA_LIMITS[strength];
  if(!limits||!ECO.validGenome(parent)||!ECO.validGenome(candidate))return false;
  if(ECO.GENES.reduce((sum,g)=>sum+Math.abs(parent[g]-candidate[g]),0)>limits.distance)return false;
  const before=[production(parent),dryProduction(parent).food],after=[production(candidate),dryProduction(candidate).food];
  return after.every((food,i)=>food[0]-before[i][0]<=limits.fruit&&food[1]-before[i][1]<=limits.nectar);
}
function annealing(line,strength,rng,budget,record) {
  let current=record(line.genome,{lineId:line.id,morph:line.morph??null});
  let best=current, variant=null, temperature=strength==='strong'?.10:.025;
  while(record.count()<budget) {
    const distance=strength==='strong'&&rng()<.5?2:1;
    const candidates=neighbors(current.genome,distance).filter(g=>adaptationAllowed(line.genome,g,strength));
    const genome=choose(candidates.length ? candidates : neighbors(current.genome,1).filter(g=>adaptationAllowed(line.genome,g,strength)),rng);
    if(!genome) break;
    const next=record(genome,{from:current.nfe,morph:line.morph??null,temperature});
    const delta=next.score-current.score;
    const u=delta<0?rng():null;
    const accepted=delta>=0||u<acceptanceProbability(delta,temperature);
    if(accepted) {current=next;if(key(next.genome)!==key(line.genome)&&(!variant||compare(next,variant)<0)) variant=next;}
    if(compare(current,best)<0) best=current;
    Object.assign(next,{delta,u,accepted,bestNfe:best.nfe});
    temperature*=.94;
  }
  return {best,offspring:variant};
}

function search({method,parents,plantId,goal='fruit',preferred=[],strength='soft',cell,seed=41,budget=64,revision=0,context}) {
  if(!['ga','sa'].includes(method)||!(method==='ga'?GA_GOALS.includes(goal):['fruit','nectar'].includes(goal))||!['soft','strong'].includes(strength)||
    !Number.isInteger(budget)||budget<0||budget>64||!Number.isInteger(seed)||seed<0||seed>0xffffffff||
    !Number.isSafeInteger(revision)||revision<0||!context?.lines||!ECO.validate(context.island,context.lines)||
    context.island.stage!==2) throw Error('SearchInput');
  const contextHash=hash(context);
  const ruleset=method==='sa'?'eco-r1-dev08.4-sa':'eco-r1-dev08.6-ga';
  const runId='search-'+hash({ruleset,contextHash,method,parents:parents??null,plantId:plantId??null,goal,preferred,strength,seed,budget,revision});
  const trace={ruleset,contextHash,seed,budget,revision,method,goal,evaluations:[]};
  const empty=status=>({runId,status,best:null,offspring:null,nfe:0,trace});
  if(budget<(method==='ga'?8:2)) return empty('no_budget');
  // Bind RNG to the actual search inputs, not incidental days, food or inventory.
  // The runId still includes the complete context for transactional freshness.
  const startGenome=method==='ga'?context.lines[parents?.[0]]?.genome:context.lines[context.island.plants.find(p=>p.id===plantId)?.lineId]?.genome;
  const sourceGenomes=method==='ga'?(Array.isArray(parents)?parents.map(id=>context.lines[id]?.genome??null):[]):[startGenome??null];
  const rngHash=hash({ruleset,method,sourceGenomes,goal,preferred,strength,seed,budget});
  const rng=searchRng(seed^parseInt(rngHash.slice(-8),16));
  trace.rngHash=rngHash;
  let plan=null;
  const record=(genome,details)=>{
    const {score,water}=evaluateGenome(genome,method,goal,plan);
    const distance=method==='ga'&&startGenome?ECO.GENES.reduce((sum,gene)=>sum+Math.abs(genome[gene]-startGenome[gene]),0):0;
    const result={...details,genome:structuredClone(genome),score,water,distance,nfe:trace.evaluations.length+1};
    trace.evaluations.push(result);
    return result;
  };
  record.count=()=>trace.evaluations.length;
  record.first=()=>trace.evaluations[0];
  let result, parentIds;
  if(method==='ga') {
    if(!Array.isArray(parents)||parents.length!==2||parents[0]===parents[1]||
      !parents.every(id=>typeof id==='string'&&Object.hasOwn(context.lines,id)&&ECO.validGenome(context.lines[id].genome))) throw Error('SearchParents');
    const lines=parents.map(id=>({...context.lines[id],id}));
    if(!Array.isArray(preferred)||preferred.length>2||new Set(preferred.map(p=>p.gene)).size!==preferred.length||
      !preferred.every(p=>ECO.GENES.includes(p.gene)&&parents.includes(p.parentId))) throw Error('SearchPreference');
    const preferences=preferred.map(p=>({gene:p.gene,value:context.lines[p.parentId].genome[p.gene]}));
    plan=selectionPlan(lines[0].genome,lines[1].genome,goal);
    trace.selectionPlan=plan;
    result=genetic(lines,preferences,rng,budget,record,g=>selectionAllowed(g,goal,plan)&&selectionTradeoffAllowed(lines[0].genome,lines[1].genome,g));
    // Offer a genuinely different genotype even if it does not improve the main parent.
    // Players may plant an unsuccessful cross and observe the trade-offs.
    parentIds=parents.slice();
  } else {
    const plant=context.island.plants.find(p=>p.id===plantId);
    if(!plant||!context.island.ledger.some(b=>b.plantId===plantId&&b.day===context.island.day&&b.remaining>0)) return empty('no_batch');
    const line={...context.lines[plant.lineId],id:plant.lineId};
    result=annealing(line,strength,rng,budget,record);
    parentIds=[plant.lineId];
    trace.batchDay=context.island.day;
    trace.plantId=plantId;
  }
  const offspring=result.offspring ? {
    ...result.offspring,parentIds,
    generation:1+Math.max(...parentIds.map(id=>context.lines[id].generation??0)),
    origin:{method,runId,day:context.island.day,island:context.island.id,
      normalizedParents:parentIds.filter(id=>context.lines[id].generation==null),
      changes:ECO.GENES.filter(g=>parentIds.some(id=>context.lines[id].genome[g]!==result.offspring.genome[g]))
        .map(gene=>({gene,value:result.offspring.genome[gene]}))}
  } : null;
  return {runId,status:offspring?'ok':'no_new_variant',improved:!!offspring&&(method==='ga'?targetValue(offspring.genome,goal)>plan.baseline:offspring.score>record.first().score),best:result.best,offspring,nfe:record.count(),trace};
}

return {GA_GOALS,demand,production,dryProduction,targetValue,selectionScore,adaptationGoal,adaptationScore,searchRng,evaluateGenome,acceptanceProbability,search,selectionPlan,selectionAllowed,selectionTradeoffAllowed,SA_LIMITS,adaptationAllowed};})();
const M=(()=>{
// Shared discrete ecosystem model. All optimization uses the same objective.
const N=6, COST=[0,2,3,4,2], NAMES=['Пустая земля','Мох','Грибница','Дерево','Цветы'];
const TERRAIN=['r.....','..#...','..s...','....w.','...w..','.....a'].join('');
const CELLS=Array.from({length:N*N},(_,i)=>i).filter(i=>TERRAIN[i]==='.');
const SOURCE=TERRAIN.indexOf('s'), BUDGET=32, SOURCE_COST=3, LIMIT=600;
const neighbors=i=>[i-N,i+N,i%N?i-1:-1,i%N<N-1?i+1:-1].filter(j=>j>=0&&j<N*N);
const pairs=CELLS.flatMap(i=>neighbors(i).filter(j=>j>i&&CELLS.includes(j)).map(j=>[i,j]));
function rng(seed){let s=seed>>>0;return ()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
const cost=x=>x.reduce((s,v)=>s+COST[v],0);
const budget=s=>BUDGET+(s.reserve?s.harvest+4*s.cleared.length+12*s.records-3*s.pools.length:0)-(s.source?SOURCE_COST:0);
const valid=(x,s)=>x.length===N*N&&x.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=4&&((CELLS.includes(i)&&!blocked(s,i))||v===0))&&cost(x)<=budget(s);
function habitats(x,source,pools=[]){
 let rabbit=-1,frog=-1,butterfly=-1,deer=-1;
 for(const i of CELLS){const around=CELLS.filter(j=>Math.abs(i%N-j%N)+Math.abs(Math.floor(i/N)-Math.floor(j/N))<=2).map(j=>x[j]);if([1,3,4].every(v=>around.includes(v))&&rabbit<0)rabbit=i;if(x[i]===4&&neighbors(i).some(j=>x[j]===4)&&butterfly<0)butterfly=i; if(x[i]===3&&neighbors(i).filter(j=>x[j]===3).length>=2&&source&&deer<0)deer=i;}
 if(source)frog=[SOURCE,...pools].flatMap(neighbors).find(i=>x[i]===1)??-1;
 return {rabbit,frog,butterfly,deer};
}
const synergy=(a,b)=>!a||!b?0:a===b?-1:([a,b].includes(1)&&[a,b].includes(2))?3:([a,b].includes(2)&&[a,b].includes(3))?4:([a,b].includes(3)&&[a,b].includes(4))?3:0;
function sheltered(x,s,i){
 return (s.source&&neighbors(i).some(j=>j===14||s.pools.includes(j)||s.stream&&(j===22||j===27)))||
  neighbors(i).some(j=>x[j]===3)&&neighbors(i).some(j=>x[j]===1)
}
function risk(x,s){
 if(s.eco)return s.eco.plants.filter(p=>p.stress>0).map(p=>p.cell);
 return CELLS.filter(i=>x[i]&&!sheltered(x,s,i)&&!(x[i]===s.crop[i]&&(s.wet[i]>0||s.age[i]>=DAYS[x[i]])))
}
function flooding(s){
 if(s.eco)return false;
 return s.weather==='rain'||s.clock%75>=65&&forecast(s)==='rain'
}
function floodRisk(x,s){
 return CELLS.filter(i=>x[i]>1&&s.source&&
  neighbors(i).some(j=>j===14||s.pools.includes(j)||s.stream&&(j===22||j===27))&&
  !neighbors(i).some(j=>x[j]===1)&&
  !(x[i]===s.crop[i]&&(s.age[i]>=DAYS[x[i]]||s.drained?.[i]>s.clock)))
}
function objective(x,s){const h=habitats(x,s.source,s.pools);const base= .25*x.filter(Boolean).length/CELLS.length+.20*new Set(x.filter(Boolean)).size/4+.20*(1+pairs.reduce((v,[i,j])=>v+synergy(x[i],x[j]),0)/(4*pairs.length))/2+.35*(s.reserve?Object.values(h).filter(v=>v>=0).length/4:((h.rabbit>=0)+(h.frog>=0))/2);
 if(!s.reserve)return base;
 const dry=s.weather==='dry'||(s.clock%75>=65&&forecast(s)==='dry');
 if(flooding(s))return base-.30*floodRisk(x,s).length/CELLS.length;
 return base-(dry?.30:.025)*risk(x,s).length/CELLS.length
}
function evaluate(x,s){if(s.nfe>=LIMIT) return null;s.nfe++;return objective(x,s);}
function initial(seed=41){const s={seed,source:false,map:Array(N*N).fill(0),magic:5,nfe:0,locks:[],population:[],crossed:false,windUsed:false,lessonCross:false,lessonWind:false,errors:0,history:[],turn:0};for(let k=0;k<4;k++){const x=Array(N*N).fill(0);const center=[7,9,19,25][k];const order=CELLS.slice().sort((a,b)=>Math.abs(a%N-center%N)+Math.abs(Math.floor(a/N)-Math.floor(center/N))-Math.abs(b%N-center%N)-Math.abs(Math.floor(b/N)-Math.floor(center/N)));for(let j=0;j<7;j++) x[order[j]]=[[3,2,3,1,3,2,1],[4,4,1,4,2,1,4],[1,1,2,1,3,1,2],[3,4,2,1,4,3,1]][k][j]; s.population.push(x);evaluate(x,s);}return s;}
function snapshot(s){const {history,nfe,turn,errors,...rest}=s;return structuredClone(rest);}
function commit(s){s.history.push(snapshot(s));s.turn++;}
function undo(s){if(!s.history.length)return false;const prev=s.history.pop();Object.assign(s,prev);s.turn++;return true;}
function place(s,i,v){if(!CELLS.includes(i)||s.locks.includes(i)||s.map[i]!==0||v<1||v>4)return false;const x=s.map.slice();x[i]=v;if(!valid(x,s))return false;commit(s);s.map=x;return true;}
function awaken(s){if(s.source||cost(s.map)>budget(s)-SOURCE_COST)return false;commit(s);s.source=true;return true;}
function repair(x,s,r,locked=s.locks){const y=x.map((v,i)=>CELLS.includes(i)&&!blocked(s,i)?v:0);for(const i of locked)y[i]=s.map[i];while(cost(y)>budget(s)){const options=CELLS.filter(i=>y[i]&&!locked.includes(i));if(!options.length)return null;y[options[Math.floor(r()*options.length)]]=0;}return valid(y,s)?y:null;}
// At most one evaluation per existing sprout and one for the candidate.
const collectionReserve = s => s.population.length + 1;
const sameMap = (a,b) => a.length===b.length && a.every((value,i)=>value===b[i]);
const fitsWorld = (s,x) => Array.isArray(x) && valid(x,s) && s.locks.every(i=>x[i]===s.map[i]);

function cross(s,a,b,cut=3,info=null){
 if(!Number.isInteger(cut)||cut<1||cut>=N||a===b || !s.population[a] || !s.population[b] || s.magic<1 ||
    s.nfe+1+collectionReserve(s)>LIMIT) return null;
 const r=rng(s.seed+7919*s.turn+101*s.nfe);
 let x=s.population[a].map((v,i)=>Math.floor(i/N)<cut?v:s.population[b][i]);
 const free=CELLS.filter(i=>!blocked(s,i)&&!s.locks.includes(i));
 if(free.length){
  const i=free[Math.floor(r()*free.length)];
  if(info)Object.assign(info,{i,from:x[i]});
  x[i]=(x[i]+1+Math.floor(r()*4))%5;
  if(info)info.to=x[i];
 }
 if(info)info.raw=x.slice();
 x=repair(x,s,r);
 if(!x) return null;
 evaluate(x,s);
 return x;
}

function scoreCollection(s,x,keep){
 if(!fitsWorld(s,x) || s.nfe+collectionReserve(s)>LIMIT) return null;
 const r=rng(s.seed+s.nfe);
 const repaired=s.population.map(p=>repair(p,s,r)).filter(Boolean);
 const unique=[...repaired,x.slice()].filter((p,i,all)=>all.findIndex(q=>sameMap(p,q))===i);
 const scored=unique.map(p=>({p,f:evaluate(p,s)}));
 scored.sort((a,b)=>b.f-a.f);
 const population=scored.slice(0,4).map(({p})=>p);
 if(keep && !population.some(p=>sameMap(p,x))) population[population.length-1]=x.slice();
 return population;
}

function insert(s,x,keep=false){
 const population=scoreCollection(s,x,keep);
 if(!population) return false;
 s.population=population;
 return true;
}

function applyCross(s,x){
 if(s.magic<1) return false;
 const population=scoreCollection(s,x,false);
 if(!population) return false;
 commit(s);
 s.magic--;if(s.reserve)s.boost=15;
 s.map=x.slice();
 s.population=population;
 s.crossed=true;
 return true;
}

function anneal(s,{strong=true,center=null,steps=24}={}){
 const searchLimit=LIMIT-collectionReserve(s);
 // Leave room for the initial evaluation, one neighbor, and the collection.
 if(s.magic<1 || steps<1 || s.nfe+2>searchLimit) return null;
 const r=rng(s.seed+137*s.turn+19*s.nfe);
 const free=CELLS.filter(i=>!blocked(s,i)&&!s.locks.includes(i)&&(center===null||
  Math.abs(i%N-center%N)+Math.abs(Math.floor(i/N)-Math.floor(center/N))<=2));
 if(free.length<2) return null;

 const initial=s.map.slice();
 let current=initial,best=initial;
 const initialF=evaluate(initial,s);
 let f=initialF,bf=initialF,T=strong?.05:.01;
 const trace=[];
 for(let k=0;k<steps&&s.nfe<searchLimit;k++){
  let y=null;
  for(let attempt=0;attempt<30;attempt++){
   const a=free[Math.floor(r()*free.length)],b=free[Math.floor(r()*free.length)];
   const z=current.slice();
   if(r()<.65) [z[a],z[b]]=[z[b],z[a]];
   else z[a]=Math.floor(r()*5);
   if(!sameMap(z,current)&&valid(z,s)){y=z;break;}
  }
  if(!y) break;
  const nf=evaluate(y,s);
  const delta=nf-f,accepted=delta>=0||r()<Math.exp(delta/T);
  if(accepted){
   current=y;
   f=nf;
   if(f>bf){best=current;bf=f;}
  }
  trace.push({best:best.slice(),proposal:y.slice(),map:current.slice(),accepted,delta,temperature:T});
  T*=.92;
 }
 return trace.length ? {best:best.slice(),trace,initial,before:initialF,after:bf} : null;
}

function applyWind(s,result){
 if(!result?.trace?.length || !Array.isArray(result.initial) ||
    !sameMap(result.initial,s.map) || s.magic<1) return false;
 const population=scoreCollection(s,result.best,true);
 if(!population) return false;
 commit(s);
 s.magic--;if(s.reserve)s.boost=15;
 s.map=result.best.slice();
 s.population=population;
 s.windUsed=true;
 return true;
}
function won(s,book=s.keeper?.book){
 if(s.reserve&&!['frog','rabbit','butterfly','deer'].every(id=>book?.[id]?.clue===true))return false;
 const h=s.reserve?residents(s):habitats(s.map,s.source);return (!s.reserve||(mature(s).filter(Boolean).length===s.map.filter(Boolean).length&&s.stream&&diverse(s)&&restored(s)===CELLS.length&&h.deer>=0&&h.butterfly>=0))&&s.source&&h.rabbit>=0&&h.frog>=0&&s.crossed&&s.windUsed&&s.lessonCross&&s.lessonWind;}

// Reserve scenario. The original, fixed-budget experiment remains available via initial().
const SNAGS=[1,3,17,24];
function wild(s,i){return SNAGS.includes(i)&&!s.cleared.includes(i)}
function reserve(seed=41){
 const s=Object.assign(initial(seed),{reserve:true,lights:0,huts:{},lastGlow:-5,boost:0,clock:0,weather:"",harvest:0,irrigated:false,stump:false,crop:Array(36).fill(0),age:Array(36).fill(0),wet:Array(36).fill(0),fruit:Array(36).fill(0),cleared:[],pools:[],stream:false,records:0});
 s.population=s.population.map(x=>repair(x,s,rng(seed)));
 return s;
}
function landscape(s,i,mode){
 if(!CELLS.includes(i)||s.locks.includes(i))return false;
 if(mode==='pool'){
  if(!s.source||s.pools.length>=3||blocked(s,i)||s.map[i]||budget(s)-cost(s.map)<3)return false;
  commit(s);s.pools.push(i);return true;
 }
 if(wild(s,i)){commit(s);s.cleared.push(i);return true}
 if(s.pools.includes(i)){commit(s);s.pools=s.pools.filter(j=>j!==i);return true}
 if(!s.map[i])return false;
 commit(s);s.map[i]=0;return true;
}
function blocked(s,i){return !!s.reserve&&(wild(s,i)||s.pools.includes(i))}
function restored(s){if(s.eco)return CELLS.filter(i=>!wild(s,i)&&(s.eco.restored||s.eco.plants.some(p=>p.progress>=240&&(p.cell===i||neighbors(p.cell).includes(i))))).length;return s.map.filter(Boolean).length+s.pools.length}

function diverse(s){
 return [1,2,3,4].every(v=>{const n=s.map.filter(x=>x===v).length;return n>=2&&n<=12});
}

const DAYS=[0,12,20,48,24];
function syncGarden(s){
 for(const i of CELLS)if(s.crop[i]!==s.map[i]){
  if(s.drained)delete s.drained[i];
  s.crop[i]=s.map[i];s.age[i]=0;s.wet[i]=0;s.fruit[i]=0;
 }
}
function mature(s){return s.map.map((v,i)=>v&&s.crop[i]===v&&s.age[i]>=DAYS[v]?v:0)}
function residents(s){if(s.eco){const home=k=>s.eco.animals[k]>0?(s.eco.plants.find(p=>p.progress===360&&ecoFood(s.eco.lines.find(l=>l.id===p.line).g)[k]>0)?.cell??-1):-1;return {rabbit:home(0),frog:-1,butterfly:home(1),deer:-1}}return habitats(mature(s),s.source,s.pools)}
function advance(s,dt){
 syncGarden(s);
 const old=Math.floor(s.clock/75);
 s.clock+=dt;
 if(Math.floor(s.clock/75)>old)s.weather=Math.floor(s.clock/75)%2?'dry':'rain';
 if(s.clock%75>=13)s.weather='';
 const grown=mature(s),pulse=Math.min(dt,s.boost||0);s.boost=Math.max(0,(s.boost||0)-dt);
 const flooded=s.weather==="rain"?floodRisk(s.map,s):[];
 const occupied=Object.entries(residents(s)).filter(([id,i])=>i>=0&&s.huts[id]);
 for(const i of CELLS){
  const v=s.map[i];if(!v)continue;
  const near=neighbors(i);
  const moist=s.source&&near.some(j=>j===14||s.pools.includes(j)||s.stream&&(j===22||j===27));
  if(flooded.includes(i)){
   s.age[i]=Math.max(0,s.age[i]-dt);
   s.wet[i]=0;
   continue
  }
  const watered=s.wet[i]>0||s.weather==='rain';
  if(s.weather==='dry'&&!grown[i]&&!watered&&!sheltered(s.map,s,i)){
   s.age[i]=Math.max(0,s.age[i]-.65*dt);
   continue
  }
  const speed=(1+.15*Math.max(0,...occupied.filter(([,j])=>near.includes(j)).map(([id])=>s.huts[id])))*(watered?2:s.weather==='dry'&&!moist?.55:1)*(moist?1.25:1)*(v===3&&near.some(j=>grown[j]===2)?1.4:1)*(s.irrigated?1.15:1);
  s.wet[i]=Math.max(0,s.wet[i]-dt);
  s.age[i]=Math.min(DAYS[v],s.age[i]+(dt+pulse)*speed);
  if(grown[i]===3){
   s.fruit[i]+=dt;
   if(s.fruit[i]>=30){s.fruit[i]-=30;s.harvest=Math.min(60,s.harvest+1)}
  }
 }
}

function phase(s){
 const t=(s.clock/2)%80;
 return t<46?'День':t<54?'Закат':t<74?'Ночь':'Рассвет'
}
function forecast(s){return Math.floor(s.clock/75)%2?'rain':'dry'}
function house(s,id){
 const level=s.huts[id]||0;
 if(!['frog','rabbit','butterfly','deer'].includes(id)||residents(s)[id]<0||level>=2||s.lights<level+1)return false;
 commit(s);s.lights-=level+1;s.huts[id]=level+1;return true
}
function catchLight(s,i){
 if(s.clock-s.lastGlow<(phase(s)==='Ночь'?2:4))return false;
 s.lastGlow=s.clock;s.lights+=phase(s)==='Ночь'?2:1;
 if(s.map[i])s.age[i]=Math.min(DAYS[s.map[i]],s.age[i]+6);
 return true
}

// One-island experimental adapter. Independent reconstruction of eco-r1 from the report.
const GENES=['water','yield','nutrition','growth','seeds','drought','size'];
function ecoValid(g){return Array.isArray(g)&&g.length===7&&ECO.validGenome(ECO.genomeOf(g))}
function ecoNew(){return {day:0,cursor:0,water:12,food:[0,0],animals:[0,0],plants:[],window:[],stable:0,restored:false,lines:[{id:0,name:'Златолист',g:[2,2,2,2,1,1,1],count:2,parents:[]},{id:1,name:'Медоцвет',g:[2,1,1,2,3,0,1],count:3,parents:[]},{id:2,name:'Серебряный мох',g:[1,1,1,2,2,2,1],count:2,parents:[]}],runs:[],serial:0,manual:{},pages:[],finished:false}}
function ecoDemand(g){return g[0]+Math.floor(g[6]/2)}
function ecoFood(g,h=ecoDemand(g)){const r=ecoDemand(g);return [Math.floor(g[1]*g[2]*h/r),Math.floor((g[4]+g[3]-1)*h/(2*g[1]*g[2]*r))]}
function ecoMorph(g){const [f,n]=ecoFood(g);return g[6]>=3?3:n>=2?4:f>=3?3:g[5]>=2?1:2}
// Canonical ARCH-20 ecology; adapt the existing UI's array-shaped state.
function ecoSnapshot(e){
 const island=ECO.createIsland({stage:2});
 Object.assign(island,{day:e.day,cursor:e.cursor??e.day,water:e.water,food:e.food.slice(),animals:e.animals.slice(),stable:e.stable,restored:e.restored,window:e.window.map(x=>({...x,overflow:x.overflow??0}))});
 island.plants=e.plants.map(p=>({id:'p'+p.cell,cell:p.cell,lineId:String(p.line),progress60:p.progress,stress:p.stress}));
 island.ledger=e.plants.filter(p=>p.batch>0&&p.batchDay===e.day).map(p=>({plantId:'p'+p.cell,day:e.day,remaining:p.batch}));
 island.manual={water:Object.keys(e.manual).filter(i=>e.manual[i]>0&&e.plants.some(p=>p.cell===+i)).map(i=>'p'+i),cleared:!!e.clearedToday};
 const lines=Object.fromEntries(e.lines.map(l=>[String(l.id),{id:String(l.id),genome:ECO.genomeOf(l.g)}]));return {island,lines};
}
function ecoStep(e){
 const z=structuredClone(e),{state,balances,events}=ECO.advance(ecoSnapshot(e));
 Object.assign(z,{day:state.day,cursor:state.cursor,water:state.water,food:state.food,animals:state.animals,window:state.window,stable:Math.min(5,state.stable),restored:state.restored,manual:{},clearedToday:false});
 z.plants=state.plants.map(p=>{const a=balances.allocations.find(x=>x.cell===p.cell),g=z.lines.find(l=>l.id===+p.lineId).g,r=ecoDemand(g),v=a.received,h=v===0?0:Math.min(r,v+Number(balances.dry)*Math.min(g[5],r-1));return {cell:p.cell,line:+p.lineId,progress:p.progress60,stress:p.stress,h,v,batch:state.ledger.find(b=>b.plantId===p.id)?.remaining??0,batchDay:z.day}});
 z.last={dry:balances.dry,inflow:balances.replenishment,overflow:balances.overflow,used:balances.available-balances.end,stress:events.some(x=>x.type==='Wilt'),death:events.some(x=>x.type==='Death'),hunger:balances.hungry.some(Boolean)};return z;
}
const ecoTarget=(g,goal)=>SEARCH.targetValue(ECO.genomeOf(g),goal);
const ecoDry=g=>SEARCH.dryProduction(ECO.genomeOf(g));
const ecoAdaptGoal=g=>SEARCH.adaptationGoal(ECO.genomeOf(g));
function ecoContext(e){return JSON.stringify([e.day,e.water,e.animals,e.plants,e.lines,e.manual,e.clearedToday??false])}
function ecoSearch(e,{method,parents,plant,goal,strength='soft',seed=41,budget=64}){
 const context=ecoSnapshot(e);if(method==='sa'){const p=e.plants.find(p=>p.cell===plant);if(!p)throw Error('NoBatch');goal=goal??ecoAdaptGoal(e.lines.find(l=>l.id===p.line).g)}else goal=goal??'fruit';
 const run=SEARCH.search({method,parents:parents?.map(String),plantId:plant==null?undefined:'p'+plant,goal,strength,seed,budget,context});
 const convert=x=>x?{...x,g:GENES.map(k=>x.genome[k]),f:x.score,used:x.water}:null;
 return {method,best:convert(run.best),offspring:convert(run.offspring),nfe:run.nfe,trace:run.trace.evaluations.map(convert),parents,plant,goal,seed,context:ecoContext(e),runId:run.runId,status:run.status,improved:run.improved,selectionPlan:run.trace.selectionPlan??null};
}
function ecoPlant(e,id,cell){if(e.restored||e.plants.some(p=>p.progress>=240&&neighbors(p.cell).includes(cell)))return false;const l=e.lines.find(x=>x.id===id);if(!l||l.count<1||e.plants.length>=6||!CELLS.includes(cell)||e.plants.some(p=>p.cell===cell))return false;l.count--;e.plants.push({cell,line:id,progress:0,stress:0,batch:0});return true}
function ecoHarvest(e,cell){const p=e.plants.find(x=>x.cell===cell);if(!p?.batch||p.batchDay!==e.day)return false;e.lines.find(l=>l.id===p.line).count+=p.batch;p.batch=0;return true}
function ecoCommit(e,run,name){if(!run?.offspring||!ecoValid(run.offspring.g)||!name.trim()||run.context!==ecoContext(e)||e.runs.some(x=>x.runId===run.runId))return null;const parents=run.method==='ga'?run.parents:[e.plants.find(p=>p.cell===run.plant)?.line];if(run.method==='ga'){if(!parents.every(id=>e.lines.find(l=>l.id===id)?.count>0))return null;parents.forEach(id=>e.lines.find(l=>l.id===id).count--)}if(run.method==='sa'){const p=e.plants.find(x=>x.cell===run.plant);if(!p?.batch||p.batchDay!==e.day)return null;e.lines.find(l=>l.id===p.line).count+=p.batch-1;p.batch=0}const id=Math.max(...e.lines.map(l=>l.id))+1;const line={id,name:name.trim().slice(0,32),g:run.offspring.g.slice(),count:1,parents};e.lines.push(line);e.runs.push({...run,id});return line}

// Optional light-funded action: only maturity changes; no food, batch or water is granted.
function ecoLightGrow(s,cell){
 const p=s?.eco?.plants.find(p=>p.cell===cell);
 if(!p||!Number.isInteger(s.lights)||s.lights<3||p.progress>=360)return false;
 s.lights-=3;p.progress=360;if(p.progress===360)p.lightMatured=true;return true;
}

return {N,TERRAIN,CELLS,SOURCE,neighbors,pairs,rng,cost,budget,valid,habitats,sheltered,risk,flooding,floodRisk,objective,evaluate,initial,snapshot,commit,undo,place,awaken,repair,cross,insert,applyCross,anneal,applyWind,won,SNAGS,wild,reserve,landscape,blocked,restored,diverse,DAYS,syncGarden,mature,residents,advance,phase,forecast,house,catchLight,GENES,ecoValid,ecoNew,ecoDemand,ecoFood,ecoMorph,ecoStep,ecoSearch,ecoPlant,ecoHarvest,ecoCommit,COST,NAMES,BUDGET,SOURCE_COST,LIMIT,ecoTarget,ecoDry,ecoAdaptGoal,ecoLightGrow,ecoSnapshot};})();
/* EDEN v3 factories */
// Browser build can embed this factory verbatim after ECO and SEARCH.
function createBreeding(ECO, SEARCH) {
 const RULESET='eden-breeding-v3-r3', MAX_T=.2;
 const START=[{temperature:.16,cooling:.90},{temperature:.12,cooling:.85},{temperature:.04,cooling:.65}];
 const copy=x=>structuredClone(x);
 const valid=l=>!!l&&Array.isArray(l.g)&&l.g.length===7&&ECO.validGenome(ECO.genomeOf(l.g))&&Number.isFinite(l.temperature)&&l.temperature>=0&&l.temperature<=MAX_T&&Number.isFinite(l.cooling)&&l.cooling>=.6&&l.cooling<=.95&&Number.isSafeInteger(l.generation)&&l.generation>=0;
 const assert=l=>{if(!valid(l))throw Error('InvalidBreedingLine')};
 const seeded=seed=>{if(!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw Error('InvalidSeed');return SEARCH.searchRng(seed)};
 const genome=l=>ECO.genomeOf(l.g);
 const traits=l=>{assert(l);const g=genome(l);return {water:SEARCH.demand(g),food:SEARCH.production(g),dry:SEARCH.dryProduction(g).food,goal:SEARCH.adaptationGoal(g),temperature:l.temperature,cooling:l.cooling,mutationProbability:l.temperature/MAX_T}};
 // All distinct one-point combinations, including parental copies, no fitness ranking.
 function cross(a,b,seed){assert(a);assert(b);const rng=seeded(seed), pool=new Map();
  for(const [x,y] of [[a,b],[b,a]])for(let cut=1;cut<7;cut++){
   const g=x.g.slice(0,cut).concat(y.g.slice(cut));if(!ECO.validGenome(ECO.genomeOf(g)))continue;
   if(!pool.has(g.join(',')))pool.set(g.join(','),{g,temperature:(a.temperature+b.temperature)/2,cooling:(a.cooling+b.cooling)/2,generation:1+Math.max(a.generation,b.generation),cut,sources:[x.id,y.id]});
  }
  const options=[...pool.values()];for(let i=options.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[options[i],options[j]]=[options[j],options[i]]}
  return options.map((l,i)=>({...l,option:i,traits:traits(l)}));
 }
 function migrateLine(line){const defaults=START[line.id]??{temperature:.10,cooling:.85};const l={...copy(line),temperature:line.temperature??defaults.temperature,cooling:line.cooling??defaults.cooling,generation:line.generation??0};assert(l);return l}
 function focusGene(region,parent){return region===5?5:3}
 function seedStep(parent,seed,zone,focus=3){
  assert(parent);
  const rng=seeded(seed),origin=genome(parent),goal=SEARCH.adaptationGoal(origin);
  const score=g=>focus===5?.24*g[5]+.05*g[3]:.18*g[3]+.035*g[5];
  let current=parent.g.slice(),best=current,t=parent.temperature,nfe=1;
  const before=score(current),steps=[];
  let value=before,peak=value;
  for(let k=0;k<20&&t>0&&best[focus]<(focus===5?3:4);k++){
   const choices=[];
   for(const j of [3,5])for(const d of [-1,1]){
    const g=current.slice();g[j]+=d;
    if(g[3]+g[5]<=Math.max(focus===5?0:5,parent.g[3]+parent.g[5])&&SEARCH.adaptationAllowed(origin,ECO.genomeOf(g),'strong'))choices.push(g)
   }
   if(!choices.length)break;
   const candidate=choices[Math.floor(rng()*choices.length)],next=score(candidate),delta=next-value;
   const probability=delta>=0?1:Math.exp(delta/t),u=rng(),accepted=u<probability;
   nfe++;steps.push({candidate,delta,probability,u,accepted,t});
   if(accepted){current=candidate;value=next;if(next>peak){best=current;peak=next}}
   t*=Math.pow(parent.cooling,.2)
  }
  const child={g:best.slice(),temperature:parent.temperature*parent.cooling,cooling:parent.cooling,generation:parent.generation+1};
  assert(child);
  return {child,trace:{ruleset:RULESET,seed,zone,goal,before,after:peak,delta:peak-before,probability:steps.at(-1)?.probability??null,accepted:peak>before,offered:!!steps.length,candidate:best,temperature:parent.temperature,nextTemperature:child.temperature,nfe,steps}}
 }
 function batch(parent,count,seed,zone,focus){assert(parent);if(!Number.isInteger(count)||count<1||count>parent.g[4])throw Error('InvalidBatch');const rng=seeded(seed);return Array.from({length:count},()=>seedStep(parent,Math.floor(rng()*4294967296),zone,focus))}
 // Pure transaction: regenerate offers from seed, never trust UI-provided genome.
 function commitCross(state,ids,option,seed,name){if(!Array.isArray(ids)||ids.length!==2||ids[0]===ids[1]||typeof name!=='string'||!name.trim())throw Error('InvalidCross');const z=copy(state),a=z.lines.find(l=>l.id===ids[0]),b=z.lines.find(l=>l.id===ids[1]);if(!a||!b||a.count<1||b.count<1)throw Error('NoParentSeeds');const chosen=cross(a,b,seed)[option];if(!chosen)throw Error('InvalidOption');a.count--;b.count--;const {g,temperature,cooling,generation}=chosen;const id=Math.max(...z.lines.map(l=>l.id))+1;z.lines.push({id,name:name.trim().slice(0,32),g,temperature,cooling,generation,count:1,parents:ids.slice()});return z}
 // Seed is supplied by integration from immutable world seed + cell/day/line.
 function harvest(state,cell,seed){const z=copy(state),p=z.plants.find(p=>p.cell===cell);if(!p||!p.batch||p.batchDay!==z.day)throw Error('NoFreshBatch');const parent=z.lines.find(l=>l.id===p.line);assert(parent);const focus=focusGene(z.region,parent);

  const results=batch(parent,p.batch,seed,p.zone??"G",focus);
  z.mutations=(z.mutations||0)+results.filter(r=>r.trace.accepted).length;
  let id=Math.max(...z.lines.map(l=>l.id));for(const {child,trace} of results){const same=z.lines.find(l=>l.g.join(',')===child.g.join(',')&&l.temperature===child.temperature&&l.cooling===child.cooling&&l.generation===child.generation&&l.parents?.length===1&&l.parents[0]===parent.id);if(same){same.count++;trace.childId=same.id}
   else {trace.childId=++id;z.lines.push({id,name:parent.name.split(' · №')[0].slice(0,18)+' G'+child.generation+' · №'+id,...child,count:1,parents:[parent.id]})}}p.batch=0;return {state:z,traces:results.map(r=>r.trace)} }
 return {RULESET,MAX_T,START,valid,traits,cross,focusGene,seedStep,migrateLine,batch,commitCross,harvest};
}

function createBreedingSession(B) {
 function deriveSeed(...parts) {
  let hash = 2166136261;
  for (const part of parts) {
   for (const ch of part + ':') hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619);
  }
  return hash >>> 0;
 }

 function migrate(eco) {
  const crosses = eco.crosses ?? 0;
  if (!Number.isSafeInteger(crosses) || crosses < 0) throw Error('InvalidCrossCounter');
  return {...eco, crosses, lines: eco.lines.map(B.migrateLine)};
 }

 function previewCross(eco, worldSeed, parentIds) {
  const ids = [...parentIds].sort((a,b) => a-b);
  if (ids.length !== 2 || ids[0] === ids[1]) throw Error('InvalidParents');
  const parents = ids.map(id => eco.lines.find(line => line.id === id));
  if (parents.some(line => !line || line.count < 1)) throw Error('NoParentSeeds');
  const seed = deriveSeed('cross', worldSeed, ...ids, eco.crosses);
  const context = JSON.stringify([worldSeed, eco.day, eco.crosses, parents]);
  return {ids, seed, context, options: B.cross(...parents, seed)};
 }

 function commitCross(eco, worldSeed, preview, option, name) {
  const current = previewCross(eco, worldSeed, preview.ids);
  if (current.context !== preview.context || current.seed !== preview.seed) throw Error('StaleCross');
  const next = B.commitCross(eco, current.ids, option, current.seed, name);
  return {...next, crosses: eco.crosses + 1};
 }

 function freshPlant(eco, cell) {
  const plant = eco.plants.find(plant => plant.cell === cell);
  return plant?.batch > 0 && plant.batchDay === eco.day ? plant : null;
 }

 function harvestSeed(eco, worldSeed, plant) {
  return deriveSeed('harvest', worldSeed, eco.day, plant.cell, plant.line);
 }

 function harvest(eco, worldSeed, cell) {
  const plant = freshPlant(eco, cell);
  if (!plant) return null;
  const {state, traces} = B.harvest(eco, cell, harvestSeed(eco, worldSeed, plant));
  return {state, traces, total: plant.batch};
 }

 return {migrate, previewCross, commitCross, freshPlant, harvest};
}

const B=createBreeding(ECO,SEARCH), V3=createBreedingSession(B);
