function creatureRect(name){return ({'Сова':[46,8,303,381],'Ящерица':[439,46,386,330],'Лиса':[856,0,398,390],'Скорпион':[23,403,384,385],'Горный козёл':[442,395,358,398],'Снежный барс':[848,437,406,341],'Феникс':[8,789,410,465],snow:[455,794,342,452],ice:[846,798,401,438]})[name];}
function visitor(name){
 const sprite={'Олень':'deer_0','Лягушка':'frog_0','Бабочка':'butterfly_0'}[name];
 if(sprite)return `<image x="-32" y="-32" width="64" height="64" href="${images[sprite].src}"/>`;
 return fauna(name,0,0,name==='Феникс'?67:name==='Сова'?43:56)
}
const atlasImage=new Image(),pieces=new Map();
atlasImage.src='data:image/png;base64,%%abcdef0123456789abcd%%';
function fauna(name,x,y,width){
 const [sx,sy,w,h]=creatureRect(name);
 if(!atlasImage.naturalWidth)return '';
 if(!pieces.has(name)){
  const c=document.createElement('canvas');c.width=144;c.height=Math.round(144*h/w);
  const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(atlasImage,sx,sy,w,h,0,0,c.width,c.height);pieces.set(name,c.toDataURL())
 }
 const height=width*h/w;
 return `<image href="${pieces.get(name)}" x="${x-width/2}" y="${y-height/2}" width="${width}" height="${height}"/>`
}
let walking=false,walkOnly=false;
function trail(region,start,end){
 const prev=new Map([[start,null]]);
 for(const [cell] of prev){
  if(cell===end)break;
  for(const next of around(region,cell))if(!prev.has(next)&&'AEGFPHBIJ'.includes(terrain(region,next)))prev.set(next,cell);
 }
 if(!prev.has(end))return [];
 const path=[];
 for(let c=end;c!==null;c=prev.get(c))path.unshift(c);
 return path;
}
function mapPoint(n,c,topView=flat){
 const r=Math.floor(c/n),b=c%n;
 return topView?[60+b*88,98+r*88]:[n*44+16+(b-r)*44,92+(b+r)*22];
}
const cloakFilters=['none','hue-rotate(95deg)','hue-rotate(255deg)'];
function walkToCell(c,done){
 const e=s.eco,m=atlasData.islands[e.region],rows=m.rows.join('');
 if(!trail(e.region,e.lastCell??rows.indexOf('A'),c).length){
  toast(atlasData.legend[rows[c]]+' · сюда нет пути');return
 }
 e.lastCell=c;
 done();
}
function attachMapControls(){
 const box=$('landscape');box.onscroll=()=>{if(box.isConnected)eScroll=[box.scrollLeft,box.scrollTop]};let dragStart=null,dragged=false;
 box.addEventListener('pointerdown',ev=>{
  dragged=false;if(ev.pointerType==='touch'||fieldZoom<=1)return;
  dragStart=[ev.clientX,ev.clientY,box.scrollLeft,box.scrollTop]
 });
 box.addEventListener('pointermove',ev=>{
  if(!dragStart||!ev.buttons)return;
  const [x,y,l,t]=dragStart,dx=ev.clientX-x,dy=ev.clientY-y;
  if(Math.hypot(dx,dy)>6){dragged=true;box.setPointerCapture(ev.pointerId);box.scrollTo(l-dx,t-dy)}
 });
 box.onpointerup=box.onpointercancel=()=>dragStart=null;
 box.addEventListener('click',ev=>{if(dragged){ev.stopImmediatePropagation();dragged=false}},true);
}
const outfitFrames=new Map();
function dressed(id,index=cloak){
 const original=images[id],key=id+'-'+index;
 if(!index||!original?.naturalWidth)return original;
 if(outfitFrames.has(key))return outfitFrames.get(key);
 const layer=document.createElement('canvas');
 layer.width=original.naturalWidth;layer.height=original.naturalHeight;
 const brush=layer.getContext('2d');brush.drawImage(original,0,0);
 const frame=brush.getImageData(0,0,layer.width,layer.height),rgb=frame.data;
 for(let j=0;j<rgb.length;j+=4){
  const [r,g,b,a]=rgb.subarray(j,j+4);
  if(!a||g<=r||g<=b+15)continue;
  const shade=Math.min(255,g+6);
  if(index===1){rgb[j]=b;rgb[j+1]=g*.85;rgb[j+2]=shade}
  else {rgb[j]=shade;rgb[j+1]=b*.65+g*.25;rgb[j+2]=g*.55}
 }
 brush.putImageData(frame,0,0);const img=new Image();img.src=layer.toDataURL();outfitFrames.set(key,img);return img;
}

let eScroll=[0,0],fieldZoom=1,flat=false,rate=1,seconds=0;
const repeatShape=(n,f)=>Array.from({length:n},(_,j)=>f(j)).join('');
function portrait(l){
 const i=s.eco.region||0;
 return `<div class="mealList">Вклад зрелого растения за сутки${yieldFor(i,l.g).map((v,j)=>'<div><b>+'+v+'</b> '+chain(i,j)+'</div>').join('')}</div><div class="geneline"><img alt="" style="width:74px;height:76px;object-fit:contain" src="${plantImage(l).src}"><div>Размер ${l.g[6]} · Ген воды ${l.g[0]}<br>Стойкость к засухе ${l.g[5]}<br>Рост ${l.g[3]} · Семена ${l.g[4]}</div></div>`;
}
const regionalKey='Рисунок показывает взрослое растение. Для скрещивания сравнивай размер, ген воды и выход плодов. Высокое дерево расходует дополнительную воду. Тепло повышает шанс принять временное ухудшение.';
function islandTip(e){
 const [a,b,c,d]=e.lines.map(l=>safeText(l.name));
 return ['',`Посади два дерева «${d}» рядом в тени. Для оленя выбери две соседние с лесом поляны и сорт «${a}».`,
 `Посади два растения в серой пойме у воды. Оставь две песчаные высоты свободными. Попробуй «${b}» и ещё два сорта.`,
 `«${c}» возвращает плодородие соседним клеткам. Скрести его с сортом «${a}». Выбери потомка с геном воды 1 и выходом от двух плодов.`,
 `Скрести «${c}» и «${d}» для укрытия. Посади двух потомков ягеля. Собирай семена одного подснежника до роста 4 и замени им исходный сорт.`,
 `Скрести «${c}» с сортом «${d}» для леса и с сортом «${a}» для пепла. Для пепла выбери ген воды 1, от двух плодов и стойкость 2. Собирай семена до стойкости 3 и посади потомка.`][e.region];
}
let focusAnimal=-1;
function habitatHelp(e,j){
 const i=e.region,live=e.plants.filter(p=>p.progress===360&&!p.stress),is=(p,k)=>terrain(i,p.cell)===k,near=(c,k)=>around(i,c).some(a=>terrain(i,a)===k);
 const n=live.filter(p=>is(p,'G')&&near(p.cell,'F')).length;
 const goals=[[],[
 `Вырастите 2 растения на полянах у леса (${n}/2). Попробуйте вишню.`,
 'На двух соседних тёмных клетках леса вырастите деревья размером 3 или больше. Подойдут два дерева сорта «'+safeText(e.lines[3].name)+'».'],
 ['Вырастите два растения на соседних клетках поймы. Подойдёт рогоз.','Вырастите растение рядом с возвышенностью. Оставьте свободными минимум две высоты.'],
 [`Восстановите 6 клеток пепла (${e.soil.length}/6) растениями с геном воды до 2 и стойкостью от 1.`,'Вырастите растение у лавы и оставьте хотя бы одну клетку пепла свободной.'],
 ['Посади ягель у скал. В мороз понадобится ещё и зрелое растение с ростом 4.','Верните козла, вырастите пару соседних растений и укрытие с геном воды 1, размером от 2 и температурой до 0,05.'],
 ['Вырастите в лесу дерево с геном воды 1 и размером от 3. Оленям нужно 8 порций листьев.','Вырастите растение на поляне и получите 6 порций нектара в день.','Вырастите растение в пойме.','На пепле или льду вырастите сорт с геном воды 1 и выходом от двух плодов. Нужны три сорта и запас 3 воды. Искру даёт сорт с геном воды 1, урожаем от двух плодов и стойкостью 3 на любой грядке.']];
 if(!diets[i][j])return needs[i][j]===breedTask?(bred(e)?'Гибрид и потомок созрели':breedTask):needs[i][j];
 const [limit,k,cost]=diets[i][j];
 return goals[i][j]+'<br><b>'+chain(i,j)+'</b><br>'+(indirect[i].includes(j)?'Ресурс вчера и сегодня ограничивает корм. Сегодня '+(e.support?.[j]||0)+'.<br>':'')+meals[i][j]+' · '+cost+' на особь в сутки.<br>Корм '+(e.rations?.[j]?.available||0)+'/'+limit*cost+'　Особей '+e.animals[j]+'/'+limit
}
function habitatCell(i,c,j){
 const k=terrain(i,c),near=t=>around(i,c).some(a=>terrain(i,a)===t);
 if(!'GFPHBI'.includes(k))return false;
 return [[],[k==='G'&&near('F'),k==='F'&&near('F')],[k==='P'&&near('P'),near('H')],[k==='B',near('L')],[near('M'),near('M')],[k==='F',k==='G',k==='P','BI'.includes(k)]][i][j]
}
const forecastRegion=e=>(e.day+1)%4===0?hazards[e.region]:'без перемен';
function regionPlan(){
 const e=s.eco,i=e.region;
 modal(`<section class="atlas"><small>ДНЕВНИК ХРАНИТЕЛЬНИЦЫ</small><h2>${atlasData.islands[i].title}</h2><div class="pages"><article><h3>Цели острова</h3>
 <div id="islandChecklist">${needs[i].map((t,j)=>`<p>${e.visits[j]?'✓':'○'} <b>${habitatNames[i][j]||'Условие'}</b> · ${habitatHelp(e,j)}</p>`).join('')}</div>
 <p>Численность меняется на одну особь в сутки. В карточке сорта указано, сколько корма появится возле взрослого растения. После выполнения целей пять суток сохраняй посадки и численность животных без ручного полива · ${e.stable}/${windows[i]} суток</p></article>
 <article><h3>Подсказка</h3><p>${islandTip(e)}</p><p>Плоды ${e.food[0]} · Нектар ${e.food[1]} · ${waterText(e)||'Вода +'+[0,11,9,7,9,12][i]+' в сутки'}${i===3?' · Почва '+e.soil.length+'/6':''}</p>
 <p>Каждые четвёртые сутки — ${hazards[i]}. ${hazardEffect[i]} Базовый расход равен гену воды плюс половина размера с округлением вниз. Пойма снижает расход, а высоты и горячий пепел могут его повысить.</p>
 <p>«Семена» — выбрать сорт, затем нажать на землю. «Полив» расходует единицу воды заранее. «Ветер» собирает новые семена с наследуемыми изменениями.</p></article></div>
 <div class="actions">${cancel()}<button id="catalog">Книга селекционера</button>${e.restored?'<button id="door" class="primary">К арке</button>':''}</div></section>`);
 bind('catalog',modalBook);bind('cancel',garden);
 if(e.restored)bind('door',()=>{garden();walkToCell(atlasData.islands[i].rows.join('').indexOf('E'),victory)})
}
function regionalHUD(e,m){
 const i=e.region,total=needs[i].length,count=e.visits.filter(Boolean).length;
 if(e.restored)focusAnimal=-1;
 const task=needs[i].findIndex((_,j)=>!e.visits[j]);
 const animals=habitatNames[i],indices=i===5?[Math.max(0,Math.min(2,task)),3]:[0,1];
 const current=indices.map((j,n)=>{
  const name=animals[j],present=e.animals[j]>0,state=present?'good':'waiting';
  const base={'Олень':'deer_0','Лягушка':'frog_0','Бабочка':'butterfly_0'}[name];
  if(!base)visitor(name);
  const icon=base?images[base].src:pieces.get(name);
  const [limit,k,cost]=diets[i][j],target=limit*cost,value=e.rations?.[j]?.available||0,label=meals[i][j];
  return `<button class="eco-animal" id="ecoAnimal${n}" data-index="${j}" title="${needs[i][j]}"><img alt="" ${icon?'src="'+icon+'"':''} style="opacity:${present?1:.48}"><span class="eco-animal-name">${name} <em>${e.animals[j]}/${limit}</em></span><span class="eco-pop">${Array.from({length:limit},(_,q)=>`<i class="${q<e.animals[j]?'filled':''}"></i>`).join('')}</span><span class="eco-food-title">${label} <strong>${value}/${target}</strong></span>${balanceMeter(value,target,state,label)}<small class="eco-status ${state}">${!e.rations?.[j]?.habitat?'Нужно место обитания':value<target?'Не хватает корма':e.animals[j]<limit?'Стая растёт':'Корма хватает'}</small></button>`
 }).join('');
 const panel=$('wildlife'),button=$('plan');panel.hidden=false;panel.innerHTML=lifePanel(e,current,m.cap,count,total);
 panel.querySelector('.eco-heading').replaceWith(button);button.textContent='Цели острова ›';
 document.querySelector('#isle8 small').textContent=(i+1)+'/6 · '+m.title.split(' · ').at(-1);
 document.querySelector('#isle8 h2').textContent='Цели · '+count+'/'+total;
 $('goals').innerHTML=`<b>${e.restored?'Арка открыта':task<0?'Удержи равновесие':animals[task]||'Восстанови остров'}</b><p>${e.restored?'Нажми на выходную арку.':task===total-1?'Созреть должны все. Минимум · '+liveCount(e)+'/'+matureGoal[i]:task<0?'Без изменений · '+e.stable+'/'+windows[i]+' суток':habitatHelp(e,task)}</p>`;
 $('cycle').textContent='День '+e.day+' · '+e.weather;$('gift9').textContent='Архипелаг';
 $('map11').textContent=flat?'▦ Объёмный вид':'▦ Вид сверху';
 $('energy').textContent=seedTotal();$('magic').textContent=e.water;$('lights10').textContent=s.lights||0;
 timeControl.textContent='×'+rate;
 $('ecoClockText').textContent=e.restored?'Остров восстановлен':e.plants.length?'До утра':'Посади растение, чтобы запустить время';
 $('ecoClockFill').style.width=seconds*100/DAY_SECONDS+'%';
 $('ecoNextDay').hidden=e.restored||!e.plants.length;
 $('ecoClockFill').parentElement.hidden=$('ecoNextDay').hidden;
 document.querySelectorAll('.tool').forEach(b=>b.classList.toggle('selected',b.dataset.tool===tool));
 const w=document.querySelector('[data-tool="water"]');w.querySelector('span').textContent='Полив';w.querySelector('small').textContent='Из запаса';
 $('hint').textContent=({moss:'Посадка · '+(e.lines.find(l=>l.id===selectedLine)?.name||'нет семян'),water:'Нажми на растение, чтобы полить заранее.',clear:'Нажми на сухостой или занятую грядку.',mushroom:'Нажми на метку + или собери всё через «Ветер».',tree:'Нажми на растение или землю.'})[tool]||'Выбери растение или подойди к руинам.';
 if(!atlasImage.naturalWidth)atlasImage.addEventListener('load',()=>{if(s.eco===e&&$('landscape'))regionalHUD(e,m)},{once:true});
 for(const cell of regionScene.cells)if(cell.snag)document.querySelector('#mesh [data-cell="'+cell.c+'"]')?.classList.toggle('cutHere',tool==='clear');
 requestAnimationFrame(layoutIslandHUD)
}
let adviceStep=0;
function showAdvice(e,next=false){
 const box=$('edgeWords');if(!box)return;
 const tips=[['','Олени едят листья, а полёвки ищут семена под деревьями.','Рогоз любит пойму. Высоты оставь ящерицам.','В пепле выживают стойкие ростки.','Собирай семена до заморозка.','Оставь три капли воды для феникса.'][e.region],
 'Открой дневник. Я покажу, где посадить растения.',
 'Ветер поможет собрать все семена за один раз.',
 'Скрести два сорта и выбери один росток.',
 'След Хранительницы ведёт к арке…'];
 const r=$('edgeFriend').getBoundingClientRect(),a=box.parentElement.getBoundingClientRect();
 box.style.left=(r.right-a.left+4)+'px';box.style.top=(r.top-a.top-14)+'px';
 if(next)adviceStep++;
 box.textContent=e.restored&&!next?'Арка открыта! Пойдём дальше.':tips[(adviceStep+e.day)%tips.length];
 box.animate([{opacity:1},{opacity:1,offset:.8},{opacity:0}],{duration:5700,fill:'forwards'})
}
function garden(){
 const old=$('landscape'),scroll=old?[old.scrollLeft,old.scrollTop]:eScroll;
 if(old)eScroll=scroll;
 const e=s.eco,i=e.region,m=atlasData.islands[i];
 modal(`<section class="region biome${i}"><div class="vista"><div id="landscape">${field()}</div></div></section>`);
 document.querySelector('.vista').style.backgroundImage='url("'+islandAsset('world/sky')+'")';
 regionalHUD(e,m);attachMapControls();updateSky();showAdvice(e);
 if(focusAnimal>=0){
  for(const node of document.querySelectorAll('#mesh [data-cell]'))if(habitatCell(i,+node.dataset.cell,focusAnimal))node.classList.add('habitat');
  $('goals').innerHTML=`<b>${habitatNames[i][focusAnimal]} · золотые клетки</b><p>${habitatHelp(e,focusAnimal)}</p><button id="unmark">Скрыть подсветку</button>`;
  bind('unmark',()=>{focusAnimal=-1;garden()})
 }
 if(!flat&&fieldZoom===1&&s.lastGlowDay!==e.day&&!e.restored){
  const glow=document.createElement('button');glow.id='regionGlow';
  glow.title='Поймать светлячка · +1 свет';glow.setAttribute('aria-label',glow.title);
  glow.style.cssText='position:absolute;top:8%;left:'+(34+((e.day*13+i*7)%29))+'%;transform:translate(-50%,-50%)!important';
  if(!quiet.matches){
   const fly=glow.animate([{translate:'-42px 8px'},{translate:'-13px 31px'},{translate:'34px 3px'},{translate:'62px 20px'},{translate:'-42px 8px'}],{duration:8600,iterations:Infinity,easing:'ease-in-out'});
   glow.onpointerenter=()=>fly.pause();glow.onpointerleave=()=>fly.play()
  }
  glow.onclick=()=>{
   if(s.lastGlowDay===e.day||walking)return;
   glow.remove();s.lastGlowDay=e.day;s.lights++;$('lights10').textContent=s.lights;
   ping();save();toast('Свет +1 · запас '+s.lights)
  };
  document.querySelector('.vista').append(glow)
 }
 $('landscape').scrollTo(...scroll);
 $('landscape').onclick=ev=>{
  const mail=ev.target.closest('[data-letter]');if(mail)return gateLetter(mail.dataset.letter==='A',mail);
  const sun=ev.target.closest('[data-grow]');
  if(sun)return useSun(+sun.dataset.grow);
  const badge=ev.target.closest('[data-collect]');
  if(badge)return collectReady([+badge.dataset.collect]);
  if(ev.target.closest('#edgeFriend')){showAdvice(e,true);return}
  const a=ev.target.closest('[data-cell]');if(!a)return;
  const c=+a.dataset.cell,k=terrain(i,c),p=e.plants.find(p=>p.cell===c);
  if(k==='E'&&e.restored)return walkToCell(c,victory);
  if(tool==='clear'||tool==='mushroom'){
   if(p)return tool==='mushroom'&&p.batch&&!e.restored?collectReady([c]):plantDialog(c);
   if(tool==='clear'&&regionScene.cells.find(o=>o.c===c)?.snag){disturb(e);e.removed.push(c);save();garden();toast('Сухостой убран');return}
   return toast(tool==='clear'?'Здесь нечего убирать.':'Здесь нет зрелых семян.')
  }
  walkToCell(c,()=>{
   if(p){
    if(tool==='water'&&!e.restored){
     if(p.watered||!e.water)return toast(p.watered?'Уже полито':'Запас воды исчерпан');
     const reset=e.settled;disturb(e);p.watered=true;e.water--;save();garden();toast(reset?'Ручной полив сбросил отсчёт пяти суток.':'Полито · расход завтра меньше на 1');return
    }
    if(tool==='mushroom'&&p.batch&&!e.restored)return collectReady([c]);
    plantDialog(c);return
   }
   if(tool==='moss'&&!e.restored&&k!=='A'&&k!=='J'){
    if(!allowSeed(e,selectedLine,c))return;
    const reset=e.settled;
    if(sow(e,selectedLine,c)){save();garden();if(reset)toast('Новая посадка. Отсчёт пяти суток начнётся заново.')}
    else toast(!e.lines.find(l=>l.id===selectedLine)?.count?'Выбери другой сорт':e.plants.length>=m.cap?'Все грядки заняты':atlasData.legend[k]+' · посадка недоступна')
   }else toast(atlasData.legend[k])
  })
 }
}
function zoomGarden(step){
 const box=$('landscape'),x=(box.scrollLeft+box.clientWidth/2)/fieldZoom,y=(box.scrollTop+box.clientHeight/2)/fieldZoom;
 fieldZoom=step?Math.max(1,Math.min(3,fieldZoom+step)):1;garden();
 const next=$('landscape');next.scrollTo(x*fieldZoom-next.clientWidth/2,y*fieldZoom-next.clientHeight/2)
}
document.addEventListener('click',ev=>{
 if(!s.eco?.region||!$('landscape'))return;
 const b=ev.target.closest('button,#seedStock,#waterStock,#lightStock');
 if(!b||b.classList.contains('grip8'))return;
 const e=s.eco;
 const actions={lightStock:lightDialog,plan:regionPlan,help:()=>showHelp(),journal:journalRegion,ecoAnimal0:()=>{journalPage=+$('ecoAnimal0').dataset.index;journalRegion()},ecoAnimal1:()=>{journalPage=+$('ecoAnimal1').dataset.index;journalRegion()},
 gift9:()=>archipelago(),map11:()=>{flat=!flat;garden()},plus:()=>zoomGarden(.5),minus:()=>zoomGarden(-.5),resetCam:()=>zoomGarden(0),
 seedStock:seedDialog,waterStock:regionPlan,ecoNextDay:()=>{if(!e.restored&&e.plants.length){seconds=0;const before={animals:e.animals.slice(),settled:e.settled};sunrise(e);save();garden();dailyNotice(before,e)}}};
 const key=b.dataset.tool;
 const act=b===timeControl?()=>{rate=rate===1?3:1;timeControl.textContent='×'+rate}:actions[b.id]||(!key?null:()=>{
  if(key==='moss')return seedDialog();
  if(key==='cross')return crossDialog();
  if(key==='wind')return windStart();
  tool=tool===key?'hand':key;regionalHUD(e,atlasData.islands[e.region])
 });
 if(act||walking){ev.stopImmediatePropagation();ev.preventDefault();if(!walking)act()}
},true);
window.addEventListener('keydown',ev=>{
 if(!s.eco?.region||!$('landscape')||walking)return;
 if(ev.key==='Escape'){if(tool==='hand')$('pause').click();else{tool='hand';garden()}}
 else if(/^[1-7]$/.test(ev.key))[...document.querySelectorAll('#toolbar .tool')].filter(el=>el.offsetWidth)[+ev.key-1]?.click()
});
const trailNotes=['','Под корой дуба осталась записка. «Я ушла одна. Сова видела, как я перешла реку».','Из воды торчит медная застёжка плаща. На ней засох пепел. След ведёт к вулкану.','На обугленной дощечке читаю её почерк. «Огонь рассёк корни Древа. Иду за льдом, пока они не сгорели».','В ледяной нише лежит пустой плащ. «Я спустилась к последнему корню. Вернуть меня сможет только феникс».','Под Древом слышен её голос. «Я здесь. Пока держу корень, острова не упадут. Помоги фениксу вернуться».'];
const notes=[[],
 ['Сова не садится на одиночное дерево. Я оставила ей два высоких дерева рядом и поляну, куда утром выходит олень.','Слышишь, как перекликаются птицы? На востоке за лесом шумит река.'],
 ['Я отмечала на камнях, куда доходит вода. Каждые четвёртые сутки пойма затапливается, а на сухом берегу греется ящерица.','Вода снова нашла путь. Ниже по течению на берег оседает пепел.'],
 ['Первой среди углей я увидела розетку алоэ. Его корни берегут воду, а зерно привлекает мышей. Вслед за мышами вернётся лиса.','В трещинах появились цветы. Выше по склону воздух уже пахнет снегом.'],
 ['У горного ручья я хранила семена под снегом. Чем холоднее линия, тем реже меняются её признаки. Собирай семена в оттепель.','Следы барса огибают озеро и ведут к последней арке. Возьми мой плащ.'],
 ['Под корнями Древа сходятся четыре земли. Вспомни, как росли кедры в тени и как мох удерживал воду на пепле.','Золотая птица нашла дом. Я жду тебя по ту сторону арки.']];
function journalRegion(){
 const e=s.eco,i=e.region,names=habitatNames[i],j=Math.min(journalPage,names.length-1);
 const arrived=e.animals[j]>0;
 const note=e.observations?.[j]||{};
 journalSpread(e,`<blockquote>${notes[i][+e.restored]}</blockquote><h3>Наблюдения</h3>
 ${names.map((name,n)=>`<button data-visitor="${n}" aria-pressed="${n===j}">${name}</button>`).join('')}
 <p><svg width="64" height="64" viewBox="-36 -36 72 72">${visitor(names[j])}</svg><b>${names[j]} · ${arrived?'на острове':'ждёт'}</b><br>${habitatHelp(e,j)}</p><button id="habitatShow">Показать места на острове</button>
 ${arrived?`<textarea id="fieldNote" maxlength="320" placeholder="Личная заметка">${safeText(note.text||'')}</textarea>
 ${/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(note.photo)?`<img class="field-photo" src="${note.photo}" alt="Снимок острова">`:''}<button id="photo">Сделать фото</button>`:''}
 <button id="lineBook">Книга селекционера</button>`);
 document.querySelectorAll('[data-visitor]').forEach(b=>b.onclick=()=>{journalPage=+b.dataset.visitor;journalRegion()});
 bind('lineBook',modalBook);
 bind('habitatShow',()=>{focusAnimal=j;tool='hand';garden()});
 const storeNote=()=>{if(!Array.isArray(e.observations))e.observations=[];e.observations[j]=note;save()};
 if($('fieldNote'))$('fieldNote').oninput=ev=>{note.text=ev.target.value;storeNote()};
 if($('photo'))bind('photo',()=>{
  garden();paintRegion(performance.now()+100);
  const c=document.createElement('canvas');c.width=480;c.height=325;
  const g=c.getContext('2d');g.drawImage(islandImages['world/sky'],0,0,480,325);
  for(const id of ['groundLayer','biome']){
   const layer=$(id),k=Math.min(480/layer.width,325/layer.height),w=k*layer.width,h=k*layer.height;
   g.drawImage(layer,(480-w)/2,(325-h)/2,w,h)
  }
  note.photo=c.toDataURL('image/jpeg',.78);storeNote();journalRegion()
 })
}
function modalBook(){
 const e=s.eco;
 modal(`<section class="atlas herbarium"><small>ПОЛЕВОЙ ГЕРБАРИЙ　/　${atlasData.islands[e.region].title}</small><h2>Книга селекционера</h2><button id="backField">В сад</button><button id="toDiary">Дневник</button><details><summary>Как читать признаки</summary><p>${regionalKey}</p><p>Условия среды меняют урожай. Стресс не наследуется. Чем меньше α, тем быстрее потомство остывает.</p></details><div class="breed-grid">${displayLines(e).map(l=>breedingCard(l,'№'+l.id+' · G'+l.generation+' · '+l.count+' сем.'+(l.parents?.length?' · от '+l.parents.map(i=>'№'+i).join(' × '):''))).join('')}</div></section>`);bind('backField',garden);bind('toDiary',journalRegion)
}
