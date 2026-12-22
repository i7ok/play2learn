// Letters stay with the campaign when its local island state is replaced.
function letterSeen(i,gate){return Array.isArray(s.letters)&&s.letters.includes(i+gate)}
function letterText(i,gate){return i&&gate==='A'?trailNotes[i]:gateStories[i]}
function letterTitle(i,gate){return islands[i][0]+(i?(gate==='A'?' · У входа':' · У выхода'):'')}
function envelope(){return '<svg viewBox="0 0 80 80" aria-hidden="true">'+relicArt[3]+'</svg>'}
function flyLetter(origin){
 const book=$('journal'),target=book.getBoundingClientRect();
 if(quiet.matches||!target.width||!origin?.width||!book.animate)return;
 const mail=document.createElement('div');mail.className='flyingMail';mail.innerHTML=envelope();
 document.body.append(mail);
 const x=origin.left+origin.width/2-24,y=origin.top+origin.height/2-24;
 const endX=target.left+target.width/2-24,endY=target.top+target.height/2-24;
 const pose=(a,b,r,z)=>'translate('+a+'px,'+b+'px) rotate('+r+'deg) scale('+z+')';
 const flight=mail.animate([
   {transform:pose(x,y,0,.8)},
   {transform:pose(x+(endX-x)*.32,Math.max(9,Math.min(y,endY)-65),-16,1.4),offset:.42},
   {transform:pose(endX,endY,8,.48),opacity:1,offset:.93},
   {transform:pose(endX,endY,0,.12),opacity:0}
 ],{duration:850,easing:'cubic-bezier(.25,.75,.45,1)'});
 flight.oncancel=()=>mail.remove();
 flight.onfinish=()=>{mail.remove();book.animate([{filter:'brightness(1.7)'},{filter:'brightness(1)'}],{duration:490})};
}
function gateLetter(entry=false,source){
 const i=chapter(),gate=entry||!i?'A':'E',id=i+gate;
 if(letterSeen(i,gate))return letterArchive(id);
 const origin=source?.getBoundingClientRect();
 modal(`<section class="keeperLetter"><small>ПИСЬМО ХРАНИТЕЛЬНИЦЫ</small><h2>${letterTitle(i,gate)}</h2>
 <blockquote>${letterText(i,gate)}</blockquote><p>Твоя Хранительница</p>
 <div class="actions"><button id="letterGoals">Цели острова</button><button id="cancel" class="primary">Убрать в дневник</button></div></section>`);
 function finish(goals){
  if(!letterSeen(i,gate)){s.letters=[...(Array.isArray(s.letters)?s.letters:[]),id];save()}
  close();flyLetter(origin);
  if(goals)(i?regionPlan:plan)();
  else toast('Дневник · Письма Хранительницы');
 }
 bind('cancel',()=>finish(false));bind('letterGoals',()=>finish(true));
}
function letterArchive(selected){
 const ids=Array.isArray(s.letters)?s.letters.filter(id=>typeof id==='string'&&/^(0A|[1-5][AE])$/.test(id)):[];
 const current=ids.includes(selected)?selected:ids.at(-1);
 const i=current?Number(current[0]):0;
 modal(`<section class="letters"><h2>Письма Хранительницы</h2>
 ${current?`<div class="shelf"><nav>${ids.slice().sort().map(id=>`<button data-read="${id}" aria-pressed="${id===current}">${letterTitle(+id[0],id[1])}</button>`).join('')}</nav>
 <article class="keeperLetter">${envelope()}<h3>${letterTitle(i,current[1])}</h3><blockquote>${letterText(i,current[1])}</blockquote><p>Твоя Хранительница</p></article></div>`:'<p>Здесь останутся прочитанные письма. Ищи конверты у арок островов.</p>'}
 <div class="actions"><button id="cancel">На остров</button></div></section>`);
 folio(2);bind('cancel',close);
 $('dialog').querySelectorAll('[data-read]').forEach(b=>b.onclick=()=>letterArchive(b.dataset.read));
}
function cropBadge({x,y,c,p},e){
 if(!p||e.restored)return '';
 const grow=p.progress<360;
 if(!grow&&(!p.batch||p.batchDay!==e.day))return '';
 const label=grow?'Ускорить рост за 3 света · в запасе '+s.lights:'Собрать семена · '+p.batch;
 const labelIcon=grow?'<circle cx="12" cy="12" r="5" fill="#ffd05c"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2" stroke="#ffe9a4" stroke-width="1.8" stroke-linecap="round"/>':'<image href="'+images.icon_seed.src+'" width="22" height="22" y="1"/>';
 return `<g class="readySeed" ${grow?'data-grow':'data-collect'}="${c}" tabindex="0" role="button" aria-label="${label}" transform="translate(${x-18},${y-(flat?37:45)}) scale(.8)">
 <title>${label}</title><rect x="-2" y="-3" width="50" height="30" fill="transparent" stroke="none"/>
 <rect width="46" height="24" rx="12" fill="${grow?'#6e401d':'#164939'}" stroke="#ffdb83" stroke-width="1.8"/>${labelIcon}
 <text x="${grow?27:22}" y="17" font-family="system-ui" font-size="15" font-weight="bold" fill="#fff9d7">${grow?'3':'+'+p.batch}</text></g>`;
}
document.addEventListener('keydown',ev=>{
 const b=ev.target.closest?.('#mesh [role="button"]');
 if(b&&['Enter',' '].includes(ev.key)){ev.preventDefault();b.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
});

// Small botanical icons use one coordinate system at every display scale.
function traitIcon(type){
 const shapes={
  water:'<path fill="#4eb7d6" stroke="#246b89" d="M12 2C10 6 4 11 4 15a8 8 0 0 0 16 0c0-4-6-9-8-13Z"/><path d="M8 15q0 3 3 4" stroke="white" fill="none"/>',
  fruit:'<path stroke="#684121" d="M12 9Q13 4 10 2"/><path fill="#649947" d="M12 6Q13 0 21 2Q19 8 12 6"/><path fill="#e66b45" stroke="#ab4930" d="M12 9C3 4 1 14 6 20q2 3 6 1q4 2 6-1c5-6 3-16-6-11Z"/><path d="M7 14q0-2 2-2" stroke="#ffe8bc" fill="none"/>',
  nectar:'<g fill="#fbcb60" stroke="#b6742b">'+[0,72,144,216,288].map(a=>'<ellipse cx="12" cy="6" rx="3.6" ry="5" transform="rotate('+a+' 12 12)"/>').join('')+'</g><circle cx="12" cy="12" r="4" fill="#99511e"/>',
  growth:'<path d="M12 22V11" stroke="#275a37"/><path d="M12 16Q1 16 2 6Q12 6 12 16M12 12Q11 2 22 2Q22 12 12 12Z" fill="#6fa855" stroke="#34663e"/>',
  seed:'<path fill="#c19850" stroke="#795529" d="M5 20Q-1 8 20 3Q23 24 5 20Z"/><path d="M4 21 16 9" stroke="#fff1c6"/>'
 };
 return '<svg class="traitIcon" viewBox="0 0 24 24" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">'+shapes[type]+'</svg>';
}
function traitCard(line){
 const t=B.traits(line),g=line.g,i=s.eco.region||0;
 const stat=(icon,label,n)=>`<span>${traitIcon(icon)}${label}<b>${n}</b></span>`;
 const pairs=[['Размер',g[6]],['Ген воды',g[0]],['Стойкость к засухе',g[5]],['В засуху · плоды / нектар',t.dry.join(' / ')],['Поколение',line.generation],['Температура',temp(t.temperature)],['Охлаждение','×'+temp(t.cooling)],['Шаги отжига','до 20']];
 return `<span class="sortInfo"><span class="botany"><img src="${plantImage(line).src}" alt=""><span>Ген воды <b>${g[0]}</b><br>Размер <b>${g[6]}</b><br>Стойкость <b>${g[5]}</b></span></span>
 <span class="harvestStats">${stat('water','Расход воды',t.water)}${stat('fruit','Плоды',t.food[0])}${stat('nectar','Нектар',t.food[1])}${stat('growth','Рост',g[3])}${stat('seed','Семена',g[4])}</span>
 <span class="dietList">${yieldFor(i,g).map((v,j)=>`<span title="${chain(i,j)}"><b>+${v}</b> ${sources[i][j]} → ${consumers[i][j].toLowerCase()}</span>`).join('')}</span>
 <span class="genetics">${pairs.map(([k,v])=>`<span>${k}<b>${v}</b></span>`).join('')}</span></span>`;
}
function pageItems(list,items,limit,initial=0){
 if(!items.length)return;
 list.style.setProperty('--cols',Math.min(limit,items.length));
 if(items.length<=limit)return;
 const nav=document.createElement('div');nav.className='pagesUI';
 nav.innerHTML='<button type="button" aria-label="Предыдущая страница">‹</button><span aria-live="polite"></span><button type="button" aria-label="Следующая страница">›</button>';
 list.after(nav);
 let index=0;
 const pages=Math.ceil(items.length/limit);
 function turn(n){
  index=Math.min(pages-1,Math.max(n,0));
  items.forEach((b,i)=>b.hidden=Math.floor(i/limit)!==index);
  nav.firstChild.disabled=index===0;nav.lastChild.disabled=index===pages-1;
  nav.children[1].textContent=(index+1)+' / '+pages;
  fitPaper();
 }
 nav.firstChild.onclick=()=>turn(index-1);nav.lastChild.onclick=()=>turn(index+1);
 turn(Math.floor(Math.max(0,initial)/limit));
}
function arrangeCollection(){
 const d=$('dialog');
 if(d.querySelector('.region'))return;
 const capacity=innerWidth<600?1:innerWidth<840?2:innerWidth<1110?3:4;
 const section=d.querySelector('.atlas:has(.eco-cards),.atlas.breed,.atlas.herbarium');
 if(section){
  const list=section.querySelector(':scope > .eco-cards,:scope > .breed-grid');
  const btn=document.createElement('button');btn.className='changeStats';btn.type='button';
  function toggle(extra){
   section.classList.toggle('showGenes',extra);
   btn.textContent=extra?'Урожай и рост':'Наследование и засуха';
   btn.setAttribute('aria-pressed',String(extra));fitPaper()
  }
  btn.onclick=()=>toggle(!section.classList.contains('showGenes'));
  list.before(btn);toggle(false);
  const cards=[...list.children];
  pageItems(list,cards,capacity,cards.findIndex(c=>c.querySelector('[data-breed-parent]')?.dataset.breedParent===d.dataset.lastParentId));
  const parents=section.querySelector('details:has(.breed-grid)');
  if(parents){
   const grid=parents.querySelector('.breed-grid');
   pageItems(grid,[...grid.children],Math.min(2,capacity));
   parents.ontoggle=()=>{section.classList.toggle('showParents',parents.open);fitPaper()};
  }
 }
 for(const sel of ['.wind-sources','.sunChoices']){
  const grid=d.querySelector(sel);
  if(grid)pageItems(grid,[...grid.children],capacity*2);
 }
 const goals=d.querySelector('.atlas .pages:has(#islandChecklist) #islandChecklist');
 if(goals)pageItems(goals,[...goals.children],innerHeight<700?2:3);
 const ancestry=d.querySelector('.family-children');
 if(ancestry)pageItems(ancestry,[...ancestry.children],3);
 const left=d.querySelector('.book-left');
 if(left){
  const list=document.createElement('div');list.className='discoveries';
  const items=[...left.querySelectorAll(':scope > p')];
  left.append(list);list.append(...items);
  pageItems(list,items,innerHeight<690?2:3);
 }
 const right=d.querySelector('.book-right');
 if(right){
  const entries=[...right.querySelectorAll(':scope > blockquote')];
  if(entries.length>1){
   const list=document.createElement('div');right.querySelector('h3').after(list);list.append(...entries);
   pageItems(list,entries,1,entries.length-1);
  }
 }
 d.querySelectorAll('details').forEach(el=>el.addEventListener('toggle',fitPaper));
 fitPaper();
}
let paperFrame=0;
function fitPaper(){
 cancelAnimationFrame(paperFrame);
 paperFrame=requestAnimationFrame(()=>{
  const d=$('dialog');
  if(!d||$('modal').hidden||d.querySelector('.region'))return;
  d.style.removeProperty('zoom');d.style.removeProperty('max-height');
  const available=Math.min(innerHeight*.92,$('modal').clientHeight-16);
  const extra=d.offsetHeight-d.clientHeight;
  const needed=d.scrollHeight+extra;
  if(needed>available&&available>0){
   const z=Math.min(1,available/needed);
   const zoom=Math.max(innerWidth<650?.92:.8,z-.01);
   d.style.zoom=String(zoom);
   d.style.setProperty('max-height',Math.floor(available/zoom)+'px','important');
  }
 })
}
window.addEventListener('resize',fitPaper);

// The stream keeps its lip aligned to the isometric shore.
function cascade(g,x,y,time,size,slope){
 g.save();g.translate(x,y);g.scale(size,size);g.transform(1,slope,0,1,0,0);
 g.lineCap='round';g.lineJoin='round';
 const flow=g.createLinearGradient(0,-3,0,112);
 ['#e1ffff','#6bdbec','#349bcce6','#78daf4ca','#d8fbff69','#efffff00'].forEach((color,n)=>flow.addColorStop([0,.08,.32,.64,.89,1][n],color));
 g.beginPath();g.moveTo(-22,0);g.bezierCurveTo(-25,20,-16,63,-24,112);g.lineTo(26,112);
 g.bezierCurveTo(17,59,26,19,22,0);g.quadraticCurveTo(0,-5,-22,0);g.fillStyle=flow;g.fill();
 for(let j=0;j<14;j++){
  const u=-21+j*3.2,phase=j*2.4,drift=Math.sin(time*1.2+phase)*1.6;
  const veil=g.createLinearGradient(0,0,0,100+10*Math.sin(phase));
  veil.addColorStop(0,'#f5ffffbf');veil.addColorStop(.37,j%3?'#efffff38':'#0c76ad55');veil.addColorStop(1,'#dcffff00');
  g.beginPath();g.moveTo(u,-1);g.bezierCurveTo(u+drift,20,u*.89+drift,56,u*1.1+drift,110);
  g.strokeStyle=veil;g.lineWidth=1.8+1.2*Math.sin(phase);g.stroke();
 }
 for(let j=0;j<32;j++){
  const f=(time*(.72+.07*(j%5))+j*.618)%1,u=Math.sin(17*j+1)*19;
  const v=f*f*108,xx=u*(1+f*.05)+Math.sin(j+time*2)*1.4;
  g.globalAlpha=(1-f)*.78;g.strokeStyle='#f4ffff';g.lineWidth=.8+j%3*.46;
  g.beginPath();g.moveTo(xx,v);g.quadraticCurveTo(xx-.6,v+4,xx+Math.sin(j),v+4+13*f);g.stroke();
 }
 for(let j=0;j<17;j++){
  const u=j*2.6-21,f=Math.sin(j*7+time*3);
  g.globalAlpha=.8;g.fillStyle='#e6ffff';g.beginPath();g.ellipse(u,-.8+f,2.6,1.9+f*.64,0,0,Math.PI*2);g.fill()
 }
 g.globalAlpha=1;g.transform(1,-slope,0,1,0,0);
 for(let j=0;j<9;j++){
  const f=(time*.48+j*.618)%1,u=Math.sin(j*8)*19*(1+f),v=86+26*f;
  const mist=g.createRadialGradient(u,v,1,u,v,12+f*10);
  mist.addColorStop(0,'#edffff69');mist.addColorStop(1,'#e6fcff00');
  g.globalAlpha=Math.sin(Math.PI*f)*.84;g.fillStyle=mist;g.fillRect(u-23,v-23,46,46)
 }
 g.restore()
}
// Draw only the specified part of the original atlas. Each joint has a local pivot.
function atlasPart(g,species,outline){
 const box=creatureRect(species);
 g.save();g.clip(new Path2D(outline));g.drawImage(atlasImage,...box,box[0],box[1],box[2],box[3]);g.restore()
}
function flyingOwl(g,t,id){
 if(!ready(atlasImage))return;
 const phase=t*9.6+id,beat=Math.sin(phase),tip=Math.sin(phase-.7);
 g.save();g.translate(0,-19-1.5*beat);g.scale(.114,.114);
 function wing(far){
  g.save();g.translate(far?-53:28,0);g.scale(far?-.82:1,far?.88:1);
  g.rotate(-.1+.74*beat);
  const plume=g.createLinearGradient(0,-8,0,100);
  plume.addColorStop(0,far?'#654435':'#97633c');plume.addColorStop(.42,'#cc924d');plume.addColorStop(1,'#493026');
  g.beginPath();g.moveTo(-15,12);g.quadraticCurveTo(50,-75,145,-38);g.lineTo(155,15);g.quadraticCurveTo(83,98,-15,61);g.closePath();
  g.fillStyle=plume;g.fill();g.translate(105,-15);g.rotate(.23+.46*tip);
  for(let n=6;n>=0;n--){
   const length=198-n*15;
   g.save();g.rotate(-.19+n*.153);g.fillStyle=plume;g.strokeStyle='#4b3024';g.lineWidth=3;
   g.beginPath();g.moveTo(-18,-17);g.quadraticCurveTo(length*.66,-28,length,-5);
   g.quadraticCurveTo(length*.93,22,-10,19);g.closePath();g.fill();g.stroke();
   g.strokeStyle='#edc68a';g.lineWidth=6;g.beginPath();g.moveTo(length*.65,-12);g.lineTo(length*.70,10);g.stroke();g.restore()
  }
  g.restore()
 }
 wing(true);
 g.save();g.translate(-173,-182);
 atlasPart(g,'Сова','M46 8H349V302L268 298L189 310L116 292L46 245Z');
 g.restore();wing(false);
 g.save();g.translate(-173,-182);
 atlasPart(g,'Сова','M46 8H270L211 141L169 192L150 259L79 234L46 165Z');
 g.restore();g.restore()
}
function walkingFox(g,t,id,step){
 if(!ready(atlasImage))return;
 const phase=step.stride+id,pace=step.pace,bob=pace*7*Math.cos(2*phase);
 g.save();g.scale(.157,.157);g.translate(-1050,-364);
 function leg(front,near){
  const a=phase+(front?0:1.42)+(near?0:Math.PI);
  const x=(front?988:1102)+(near?9:-14),y=(front?245:196)+bob;
  const dx=(front?-20:19)+pace*48*Math.sin(a);
  const dy=(front?119:116)-bob-(near?0:10)-pace*27*Math.max(0,Math.cos(a));
  const bend=(front?16:-18)+dx*.38;
  g.save();g.translate(x,y);g.lineCap='round';
  const stroke=(color,width,first,mid,end)=>{
   g.beginPath();g.moveTo(...first);g.lineTo(...mid);g.lineTo(...end);g.lineWidth=width;g.strokeStyle=color;g.stroke();
  };
  stroke('#3d2220',35,[0,0],[bend,dy*.44],[dx,dy]);
  stroke(near?'#793e2c':'#462822',28,[0,0],[bend,dy*.44],[dx,dy]);
  stroke(near?'#c3622c':'#843820',32,[-4,-8],[bend*.6,dy*.24],[bend,dy*.41]);
  stroke(near?'#422526':'#29191b',24,[bend,dy*.54],[dx,dy-5],[dx-15,dy-2]);
  g.restore()
 }
 leg(true,false);leg(false,false);
 g.save();g.translate(1107,131+bob);g.rotate(.12*Math.sin(t*2.6+id));g.translate(-1107,-131);
 atlasPart(g,'Лиса','M1085 0H1254V191L1192 201L1133 179L1095 142Z');g.restore();
 g.save();g.translate(0,bob);
 atlasPart(g,'Лиса','M856 0H1095V70Q1159 121 1127 206L1095 212L1060 223L1025 260L987 280L963 279L935 265L856 315Z');g.restore();
 leg(true,true);leg(false,true);
 g.save();g.translate(0,bob);
 atlasPart(g,'Лиса','M856 110H992L1023 210L997 258L959 286L912 276L856 313Z');
 g.restore();g.restore()
}
