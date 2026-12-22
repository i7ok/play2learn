// One projection for painting, movement and the transparent input mesh.
const grove=new Image();
grove.src="data:image/png;base64,%%ffbb33ffbb33ffbb33aa%%";
const props=[[0,0,415,411],[430,42,397,364],[860,0,363,412],[8,428,397,385],[417,433,415,378],[844,422,407,388],[0,822,416,430],[418,822,404,420],[837,814,417,424]];
const quiet=matchMedia('(prefers-reduced-motion: reduce)');
let regionScene=null;
function initialTerrain(e,flat){
 const m=atlasData.islands[e.region],n=m.size,w=n*88+32,h=n*(flat?88:44)+188;
 const cells=Array.from(m.rows.join(''),(k,c)=>{
  const [x,y]=mapPoint(n,c,flat);
  return {x,y,c,k,rand:M.rng(557+c*391+e.region*73),p:e.plants.find(p=>p.cell===c)}
 }).filter(a=>a.k!=='X').sort((a,b)=>a.y-b.y||a.x-b.x);
 const lookup=new Map(cells.map(o=>[o.c,o])),i=e.region;
 for(const o of cells){
  o.rand=M.rng(557+o.c*391+i*73);
  o.near=around(i,o.c).map(c=>lookup.get(c)).filter(Boolean);
  o.bloom=e.restored||o.p?.progress>=240&&!o.p.stress||o.near.some(a=>a.p?.progress>=240&&!a.p.stress);
  o.snag=!o.p&&!o.bloom&&!e.removed.includes(o.c)&&i!==4&&(o.k==='F'?o.c%4===0:o.k==='G'&&(o.c*17+i)%9===0);
  o.wet=o.k==="W"||o.k==="J"||o.k==="P"&&e.weather==="Паводок";o.gate=o.near.some(a=>'AE'.includes(a.k));
 }
 return {e,cells,w,h,last:-100,dirty:true};
}
function field(){
 const e=s.eco,i=e.region,n=atlasData.islands[i].size;
 regionScene=initialTerrain(e,flat);
 const {cells,w,h}=regionScene;
 const edge=cells.filter(o=>!'AEW'.includes(o.k)).at(-1);
 const preview=structuredClone(e);sunrise(preview);
 for(const o of cells)if(o.p)o.next=preview.plants.find(p=>p.cell===o.c)?.progress??o.p.progress;

 return `<div class="stage" style="width:${fieldZoom*100}%;height:${fieldZoom*100}%"><canvas id="groundLayer" width="${2*w}" height="${2*h}"></canvas><canvas id="biome" width="${2*w}" height="${2*h}"></canvas><svg id="mesh" viewBox="0 0 ${w} ${h}">${cells.map(({x,y,c,k})=>`<g data-cell="${c}" transform="translate(${x},${y})"><title>${atlasData.legend[k]} · ${1+Math.floor(c/n)}, ${c%n+1}</title><path class="tile" d="${flat?'M-44 -44h88v88h-88Z':'M0 -22L44 0 0 22 -44 0Z'}"/></g>`).join('')}${cells.map(o=>cropBadge(o,e)).join('')}
 ${cells.filter(o=>'AE'.includes(o.k)&&!letterSeen(i,o.k)).map(({x,y,k})=>`<g data-letter="${k}" tabindex="0" role="button" aria-label="Письмо Хранительницы" transform="translate(${x-14},${y-76}) scale(.38)"><title>Письмо Хранительницы</title>${relicArt[3]}</g>`).join('')}
 <image pointer-events="none"  href="${dressed('spirit_se_0').src}" x="${edge.x-29}" y="${edge.y-45}" width="59" height="59"><title>Совет духа</title></image><rect id="edgeFriend" x="${edge.x-16}" y="${edge.y-40}" width="32" height="35" fill="transparent"><title>Совет духа</title></rect></svg><span id="edgeWords"></span></div>`;
}
function staticLandscape(scene,layer=$('groundLayer'),flatView=flat){
 const flat=flatView;
 const {e,cells,w,h}=scene,i=e.region,n=atlasData.islands[i].size;

 const g=layer.getContext('2d');g.scale(2,2);
 const lookup=new Map(cells.map(o=>[o.c,o]));
 const place=(im,x,y,w,h)=>{if(ready(im))g.drawImage(im,x-w/2,y-h,w,h)};
 const rock=(id,x,y,w,h)=>place(islandImages['world/'+id],x,y,w,h);
 const prop=(j,x,y,w)=>{if(!ready(grove))return;const rect=props[j],h=w*rect[3]/rect[2];g.drawImage(grove,...rect,x-w/2,y-h,w,h)};
 const shade=(x,y,w)=>{g.fillStyle='#231a374a';g.beginPath();g.ellipse(x,y,w,w*.28,0,0,Math.PI*2);g.fill()};
 const solid=(x,y,color)=>{g.beginPath();if(flat)g.rect(x-44,y-44,88,88);else traceDiamond({x,y},g,44.5,22.4);g.fillStyle=color;g.fill()};
 const tint=(name,x,y,w,h,filter)=>{g.save();g.filter=filter;rock(name,x,y,w,h);g.restore()};
 const wet=k=>k==='W'||k==='J'||k==='P'&&e.weather==='Паводок';
 const front=c=>c%n===n-1||!lookup.has(c+1)||!lookup.has(c+n);
 const density=e.plants.filter(p=>p.progress>=240&&!p.stress).length;
 // Two staggered cliff courses, with darker stone below the rim.
 if(!flat)for(const course of [1,0])for(const {x,y,c,rand,bloom} of cells)if(front(c)){
  const deep=course?95+rand()*30:68+rand()*13;
  tint(bloom&&i!==4?'cliff_green':'cliff_dry',x,y+deep,92,deep+21,course?'brightness(.66) saturate(.7)':i===4?'grayscale(1) brightness(1.68) sepia(.47) hue-rotate(165deg) saturate(2.4)':i===3?'brightness(.75)':'none');
 }
 for(const o of cells){
  const {x,y,k,c,rand,bloom,wet}=o,ash=k==='B'&&!e.soil.includes(c)&&!e.restored;
  const snow=i===4||k==='I',dry=!bloom||ash||k==='H';
  const tile=wet?'water':snow||k==='L'?'stone':dry?'dry':'grass';
  solid(x,y,wet?'#46bacb':snow?'#d3e2f6':dry?'#a56b44':'#7b9751');
  g.save();g.clip();
  if(flat){g.translate(x,y);g.scale(1.03,1.03);g.rotate(Math.PI/4);g.scale(1.42,2.84);g.translate(-x,-y)}
  g.save();g.translate(x,y);g.scale(.751,.751);drawIsland('tile_'+tile,{x:0,y:0},1,g);g.restore();
  const wash=wet?(i===4?(e.weather==='Заморозок'?'#d2f3ffda':'#83d9ff66'):'#008ba033'):snow?(k==='I'?'#86ccecc2':'#edf8fff0'):!bloom?(k==='F'?'#2b252c9c':k==='P'?'#395364a1':k==='H'?'#ffd67d76':k==='B'?'#332433aa':['','#40313b59','#46444c6f','#702b2470','','#4f2c404d'][i]):ash?'#37243899':k==='F'?'#07372791':k==='P'?'#149d8d85':k==='H'?'#ffcd8266':i===1?'#09653e50':i===3&&!bloom?'#793a3566':'#fbe76d17';
  g.fillStyle=wash;g.fillRect(x-48,y-25,96,50);
  for(let j=0;j<68;j++){g.fillStyle=j%3?'#fff9d82e':'#2516381e';g.fillRect(x+rand()*88-44,y+rand()*44-22,rand()*4+1,1.6)}
  g.restore();
  if(!flat&&wet){
   const corners=[[0,-22],[44,0],[0,22],[-44,0]];
   [c-n,c%n===n-1?-1:c+1,c+n,c%n?c-1:-1].forEach((a,j)=>{
    if(lookup.get(a)?.wet||!lookup.has(a)&&((i===1&&c===35&&j===2)||(i===2&&c===58&&j===2)))return;
    const [u,v]=corners[j],[r,t]=corners[(j+1)%4];
    for(let b=0;b<12;b++){const f=b/12;rock('boulder',x+u+(r-u)*f,y+v+(t-v)*f+rand()*4,7+rand()*8,5+rand()*6)}
   })
  }
 }
 for(const o of cells){
  const {x,y,c,p,k,rand,near,gate,bloom}=o;
  g.save();g.translate(x,y);
  const shore=near.some(a=>a.wet),size=flat?0.48:gate?.59:1;
  if(flat){g.font='bold 11px Georgia';g.fillStyle='#19332d';g.fillText(atlasData.legend[k].split(' ')[0],-38,35,76)}
  g.scale(size,size);
  if(!flat&&front(c)&&!o.wet){
   for(let j=0;j<4;j++){
    const dx=rand()*65-32,dy=21-Math.abs(dx)/2;
    if(i===4){g.fillStyle='#c1eaff';g.beginPath();g.moveTo(dx,dy);g.lineTo(dx+5,dy-1);g.lineTo(dx+3,dy+7+rand()*19);g.fill()}
    else if(bloom)prop(1,dx,dy+7,9+rand()*12);
   }
  }
  if(k==='A'||k==='E'){shade(0,6,34);rock('ruin',0,13,91,78)}
  else if(k==='T'){
   for(let j=0;j<12;j++){const a=j*Math.PI/6;rock('boulder',Math.cos(a)*37,Math.sin(a)*16+4,15,12)}
   shade(0,7,61);if(e.restored||density>=3)prop(8,0,19,e.restored?164:118);else prop(2,0,17,91)}
  else if(k==='J')prop(4,0,22,78);
  else if(k==='M'){
   shade(0,10,38);
   rock('boulder',-16,9,54,39);rock('boulder',17,12,46,34);
   if(!flat&&(y<250||c%4===0))prop(6,0,12,55+rand()*53);
   else if(c%3===0)drawCrop(g,'snow',0,8,47);
   else drawCrop(g,'ice',0,13,37+rand()*32);
  }
  else if(k==='L'){shade(0,7,28);prop(5,0,12,52+rand()*29)}
  else if(o.wet){if(!flat&&bloom&&k==='W'&&i!==4&&rand()<.4)prop(3,14,9,26)}
  else if(k==='H'&&!flat){
   shade(0,11,39);
   rock('boulder',-15,13,51,32);rock('boulder',13,14,54,38);
   rock('boulder',-4,2,47,38);rock('boulder',28,11,16,13);
   if(bloom)sprite('grass',-22,10,.42,52,g)
  }
  else if(!p){
   if(i===4||k==='I'){
    if(k==='I'){
     g.strokeStyle='#edffff';g.lineWidth=1.6;g.beginPath();g.moveTo(-17,5);g.lineTo(-1,-3);g.lineTo(3,0);g.lineTo(15,-7);g.stroke();
     if(!gate&&c%3===0)drawCrop(g,'ice',8,9,32);
    }else if(rand()<.075&&!gate)drawCrop(g,'ice',0,11,32);
    else if(bloom&&rand()<.45)drawCrop(g,'ice',0,6,17);
    else if(rand()<.25)drawCrop(g,'ice',10,7,21);
   }else if(!bloom){
    // Leave the seed bed clear. Dark stumps mark forest and silt marks the floodplain.
    if(i===3&&k==='B'&&e.soil.includes(c)){
     shade(0,6,24);sprite('sprout',0,4,.43,52,g)
    }else if(k==='F'){
     shade(0,6,21);
     if(o.snag)rock('tree_dry',0,10,66,79);
     else{rock('boulder',-10,6,23,14);rock('boulder',8,8,12,10)}
    }else if(k==='H')rock('boulder',6,7,30,21);
    else if(k==='P'){
     g.fillStyle='#badadb99';for(let j=0;j<4;j++)g.fillRect(rand()*30-17,rand()*12-5,6+rand()*7,2)
    }else if(o.snag)rock('tree_dry',0,8,51,55);
    else if(rand()<.24)rock('boulder',-6,7,16+rand()*14,14);
    else{
     g.strokeStyle=i===3?'#3d222a80':'#462c2b66';g.lineWidth=1.4;
     g.beginPath();g.moveTo(-13,-3);g.lineTo(-3,1);g.lineTo(5,0);g.lineTo(12,5);g.moveTo(-3,1);g.lineTo(-6,6);g.stroke()
    }
   }else if(k==='F'){
    if(c%3===0)prop(1,12,10,23);
   }else if(k==='B'&&!e.soil.includes(c)&&!e.restored){
    rock('boulder',11,4,13+rand()*18,16)
   }else if(k==='H'){rock('boulder',4,8,39,26);sprite('grass',-17,6,.45,52,g)}
   else if(k==='P'||shore){prop(3,-9,12,31+rand()*20);sprite('reed',15,4,.65,52,g)}
   else if(i===3&&!bloom){if(c%4===0)prop(5,0,10,38);else rock('tree_dry',0,4,42,43)}
   else{
    const r=rand();
    if(!gate&&r<.12&&i!==3)prop(2,0,8,40);
    else if(i===1||bloom)prop(1,-8,10,22+rand()*19);
    else sprite('grass',3,6,.53,52,g);
    if(bloom)sprite('flower',16,9,.54,52,g);
   }
  }
  g.restore()
 }
 // The stream leaves through the south-west edge, never through the centre of a tile.
 if(!flat&&(i===1||i===2)){
  const source=lookup.get(i===1?21:13),out=lookup.get(i===1?35:58);
  if(i===1){
   for(const [dx,dy] of [[-13,-8],[0,-13],[15,-8]])rock('boulder',source.x+dx,source.y+dy,29,25);
   for(let j=0;j<12;j++){
    g.fillStyle=j%2?'#cdf8ffb0':'#81dcec99';g.beginPath();g.ellipse(source.x+Math.sin(j*4)*10,source.y-5+Math.cos(j)*3,4,1.5,0,0,7);g.fill()
   }
  }
  const x=out.x-22,y=out.y+11;
  scene.fall={x,y};
 }
 if(scene===regionScene&&tool==='clear')for(const o of cells)if(o.snag)document.querySelector('#mesh [data-cell="'+o.c+'"]')?.classList.add('cutHere');
 scene.base=layer;scene.dirty=false;
}
function drawCrop(g,id,x,y,width){
 if(!ready(atlasImage))return;
 const box=creatureRect(id),height=width*box[3]/box[2];
 g.drawImage(atlasImage,...box,x-width/2,y-height,width,height)
}
function paintRegion(t){
 const scene=regionScene,el=$('biome');
 if(!scene||!el||!el.isConnected||t-scene.last<32)return;
 const {e,w,h,cells}=scene,i=e.region;
 if(scene.e!==s.eco)return;
 if(!ready(floraAtlas)||!ready(grove)||!ready(atlasImage)||!['tile_grass','tile_water','cliff_dry','cliff_green','waterfall','ruin','tree_pine'].every(key=>ready(islandImages['world/'+key])))return;
 if(scene.dirty)staticLandscape(scene);
 scene.last=t;
 const g=el.getContext('2d');g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.clearRect(0,0,w,h);
 const time=quiet.matches?0:t/1000;
 for(const {x,y,k,p,c,wet,next} of cells){
  if(wet){g.fillStyle='#e3ffffcf';for(let j=0;j<3;j++)g.fillRect(x-14+j*11+6*Math.cos(time*2+j+c),y-6+j*5,4+3*Math.sin(time+c),1.6)}
  if(p?.watered)sprite('icon_drop',x-19,y-22,.42,52,g);
  if(k==='L'||k==='E'&&e.restored||k==='T'&&e.restored){
   const yy=y-(k==='T'?65:16),r=24+4*Math.sin(time*3+c);
   const light=g.createRadialGradient(x,yy,0,x,yy,r);light.addColorStop(0,k==='L'?'#ff9321ac':'#fffb9efa');light.addColorStop(1,'#ffb02800');g.fillStyle=light;g.fillRect(x-r,yy-r,2*r,2*r);
  }
  if(p){
   const l=lineFor(p);g.save();g.translate(x,y+5);
   if(p.stress)g.filter='sepia(.9) brightness(.74)';
   const kind=plantKind(l),im=plantImage(l),growth=Math.min(1,p.progress/360);
   const width=[[],[74,49,42,87],[67,54,47,82],[74,51,46,78],[53,44,43,70],[74,51,44,76]][i][kind]*(.22+.78*Math.sqrt(growth))*(flat?.8:1);
   const height=width*im.height/im.width;
   g.fillStyle='#28152e55';g.beginPath();g.ellipse(0,2,width*.37,width*.1,0,0,Math.PI*2);g.fill();
   g.drawImage(im,-width/2,7-height,width,height);
   g.restore();
   if(growth<1)growthBar(g,x,y+12,(p.progress+(next-p.progress)*Math.min(1,seconds/DAY_SECONDS))/360);
   if(p.stress){g.font='bold 18px Georgia';g.fillStyle='#9c3224';g.fillText('!',x+19,y-27)}
  }
 }
 if(scene.fall){
  const {x,y}=scene.fall;
  cascade(g,x,y,time,1,.5);
  if(i===1)for(const c of [21,28,35]){
   const pt=cells.find(o=>o.c===c),f=(time*.8)%1;
   g.fillStyle='#eaffff';g.fillRect(pt.x-44*f,pt.y+22*f,6,2);
  }
 }
 if(e.day&&e.day%4===0&&!flat){
  for(let z=0;z<80;z++){
   const x=(z*103+time*118)%w,y=(z*53+time*(i===2?200:17))%h;
   g.fillStyle=['','#ffebacaa','#a3eaffad','#ff942b99','#ffffffcc','#c5b5b0aa'][i];
   g.fillRect(x,y,i===1?10:3,i===2?12:2)
  }
 }
 const green=cells.filter(o=>o.bloom&&!o.snag&&!o.p?.stress&&'GFPHBI'.includes(o.k));
 habitatNames[i].forEach((name,j)=>{
  if(!e.animals[j]||!green.length)return;
  const flight=name==='Феникс',owl=name==='Сова',flying=flight||owl||name==='Бабочка';
  const dry=green.filter(o=>!o.wet);
  const pool=flying||name==='Лягушка'||!dry.length?green:dry;
  for(let n=0;n<e.animals[j];n++){
  const id=i*100+j*10+n,step=roam(id,pool,time,flying,name);
  const dx=Math.sin(time*2+id);
  g.save();g.translate(step.x+(flying?3*dx:0),step.y+10);
  g.beginPath();g.ellipse(0,0,18,5,0,0,Math.PI*2);g.fillStyle='#17152560';g.fill();
  g.translate(0,flight?-88+7*dx:flying?-47+8*dx:name==="Лягушка"?-Math.abs(Math.sin(time*5+id))*step.hop:0);g.scale(step.face,1+.03*Math.sin(3*time));
  if(name==='Ящерица'){g.rotate(.085*Math.sin(time*6+id));g.scale(1.13,.7)}
  const old=({Олень:'deer',Лягушка:'frog',Бабочка:'butterfly'})[name];
  if(old)sprite(old+'_'+(Math.floor(time*4)%2),0,0,1.16,52,g);
  else if(owl)flyingOwl(g,time,id);
  else if(name==='Лиса')walkingFox(g,time,id,step);
  else drawCrop(g,name,0,0,flight?89:owl?37:name==='Скорпион'||name==='Ящерица'?37:54);
  g.restore();
  }
 });
 if(!flat){
  const amount=i===4?(e.weather==='Заморозок'?145:65):i===3?32:e.restored?44:17;
  for(let j=0;j<amount;j++){
   const u=30+(j*179)%(w-60)+Math.sin(time+j)*11,v=(j*47+time*(i===4?33:-14)+1e6)%h;
   g.fillStyle=i===4?'#fff':i===3?'#ffad41':'#fff59b';g.globalAlpha=.52+.45*Math.sin(time*2+j);g.fillRect(u,v,2+j%3,2+j%3)
  }g.globalAlpha=1
 }
}

const floraAtlas=new Image(),plantCache=new Map();
floraAtlas.src='data:image/png;base64,%%fabc1234fabc1234fabc%%';
const floraBoxes=[[12,88,348,240],[395,23,300,320],[734,34,338,300],[1108,0,316,350],
 [8,363,353,332],[380,364,315,346],[740,378,334,320],[1087,361,353,334],
 [7,714,353,353],[369,749,352,306],[729,714,346,361],[1091,705,355,378]];
function plantKind(l){
 if(l.id>=0&&l.id<4&&!l.parents?.length)return l.id;
 if(l.g[6]>=3)return 3;
 if(l.g[1]*l.g[2]>=2)return 0;
 return l.g[4]>=3?1:2
}
function plantImage(l,i=s.eco.region||0){
 if(!i)return images[['','moss','mushroom','oak','flower'][M.ecoMorph(l.g)]];
 const k=plantKind(l),key=i*4+k;
 if(plantCache.has(key))return plantCache.get(key);
 const id=[[20,9,13,12],[19,13,2,12],[8,9,10,11],[4,5,6,7],[0,1,2,3],[20,5,2,7]][i][k];
 const img=id>=12?grove:floraAtlas;
 if(!img.naturalWidth)return images.sprout;
 const box=id>=12?props[id-12]:floraBoxes[id];
 const clip=document.createElement('canvas');clip.width=186;clip.height=Math.round(186*box[3]/box[2]);
 const brush=clip.getContext('2d');brush.imageSmoothingQuality='high';
 brush.drawImage(img,...box,0,0,clip.width,clip.height);
 clip.src=clip.toDataURL();plantCache.set(key,clip);return clip
}

const pathsByAnimal=new Map();
function roam(id,pool,t,flying,name){
 let a=pathsByAnimal.get(id);
 if(!a||!pool.includes(a.to)){
  const start=pool[(id*7+Math.floor(id/10))%pool.length];
  a={from:start,to:start,at:t-.1,duration:0,face:1,visits:new Map()};
  pathsByAnimal.set(id,a)
 }
 if(t>=a.at+a.duration){
  a.from=a.to;
  a.visits.set(a.from,t+Math.sin(id+t)*.25);
  const options=pool.filter(o=>o!==a.from&&(flying||a.from.near.includes(o)));
  const score=o=>(a.visits.get(o)??-10)+.1*Math.sin(id*71+o.c*19+t);
  a.to=options.sort((u,v)=>score(u)-score(v))[0]||a.from;
  a.at=t;a.duration=.32+Math.hypot(a.from.x-a.to.x,a.from.y-a.to.y)/({Скорпион:12,Ящерица:24,Лягушка:21,Олень:27,Лиса:36,'Горный козёл':22,'Снежный барс':30,Сова:46,Бабочка:33,Феникс:51}[name]||25);
  if(a.from.x!==a.to.x)a.face=a.from.x<a.to.x?-1:1
 }
 const q=Math.max(0,Math.min(1,(t-a.at)/a.duration)),f=q*q*(3-2*q);
 return {x:a.from.x+(a.to.x-a.from.x)*f,y:a.from.y+(a.to.y-a.from.y)*f,face:a.face,hop:a.from===a.to?0:4,pace:a.from===a.to?0:4*q*(1-q),stride:f*Math.hypot(a.to.x-a.from.x,a.to.y-a.from.y)*Math.PI/9}
}
