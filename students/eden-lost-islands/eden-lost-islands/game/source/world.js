const matureGoal=[2,4,5,6,7,9];
const terrain=(i,c)=>atlasData.islands[i].rows.join('')[c];
function around(i,c){
 const n=atlasData.islands[i].size;
 return [c-n,c+n,...(c%n?[c-1]:[]),...(c%n<n-1?[c+1]:[])].filter(x=>x>=0&&x<n*n);
}
const habitatNames=[[],['Олень','Сова'],['Лягушка','Ящерица'],['Лиса','Скорпион'],['Горный козёл','Снежный барс'],['Олень','Бабочка','Лягушка','Феникс']];
const needs=[[],['Две поляны у леса и 8 порций листьев','Два соседних дерева размером от 3 в лесу'],['Две соседние посадки в пойме','Укрытие у двух свободных высот','Переживи паводок с тремя разными сортами и всеми животными'],['6 плодородных клеток и 9 мышей','Посадка у лавы и свободный пепел','Выращивай два разных сорта. На пепле нужен сорт с геном воды 1 и урожаем от двух плодов. Сохрани всех животных в жару.'],['Посадка у скал и зрелый сорт с ростом 4 в мороз','Соседние растения и козёл','В мороз сохрани двух потомков с температурой до 0,05. Укрытием служит растение размером от 2 с геном воды 1 и температурой до 0,05.'],['Дерево в лесу с геном воды 1 и размером от 3','Поляна и 6 нектара','Растение в пойме','Три сорта, 3 воды и урожай от двух плодов при гене воды 1 на пепле или льду. Для искры нужен такой урожай со стойкостью 3 на любой грядке.']];
// [population target, food pool, portions per animal]
const diets=[[],[[2,0,4],[2,1,1]],[[2,0,2],[3,1,2]],[[3,0,3],[3,1,1]],[[3,0,2],[4,1,2]],[[4,0,2],[3,1,2],[3,0,1],[1,1,1]]];
const hazards=['Засуха','Буря','Паводок','Жара','Заморозок','Пепельная буря'];
const hazardEffect=['','Ветер замедляет рост на полянах.','Вода затапливает пойму и замедляет рост.','Пепел повышает расход воды у неустойчивых растений.','В мороз козлам нужны побеги с ростом 4. Семена не созревают.','Приток воды падает до 9. На льду мороз, на пепле жара.'];
function bred(e){
 const mature=e.plants.filter(p=>p.progress===360&&!p.stress);
 return mature.some(p=>{
  const child=e.lines.find(l=>l.id===p.line);
  if(child?.parents?.length!==1)return false;
  const hybrid=e.lines.find(l=>l.id===child.parents[0]);
  if(hybrid?.parents?.length!==2||new Set(hybrid.parents).size!==2)return false;
  if(child.generation!==hybrid.generation+1||child.temperature!==hybrid.temperature*hybrid.cooling||child.cooling!==hybrid.cooling)return false;
  return mature.some(q=>q.line===hybrid.id)&&child.g[0]===1;
 });
}
const breedTask='Вырасти гибрид и его потомка с водой 1. Скрести сорта в «Ростках», собери семена гибрида через «Ветер» и посади одно. Сохрани оба растения.';
const meals=[['Плоды','Нектар'],['Листья','Полёвки'],['Мошки','Жуки'],['Мыши','Сверчки'],['Побеги','Зайцы'],['Листья','Нектар','Мошки','Искры']];
// Resource units model carrying capacity, not literal prey born from crops.
const sources=[['Плоды','Нектар'],['Листья','Семена и укрытия'],['Влажный опад','Цветы и зелень'],['Зёрна и укрытия','Травы'],['Побеги','Подлесок'],['Листья','Нектар','Опад','Сияние']];
const webNotes=['Плоды кормят кроликов, нектар привлекает бабочек.',
'Олени объедают листья. В укрытиях под деревьями полёвки находят семена, а совы охотятся на полёвок.',
'Во влажном опаде развиваются личинки мошек. Мошками питаются лягушки. Зелень кормит жуков, за которыми охотятся ящерицы.',
'В траве живут сверчки — добыча скорпионов. Зёрна привлекают мышей, за ними приходят лисы.',
'В мороз козлам нужны побеги сорта с ростом 4. Зайцы находят корм и укрытие в подлеске. На зайцев охотится снежный барс.',
'Листья кормят оленей, нектар — бабочек. Опад поддерживает мошек для лягушек. Древо дарит фениксу искру за зрелый сорт с геном воды 1, стойкостью 3 и урожаем от двух плодов.'];
const consumers=[['Кролик','Бабочка'],...habitatNames.slice(1)];
const indirect=[[],[1],[0,1],[0,1],[1],[2]];
function chain(i,j){
 const lag=indirect[i].includes(j);
 return sources[i][j]+(lag?' → '+meals[i][j].toLowerCase():'')+' → '+consumers[i][j].toLowerCase()
}
function foodWeb(e){
 const i=e.region,prior=e.support||[];
 e.support=e.mealStock.slice();
 for(const j of indirect[i])e.mealStock[j]=Math.min(e.support[j],prior[j]||0);
}
function yieldFor(i,g){
 const [f,n]=M.ecoFood(g),leaf=f+Number(g[6]>=3),flies=f+Number(g[3]>=3);
 return [[f,n],[leaf,n+Number(g[6]>=3)],[flies,n+Number(g[5]>=2)],[f+Number(g[5]>=2),n+Number(g[3]>=3)],[f+Number(g[0]===1),n+Number(g[6]>=2)],[leaf,n,flies,Number(g[0]===1&&f>=2&&g[5]===3)]][i]
}
function feed(e,tests){
 const stock=diets[e.region],previous=e.animals;
 e.leftover=e.mealStock.slice();
 e.rations=[];e.animals=stock.map(([limit,k,cost],j)=>{
  const available=e.mealStock[j],cap=tests[j]?Math.min(limit,Math.floor(available/cost)):0;
  const old=previous[j]||0,n=old+Math.sign(cap-old),used=tests[j]?Math.min(available,n*cost):0;
  e.leftover[j]-=used;e.rations.push({available,used,cap,habitat:tests[j]});
  tests[j]=n===limit&&cap===limit;return n
 });
}
function disturb(e){e.settled=0;e.anchor=null;if(e.region)e.stable=0}
function holdGate(e,ok){
 const key=JSON.stringify([e.animals,e.plants.map(p=>[p.cell,p.line])]);
 if(!ok||e.plants.some(p=>p.stress||p.progress!==360))disturb(e);
 else if(e.anchor!==key){disturb(e);e.anchor=key}
 else e.settled=Math.min(5,e.settled+1);
 if(e.region)e.stable=e.settled;
 return e.settled===5
}
const renewal=e=>e.region===5||e.plants.some(p=>p.progress===360&&!p.stress&&e.lines.find(l=>l.id===p.line).g[3]===4);
const firstGarden=e=>renewal(e)&&[0,1,2].every(id=>e.plants.some(p=>p.line===id))&&e.plants.every(p=>p.progress===360&&!p.stress);
for(let i=1;i<=5;i++)needs[i].push(breedTask);
for(let i=1;i<=5;i++)needs[i].push((i===5?'':'Рост 4 хотя бы у одного · ')+'Зрелые растения без стресса · '+matureGoal[i]);
function specialist(l,type){
 const [w,y,n,a,q,d,z]=l.g;
 return w===1&&(type==='fruit'?y*n>=2:type==='cold'?z>=2&&l.temperature<=.05:z>=3);
}
const liveCount=e=>e.plants.filter(p=>p.progress===360&&!p.stress).length;
const windows=[5,5,5,5,5,5];
function establish(i){
 const e=V3.migrate(M.ecoNew());

 e.lines.push(B.migrateLine({id:3,name:'Дуб великан',g:[2,1,1,2,1,1,3],parents:[],count:3,temperature:.06,cooling:.75}));
 // Existing saves keep their own stock. Only fresh landings receive a new kit.
 const kits=[null,
  [['Цветущая вишня',4,3,2],['Лесной папоротник',2,5,1],['Мох тенистый',3,5,3],['Дуб великан',5,3,3]],
  [['Речная рябина',3,3,3],['Кувшинка',5,4,4],['Рогоз',4,3,3],['Пойменная ива',2,5,2]],
  [['Огнеплод',4,5,2],['Дымоцвет',3,5,2],['Алоэ пепельное',6,5,3],['Чёрная сосна',2,5,2]],
  [['Можжевельник',3,5,2],['Подснежник',4,3,3],['Ягель',5,4,3],['Северная ель',4,5,2]],
  [['Златолист',4,5,2],['Звёздный цвет',5,4,4],['Серебряный мох',5,5,2],['Кедр истоков',3,5,1]]
 ];
 e.lines.forEach((l,j)=>{const [name,count,gene,value]=kits[i][j];l.name=name;l.count=count;l.g[gene]=value;if(!M.ecoValid(l.g))throw Error('Seed kit '+i+' / '+j)});
 return {...e,region:i,animals:diets[i].map(()=>0),removed:[],soil:[],visits:[],weather:'Тихое утро',event:false};
}
function sow(e,id,c){
 const l=e.lines.find(l=>l.id===id);
 if(!l?.count||e.restored||e.plants.length>=atlasData.islands[e.region].cap||!/^[GFPHBI]$/.test(terrain(e.region,c))||e.plants.some(p=>p.cell===c))return false;
 disturb(e);l.count--;e.plants.push({line:id,cell:c,zone:terrain(e.region,c),progress:0,stress:0,batch:0});return true;
}
function sunrise(e){
 if(e.restored)return;
 const i=e.region,kind=c=>terrain(i,c),near=c=>around(i,c),line=p=>e.lines.find(l=>l.id===p.line);
 const special=++e.day%4===0;
 e.weather=(special?hazards:['','Рассеянный свет','Тихая вода','Сухой день','Оттепель','Тёплый день'])[i];
 const inflow=i===5&&special?9:[0,11,9,7,9,12][i],available=Math.min(24,e.water+inflow);
  e.water=available;e.food=[0,0];e.mealStock=diets[i].map(()=>0);
 for(const p of e.plants){
  const k=kind(p.cell),g=line(p).g,heat=k==='B'&&special,cold=i===4&&special||k==='I'&&special;
  const cost=Math.max(1,M.ecoDemand(g)+(k==='H'||heat?Math.max(0,2-g[5]):0)-(k==='P'?2:0));
  const due=cost-(p.watered===true?1:0);delete p.watered;
  const ok=e.water>=due;e.water-=Math.min(due,e.water);p.stress=ok?0:p.stress+1;
  p.batch=0;
  if(!ok)continue;
  if(k==='B'&&g[0]<=2&&g[5]>=1)e.soil=[...new Set([...e.soil,p.cell,...near(p.cell).filter(x=>kind(x)==='B')])];
  const slow=cold||i===1&&special&&k==='G'||k==='F'||k==='P'&&special||k==='B'&&!e.soil.includes(p.cell);
  p.progress=Math.min(360,p.progress+(slow?65:135)*g[3]);
  if(p.progress===360){
   p.batchDay=e.day;p.batch=cold?0:g[4];
   yieldFor(i,g).forEach((v,j)=>e.mealStock[j]+=v);
   M.ecoFood(g).forEach((v,j)=>e.food[j]+=v);
  }
 }
 const healthy=e.plants.every(p=>!p.stress);
 e.plants=e.plants.filter(p=>p.stress<3);
 e.last={inflow,used:available-e.water,stress:!healthy};
 const live=e.plants.filter(p=>p.progress===360&&!p.stress);
 const at=k=>live.filter(p=>kind(p.cell)===k),adj=(p,k)=>near(p.cell).some(x=>kind(x)===k);
 const pair=a=>a.some(p=>a.some(q=>near(p.cell).includes(q.cell)));
 const variety=new Set(live.map(p=>line(p).g.join())).size;
 const open=k=>atlasData.islands[i].rows.join('').split('').filter((v,c)=>v===k&&!e.plants.some(p=>p.cell===c)).length;
 const goat=live.some(p=>adj(p,'M'))&&(!special||live.some(p=>line(p).g[3]===4));
 const tests=[null,
 [at('G').filter(p=>adj(p,'F')).length>=2,pair(at('F').filter(p=>line(p).g[6]>=3))],
 [pair(at('P')),open('H')>=2&&live.some(p=>adj(p,'H')),variety>=3],
 [e.soil.length>=6,open('B')>0&&live.some(p=>adj(p,'L')),variety>=2&&at('B').some(p=>specialist(line(p),'fruit'))],
 [goat,goat&&pair(live)&&live.some(p=>specialist(line(p),"cold")),live.filter(p=>line(p).generation>0&&line(p).temperature<=.05).length>=2],
 [at('F').some(p=>specialist(line(p),'tall')),at('G').length>0,at('P').length>0,variety>=3&&[...at('B'),...at('I')].some(p=>specialist(line(p),'fruit'))&&e.water>=3]][i];
 foodWeb(e);feed(e,tests);
 tests.push(bred(e));
 tests.push(renewal(e)&&live.length>=matureGoal[i]&&live.length===e.plants.length);
 if(special&&healthy&&tests.slice(0,-2).every(Boolean)&&live.length>=matureGoal[i])e.event=true;
 if(i>=2&&i<=4)tests[2]&&=e.event;
 e.visits=tests;e.restored=holdGate(e,healthy&&tests.every(Boolean));
}

// Local illustrations. Forty-eight units per species, origin at the centre.
