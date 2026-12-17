(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e={cable:.3,parts:.3},t={id:`after-storm`,name:`После шторма (2 смены)`,subtitle:`Быстрый базовый сценарий прототипа: 2 смены и восстановление линии Б1–Б2.`,totalShifts:2,initialState:{completedShifts:0,fuel:1.4,water:3,metal:6,components:6,cable:0,parts:0,batteryCharge:.5,batteryCapacity:1.5,comfort:5,resilienceScore:0,assets:{branchDamaged:!0,inverterUpgraded:!1,batteryExpanded:!1,greenhouseBuilt:!1,purifierBuilt:!1,dieselDamaged:!1,batteryDamaged:!1,pumpDamaged:!1,workshopDamaged:!1,residentialDamaged:!1,substationDamaged:!1,switches:{residential:!0,branch:!1,pump:!0,workshop:!0}},casualties:[]},events:[{shiftNumber:1,title:`Смена 1 · После шторма`,weatherLabel:`Переменная облачность (солнце 1,5)`,description:`Шторм оборвал ответвление к двум жилым блокам. Солнечная генерация даёт 1,5. Батарею можно держать в резерве или использовать до ±0,5.`,solarBase:1.5,waterDemand:1.5},{shiftNumber:2,title:`Смена 2 · Затяжная пасмурная погода`,weatherLabel:`Плотная облачность (солнце 0,5)`,description:`Солнечная выработка падает до 0,5. Оцените остаток топлива, подключите восстановленные линии и удержите воду и комфорт до конца смены.`,solarBase:.5,waterDemand:1.5}],diesel:{baseEnergy:2,energyPerLoad:8,baseFuelCost:.2,fuelPerLoad:.8,maxLoad:1,costQuadraticCenter:.7,costLinearCoefficient:.4,costWaveAmplitude:.03,costWaveFrequency:6*Math.PI,lipschitzBound:1.2,minLipschitzBound:1.2,searchTolerance:.05,maxSearchIterations:20},battery:{baseRateLimit:.5,expandedRateLimit:.8,expandedCapacityBonus:1},lagrange:{weights:[5,4,3],caps:[5,4,3],comfortMinResidentialEnergy:3},water:{pumpYieldPerEnergy:.6,villageConsumption:1.5,minimumVictory:1.5},comfort:{maximum:5,minimumOngoing:2,minimumVictory:3,gainWhenPowered:1,lossWhenDisrupted:1},production:{cableObjectiveWeight:5,partsObjectiveWeight:4,cableMax:1,metalPerCable:2,metalPerPart:1,componentsPerCable:1,componentsPerPart:2},availableUpgrades:[`repair`,`inverter`,`battery`],upgrades:{repair:{id:`repair`,name:`Ремонт ответвления`,description:`Восстанавливает повреждённое ответвление к двум жилым блокам для включения в следующей смене.`,cableCost:1,partsCost:.5,reward:4,solarBonus:0,batteryCapacityBonus:0,waterBonus:0,pumpYieldBonus:0,workshopCapBonus:0,cableMaxBonus:0},inverter:{id:`inverter`,name:`Улучшение инвертора`,description:`Повышает отдачу солнечных панелей на +0,5 в следующей смене.`,cableCost:.5,partsCost:.5,reward:2,solarBonus:.5,batteryCapacityBonus:0,waterBonus:0,pumpYieldBonus:0,workshopCapBonus:0,cableMaxBonus:0},battery:{id:`battery`,name:`Расширение батареи`,description:`Увеличивает ёмкость накопителя на +1,0 и пропускную способность за смену до 0,8.`,cableCost:.5,partsCost:.7,reward:1,solarBonus:0,batteryCapacityBonus:1,waterBonus:0,pumpYieldBonus:0,workshopCapBonus:0,cableMaxBonus:0},greenhouse:{id:`greenhouse`,name:`Автономная теплица`,description:`Даёт +0,35 воды за счёт рециркуляции, повышает потолок цеха на +0,6 и выпуск кабеля на +0,3.`,cableCost:.6,partsCost:.5,reward:3,solarBonus:0,batteryCapacityBonus:0,waterBonus:.35,pumpYieldBonus:0,workshopCapBonus:.6,cableMaxBonus:.3},purifier:{id:`purifier`,name:`Водоочиститель`,description:`Даёт +0,45 чистой воды за смену и поднимает КПД водонасосной станции (+0,25 воды за кВт).`,cableCost:.5,partsCost:.8,reward:3,solarBonus:0,batteryCapacityBonus:0,waterBonus:.45,pumpYieldBonus:.25,workshopCapBonus:0,cableMaxBonus:0}},numericTolerance:1e-7},n={...t,id:`campaign-4`,name:`Затяжной циклон (4 смены)`,subtitle:`Полная кампания на 4 смены с развитием теплицы, водоочистителя и нарастающим холодом.`,totalShifts:4,initialState:{...t.initialState,fuel:2.8,water:3.2,metal:10,components:10,batteryCharge:.6},events:[{shiftNumber:1,title:`Смена 1 · После шторма`,weatherLabel:`Переменная облачность (солнце 1,6)`,description:`Горизонт на 4 смены: восстановите линию Б1–Б2 и заложите инфраструктуру под похолодание.`,solarBase:1.6,waterDemand:1.5},{shiftNumber:2,title:`Смена 2 · Сгущение циклона`,weatherLabel:`Плотная облачность (солнце 0,9)`,description:`Солнечная выработка снижается до 0,9, спрос на воду растёт. Оптимально строить инвертор, теплицу или водоочиститель.`,solarBase:.9,waterDemand:1.6},{shiftNumber:3,title:`Смена 3 · Арктический шквал`,weatherLabel:`Снежный заряд (солнце 0,6)`,description:`Холодный фронт: солнце всего 0,6, расход воды 1,8. Включайте построенные модули и берегите топливо на финал.`,solarBase:.6,waterDemand:1.8},{shiftNumber:4,title:`Смена 4 · Пик шторма`,weatherLabel:`Глубокая мгла (солнце 0,5)`,description:`Финальная смена циклона: солнце падает до 0,5, расход воды 1,9. Удержите воду ≥ 1,5, комфорт ≥ 3 и питание Б1–Б2.`,solarBase:.5,waterDemand:1.9}],availableUpgrades:[`repair`,`inverter`,`battery`,`greenhouse`,`purifier`]},r={...t,id:`drought-4`,name:`Водный кризис (4 смены)`,subtitle:`Сухой профиль с высоким расходом воды — критически важны Водоочиститель и Теплица.`,totalShifts:4,initialState:{...t.initialState,fuel:3.1,water:3.5,metal:10,components:10,batteryCharge:.8},events:[{shiftNumber:1,title:`Смена 1 · Суховей`,weatherLabel:`Ясно, сухо (солнце 1,8 · вода −1,6)`,description:`Солнца много (1,8), но пересыхание увеличивает испарение воды (1,6 за смену).`,solarBase:1.8,waterDemand:1.6},{shiftNumber:2,title:`Смена 2 · Пыльная буря`,weatherLabel:`Пылевая завеса (солнце 1,2 · вода −1,7)`,description:`Пыль режет солнечное поле до 1,2 и поднимает базовый расход воды до 1,7.`,solarBase:1.2,waterDemand:1.7},{shiftNumber:3,title:`Смена 3 · Мелководье`,weatherLabel:`Засуха (солнце 1,0 · вода −1,8)`,description:`Водозабор на грани (расход 1,8). Без Водоочистителя или высокого приоритета насосной не удержать баланс.`,solarBase:1,waterDemand:1.8},{shiftNumber:4,title:`Смена 4 · Финал засухи`,weatherLabel:`Сухая мгла (солнце 0,9 · вода −1,9)`,description:`Максимальный базовый расход воды 1,9. Продержитесь финальную смену и сохраните освещение в жилых блоках.`,solarBase:.9,waterDemand:1.9}],availableUpgrades:[`repair`,`inverter`,`battery`,`greenhouse`,`purifier`]},i=`endurance`,a={...n,id:`endurance`,name:`На выносливость`,totalShifts:null,endurance:{seed:0,shiftIndex:0},events:[],water:{...n.water,storageCapacity:5}},o={endurance:a,"campaign-4":n,"drought-4":r,"after-storm":t};function s(e=i){return o[e]}function c(e){return e<2?`После шторма`:e<6?`Затяжной циклон`:e<10?`Водный кризис`:`Выносливость`}function l(e){let t=e+1,i=c(e);if(e<2)return{...n.events[e],title:i,description:e===0?`Восстановите линию Б1–Б2 и оставьте резерв на циклон.`:`Подключите восстановленное ответвление. Следующая смена принесёт похолодание.`};if(e<6)return{...n.events[e-2],shiftNumber:t,title:i,description:`Берегите топливо и заряд батареи. Направьте энергию туда, где дефицит опаснее.`};if(e<10){let n=r.events[e-6];return{...n,shiftNumber:t,title:i,waterDemand:n.waterDemand+.35,description:`Удерживайте запас воды. Повышайте отдачу насосной или стройте объекты рециркуляции.`}}let a=[{weatherLabel:`Окно восстановления`,solarBase:1.65,waterDemand:1.55,description:`Пополните резервы и восстановите повреждённые узлы.`},{weatherLabel:`Возвращение циклона`,solarBase:.65,waterDemand:1.8,description:`Проверьте, достаточно ли энергии для жилья и насоса.`},{weatherLabel:`Падение уровня водозабора`,solarBase:1.2,waterDemand:2.25,description:`Выделите насосной больше энергии или используйте накопленную воду.`},{weatherLabel:`Пыльная буря`,solarBase:.55,waterDemand:2.45,description:`Поддержите и воду, и тепло при низкой солнечной выработке.`}],o=e-10,s=a[o%a.length],l=o%a.length===0?0:Math.min(.35,Math.floor(o/a.length)*.05);return{...s,waterDemand:s.waterDemand+l,shiftNumber:t,title:i}}function u(e,t){return{...a,endurance:{seed:e,shiftIndex:t},events:Array.from({length:3},(e,n)=>l(t+n))}}function d(e){return e>=3&&e%2==1?{fuel:1.28,metal:3,components:3}:null}function f(e=t){return{...e.initialState,assets:{...e.initialState.assets,switches:{...e.initialState.assets.switches}},casualties:[...e.initialState.casualties]}}function p(e,n=t){return n.endurance?n.events.find(t=>t.shiftNumber===e+1)??l(e):n.events[e]??n.events[n.events.length-1]??{shiftNumber:e+1,title:`Смена ${e+1}`,weatherLabel:`Штатный режим`,description:`Плановая смена работы автономной сети.`,solarBase:.5,waterDemand:n.water.villageConsumption}}function m(e,n=t){return e.assets.batteryExpanded?n.battery.expandedRateLimit:n.battery.baseRateLimit}function h(e,n=t){let r=m(e,n),i=Math.min(r,Math.max(0,e.batteryCharge)),a=Math.min(r,Math.max(0,e.batteryCapacity-e.batteryCharge));return{minDelta:-i,maxDelta:a}}function g(e,n=t){let r=p(e.completedShifts,n),i=e.assets.inverterUpgraded?n.upgrades.inverter.solarBonus:0;return r.solarBase+i}function _(e,n=t){let{baseFuelCost:r,fuelPerLoad:i,maxLoad:a}=n.diesel,o=(e.fuel-r)/i,s=Math.min(a,o);return{minimum:0,maximum:Number.isFinite(s)?Math.max(0,s):0,feasible:o>=0-n.numericTolerance}}function v(e,n=t,r){let[i,a,o]=n.lagrange.caps,s=r?.assets.greenhouseBuilt?n.upgrades.greenhouse.workshopCapBonus:0;return{residential:e.residential?i:0,pump:e.pump?a:0,workshop:e.workshop?o+s:0}}function y(e,n=t){return n.production.cableMax+(e.assets.greenhouseBuilt?n.upgrades.greenhouse.cableMaxBonus:0)}function b(e,n=t){return n.water.pumpYieldPerEnergy+(e.assets.purifierBuilt?n.upgrades.purifier.pumpYieldBonus:0)}function x(e,n=t){return(e.assets.greenhouseBuilt?n.upgrades.greenhouse.waterBonus:0)+(e.assets.purifierBuilt?n.upgrades.purifier.waterBonus:0)}function S(e,t){let n=t.numericTolerance;return e.casualties.length>0?`resident-fatalities`:e.assets.dieselDamaged?`diesel-destroyed`:e.water<=n?`water-depleted`:e.fuel<-n?`fuel-depleted`:e.comfort<t.comfort.minimumOngoing?`comfort-too-low`:null}function C(e,n=t){let r=n.numericTolerance,i=S(e,n);return i?{kind:`lost`,reason:i}:n.totalShifts!==null&&e.completedShifts>=n.totalShifts?e.assets.branchDamaged?{kind:`lost`,reason:`branch-still-damaged`}:!e.assets.switches.branch||!e.assets.switches.residential?{kind:`lost`,reason:`branch-disconnected`}:e.water+r<n.water.minimumVictory?{kind:`lost`,reason:`water-below-target`}:e.comfort<n.comfort.minimumVictory?{kind:`lost`,reason:`comfort-below-target`}:{kind:`won`,reason:`mission-succeeded`}:_(e,n).feasible?{kind:`ongoing`,reason:null}:{kind:`lost`,reason:`diesel-infeasible`}}function ee(e,t){let n=t.endurance&&d(e.completedShifts+1);return!n||S(e,t)?e:{...e,fuel:e.fuel+Math.min(n.fuel,Math.max(0,3.2-e.fuel)),metal:e.metal+Math.min(n.metal,Math.max(0,10-e.metal)),components:e.components+Math.min(n.components,Math.max(0,10-e.components))}}function w(e){return{...e,assets:{...e.assets,switches:{...e.assets.switches}},casualties:e.casualties.map(e=>({...e}))}}function te(e){let t=e=>Math.round(e*1e6)/1e6;return[e.completedShifts,t(e.fuel),t(e.water),t(e.metal),t(e.components),t(e.cable),t(e.parts),t(e.batteryCharge),t(e.batteryCapacity),e.comfort,e.resilienceScore,Number(e.assets.branchDamaged),Number(e.assets.inverterUpgraded),Number(e.assets.batteryExpanded),Number(e.assets.greenhouseBuilt),Number(e.assets.purifierBuilt),Number(e.assets.dieselDamaged),Number(e.assets.batteryDamaged),Number(e.assets.pumpDamaged),Number(e.assets.workshopDamaged),Number(e.assets.residentialDamaged),Number(e.assets.substationDamaged),Number(e.assets.switches.residential),Number(e.assets.switches.branch),Number(e.assets.switches.pump),Number(e.assets.switches.workshop),e.casualties.length].join(`|`)}var ne={residentialDamaged:`Трансформатор жилья`,pumpDamaged:`Насосная станция`,workshopDamaged:`Станки цеха`,batteryDamaged:`Аккумуляторная батарея`,substationDamaged:`Шина подстанции`};function re(e){return[`substationDamaged`,`residentialDamaged`,`pumpDamaged`,`workshopDamaged`,`batteryDamaged`].filter(t=>e.assets[t])}function T(e,t){return(e-t.costQuadraticCenter)**2+t.costLinearCoefficient*e+t.costWaveAmplitude*Math.sin(t.costWaveFrequency*e)}function ie(e,n,r=t.diesel){let i=2*(e-r.costQuadraticCenter)+r.costLinearCoefficient,a=2*(n-r.costQuadraticCenter)+r.costLinearCoefficient;return Math.max(Math.abs(i),Math.abs(a))+Math.abs(r.costWaveAmplitude*r.costWaveFrequency)}function E(e,t,n){if(e.length===0)return-1/0;let r=-1/0;for(let i of e){let e=i.value-t*Math.abs(n-i.x);e>r&&(r=e)}return r}function ae(e,t){let n=[...e].sort((e,t)=>e.x-t.x),r=[];for(let e=0;e<n.length-1;e+=1){let i=n[e],a=n[e+1];if(!i||!a)continue;let o=a.x-i.x,s=(i.value+a.value-t*o)/2,c=(i.x+a.x)/2-(a.value-i.value)/(2*t),l=Math.min(a.x,Math.max(i.x,c));r.push({lowerBound:s,point:l,left:i.x,right:a.x})}return r}function oe(e){let t=e.samples.reduce((e,t)=>e===null||t.value<e.value?t:e,null),n=ae(e.samples,e.lipschitzBound),r=n.reduce((e,t)=>Math.min(e,t.lowerBound),1/0),i=Number.isFinite(r)?r:t?.value??0,a=t===null?1/0:Math.max(0,t.value-i),o=n.reduce((e,t)=>e===null||t.lowerBound<e.lowerBound?t:e,null),s=e.status,c=e.message;return s===`running`&&a<=e.tolerance?(s=`converged`,c=`Разрыв между лучшим значением и нижней оценкой не превышает точность ε.`):s===`running`&&e.iteration>=e.maxIterations&&(s=`iteration-limit`,c=`Достигнут предел шагов до выполнения критерия точности.`),{...e,candidates:n,best:t,lowerEstimate:i,optimalityGap:a,nextPoint:s===`running`?o?.point??null:null,status:s,message:c}}function se(e,n=t.diesel){return T(e,n)}function ce(e,n,r=t.diesel){let i=Math.min(r.minLipschitzBound,ie(e,n,r));if(!Number.isFinite(e)||!Number.isFinite(n)||e>n||!Number.isFinite(r.lipschitzBound)||r.lipschitzBound<=0||r.lipschitzBound+1e-9<i||r.searchTolerance<=0||r.maxSearchIterations<1)return{interval:{lower:e,upper:n},lipschitzBound:r.lipschitzBound,tolerance:r.searchTolerance,maxIterations:r.maxSearchIterations,samples:[],candidates:[],iteration:0,best:null,lowerEstimate:-1/0,optimalityGap:1/0,nextPoint:null,status:`invalid`,message:`Для поиска нужны конечные границы, допустимый интервал и L ≥ ${i.toFixed(2)}.`};if(Math.abs(n-e)<=1e-12){let t={x:e,value:T(e,r)};return{interval:{lower:e,upper:n},lipschitzBound:r.lipschitzBound,tolerance:r.searchTolerance,maxIterations:r.maxSearchIterations,samples:[t],candidates:[],iteration:0,best:t,lowerEstimate:t.value,optimalityGap:0,nextPoint:null,status:`converged`,message:`Допустимый интервал состоит из одной точки; поиск не требуется.`}}return oe({interval:{lower:e,upper:n},lipschitzBound:r.lipschitzBound,tolerance:r.searchTolerance,maxIterations:r.maxSearchIterations,samples:[{x:e,value:T(e,r)},{x:n,value:T(n,r)}],candidates:[],iteration:0,best:null,lowerEstimate:-1/0,optimalityGap:1/0,nextPoint:null,status:`running`,message:null})}function D(e,n,r=t.diesel){if(e.status!==`running`)return{accepted:!1,message:`Поиск уже остановлен.`,session:e};if(!Number.isFinite(n))return{accepted:!1,message:`Точка должна быть конечным числом.`,session:e};if(n<=e.interval.lower||n>=e.interval.upper)return{accepted:!1,message:`Новая точка x=${n} должна находиться строго внутри допустимого интервала (${e.interval.lower.toFixed(3)}; ${e.interval.upper.toFixed(3)}).`,session:e};if(e.samples.some(e=>Math.abs(e.x-n)<=1e-6))return{accepted:!1,message:`В этой точке функция уже вычислена.`,session:e};let i=oe({...e,samples:[...e.samples,{x:n,value:T(n,r)}],iteration:e.iteration+1,message:null});return{accepted:!0,message:e.nextPoint!==null&&Math.abs(n-e.nextPoint)<=.005?`Выбрана точка с наименьшей нижней оценкой; ломаная обновлена.`:`Точка добавлена в ломаную (она отличается от минимума нижней оценки, поэтому сходимость может занять больше шагов).`,session:i}}function O(e,n,r=t.diesel){let i=ce(e,n,r);for(;i.status===`running`&&i.nextPoint!==null;){let e=D(i,i.nextPoint,r);if(!e.accepted)return{...i,status:`invalid`,message:e.message,nextPoint:null};i=e.session}return i}var k=[`residential`,`pump`,`workshop`];function le(e,t){return t[0]*Math.log1p(e.residential)+t[1]*Math.log1p(e.pump)+t[2]*Math.log1p(e.workshop)}function A(e,n=t.lagrange.weights,r=t.lagrange.caps,i=t.numericTolerance){if(!Number.isFinite(e)||e<0)throw RangeError(`Бюджет энергии должен быть конечным неотрицательным числом.`);if(n.some(e=>!Number.isFinite(e)||e<=0))throw RangeError(`Веса полезности должны быть конечными положительными числами.`);if(r.some(e=>!Number.isFinite(e)||e<0))throw RangeError(`Пределы потребителей должны быть конечными неотрицательными числами.`);let a=r[0]+r[1]+r[2],o=Math.max(...n),s=[0,0,0];if(e<=i||a<=i)s=[0,0,0];else if(e>=a-i)o=0,s=[r[0],r[1],r[2]];else{let t=1e-9,i=Math.max(...n)+1;for(let a=0;a<100;a+=1){let a=(t+i)/2;Math.min(r[0],Math.max(0,n[0]/a-1))+Math.min(r[1],Math.max(0,n[1]/a-1))+Math.min(r[2],Math.max(0,n[2]/a-1))>e?t=a:i=a}o=(t+i)/2,s=[Math.min(r[0],Math.max(0,n[0]/o-1)),Math.min(r[1],Math.max(0,n[1]/o-1)),Math.min(r[2],Math.max(0,n[2]/o-1))]}let c={residential:s[0],pump:s[1],workshop:s[2]},l={residential:r[0]>0?n[0]/(1+c.residential):0,pump:r[1]>0?n[1]/(1+c.pump):0,workshop:r[2]>0?n[2]/(1+c.workshop):0};return{energy:e,weights:n,caps:r,lambda:o,allocation:c,marginalUtilities:l,utility:le(c,n),activeVariables:k.filter((e,t)=>r[t]>i&&s[t]>i)}}function ue(e,n=t.lagrange.caps,r=t.lagrange.weights){return{energy:e,weights:r,caps:n,phase:`lagrangian`,attempts:0,history:[],allocationResult:null,completion:`incomplete`}}function de(e,t,n,r){return{problem:e,tableau:[],basis:[],variableNames:[...e.variableNames],iteration:0,pivotHistory:[],tolerance:t,maxIterations:n,status:`invalid`,message:r}}function j(e,n=t.numericTolerance,r=100){let i=e.objective.length;if(!Number.isFinite(n)||n<=0||!Number.isInteger(r)||r<1||i===0||e.variableNames.length!==i||e.objective.some(e=>!Number.isFinite(e))||e.constraints.some(e=>e.coefficients.length!==i||!Number.isFinite(e.bound)||e.bound<-n||e.coefficients.some(e=>!Number.isFinite(e))))return de(e,n,r,`Начальная симплекс-таблица должна быть конечной и иметь неотрицательные правые части.`);let a=e.constraints.length,o=[...e.variableNames,...e.constraints.map((e,t)=>`s${t+1}`)],s=e.constraints.map((e,t)=>{let n=Array.from({length:a},(e,n)=>+(t===n));return[...e.coefficients,...n,Math.max(0,e.bound)]});return s.push([...e.objective.map(e=>-e),...Array.from({length:a},()=>0),0]),fe({problem:e,tableau:s,basis:e.constraints.map((e,t)=>i+t),variableNames:o,iteration:0,pivotHistory:[],tolerance:n,maxIterations:r,status:`ready`,message:null})}function fe(e){if(e.status===`invalid`||e.status===`iteration-limit`)return e;let t=pe(e);return t.kind===`optimal`?{...e,status:`optimal`,message:`Достигнут критерий оптимальности.`}:t.kind===`unbounded`?{...e,status:`unbounded`,message:`Целевая функция не ограничена на допустимой области.`}:{...e,status:`ready`,message:null}}function pe(e){if(e.status===`invalid`)return{kind:`optimal`};let t=e.tableau[e.tableau.length-1];if(!t)return{kind:`optimal`};let n=t.length-1,r=-1,i=-e.tolerance;for(let a=0;a<n;a+=1){let n=t[a]??0;n<i-e.tolerance&&(i=n,r=a)}if(r<0)return{kind:`optimal`};let a=-1,o=1/0;for(let t=0;t<e.tableau.length-1;t+=1){let i=e.tableau[t];if(!i)continue;let s=i[r]??0;if(s<=e.tolerance)continue;let c=i[n]??0,l=Math.max(0,c)/s;l<o-e.tolerance&&(o=l,a=t)}if(a<0)return{kind:`unbounded`,enteringColumn:r};let s=e.tableau[a];return{kind:`pivot`,enteringColumn:r,leavingRow:a,pivotElement:s?.[r]??0,ratio:o}}function me(e,t,n){let r=e.tableau.map(e=>[...e]),i=r[t];if(!i)return r;let a=i[n];if(!a||Math.abs(a)<=e.tolerance)return r;r[t]=i.map(e=>e/a);let o=r[t];if(!o)return r;for(let e=0;e<r.length;e+=1){if(e===t)continue;let i=r[e];if(!i)continue;let a=i[n]??0;r[e]=i.map((e,t)=>e-a*(o[t]??0))}return r}function M(e,t,n){if(e.status!==`ready`)return{accepted:!1,message:e.message??`Симплекс-таблица не ожидает pivot.`,session:e};let r=pe(e);if(r.kind===`optimal`){let t={...e,status:`optimal`,message:`Достигнут критерий оптимальности.`};return{accepted:!1,message:t.message??`Оптимум достигнут.`,session:t}}if(r.kind===`unbounded`){let t={...e,status:`unbounded`,message:`В разрешающем столбце нет положительных элементов.`};return{accepted:!1,message:t.message??`Задача не ограничена.`,session:t}}if(t!==r.enteringColumn)return{accepted:!1,message:`Неверный разрешающий столбец: выберите столбец индексной строки Z с наиболее отрицательным коэффициентом.`,session:e};if(n!==r.leavingRow)return{accepted:!1,message:`Неверная разрешающая строка: выполните ratio test (b / aᵢⱼ) только по строкам с положительным элементом столбца и выберите минимальное отношение.`,session:e};let i=[...e.basis],a=i[n];i[n]=t;let o=fe({...e,tableau:me(e,n,t),basis:i,iteration:e.iteration+1,pivotHistory:[...e.pivotHistory,{iteration:e.iteration+1,enteringColumn:t,leavingRow:n,enteringVariable:e.variableNames[t]??`x${t+1}`,leavingVariable:a===void 0?`row${n+1}`:e.variableNames[a]??`x${a+1}`,pivotElement:r.pivotElement,ratio:r.ratio}],message:null});return o.status===`ready`&&o.iteration>=o.maxIterations?{accepted:!0,message:`Pivot выполнен; достигнут предел итераций.`,session:{...o,status:`iteration-limit`,message:`Достигнут предел симплекс-итераций.`}}:{accepted:!0,message:o.status===`optimal`?`Pivot выполнен; достигнут оптимальный план мастерской.`:`Pivot выполнен. Проверьте новую индексную строку для следующего шага.`,session:o}}function he(e){if(e.status!==`optimal`)return null;let t=Array.from({length:e.variableNames.length},()=>0),n=e.variableNames.length;e.basis.forEach((r,i)=>{t[r]=e.tableau[i]?.[n]??0});let r=t.slice(0,e.problem.objective.length),i=t.slice(e.problem.objective.length);return{objectiveValue:e.problem.objective.reduce((e,t,n)=>e+t*(r[n]??0),0),originalVariables:r,slackVariables:i}}function ge(e){let t=`tableau`in e?e:j(e);for(;t.status===`ready`;){let e=pe(t);if(e.kind===`optimal`)return{...t,status:`optimal`,message:`Достигнут критерий оптимальности.`};if(e.kind===`unbounded`)return{...t,status:`unbounded`,message:`Целевая функция не ограничена на допустимой области.`};let n=M(t,e.enteringColumn,e.leavingRow);if(!n.accepted)return{...t,status:`invalid`,message:n.message};t=n.session}return t}function _e(e,n,r=t){let{production:i}=r;return{variableNames:[`c`,`p`],objective:[i.cableObjectiveWeight,i.partsObjectiveWeight],constraints:[{name:`Лимит намотки кабеля`,coefficients:[1,0],bound:y(e,r)},{name:`Энергия мастерской`,coefficients:[1,1],bound:Math.max(0,n)},{name:`Запас металла`,coefficients:[i.metalPerCable,i.metalPerPart],bound:Math.max(0,e.metal)},{name:`Запас компонентов`,coefficients:[i.componentsPerCable,i.componentsPerPart],bound:Math.max(0,e.components)}]}}function ve(e,n,r=t){let i=ge(_e(e,n,r)),a=he(i);return{session:i,plan:a?{cable:a.originalVariables[0]??0,parts:a.originalVariables[1]??0}:null,objectiveValue:a?.objectiveValue??null}}var ye=[{id:`medbay-triage`,tag:`МЕДОТСЕК · ПРИОРИТЕТ`,title:`Экстренный приём в медотсеке`,description:`В жилой зоне развёрнут медотсек: приоритет домов вырос (w_r = 6), облачность режет солнце (−0,3), канал цеха сужен до 2,4, расход воды +0,2.`,zoneId:`residential`,consumerLabels:[`Дома и медотсек`,`Водонасосная`,`Цех`],lagrangeWeights:[6,5,4],lagrangeCaps:[5,4,2.4],solarDelta:-.3,waterDemandDelta:.2},{id:`pipe-rupture`,tag:`ПРОРЫВ ТРУБЫ · ВОДА`,title:`Прорыв магистрали водозабора`,description:`Утечка подняла расход воды (+0,5 за смену): система жизнеобеспечения требует приоритета насосной (w_p = 7), канал жилья просел до 4,2.`,zoneId:`pump`,consumerLabels:[`Жилой квартал`,`Водонасосная (СРОЧНО)`,`Цех`],lagrangeWeights:[5,7,4],lagrangeCaps:[4.2,4,2.5],waterDemandDelta:.5,solarDelta:-.2},{id:`diesel-throttle`,tag:`ОХЛАЖДЕНИЕ · ДЕФИЦИТ`,title:`Ограничение контура охлаждения дизеля`,description:`Дизель ограничен по нагрузке до x_max = 0,82, солнечное поле даёт −0,35. Мощности впритык — перераспределите доли под дефицит.`,zoneId:`diesel`,consumerLabels:[`Жилой квартал`,`Водонасосная`,`Цех`],lagrangeWeights:[6,5,4],lagrangeCaps:[4.5,3.6,2.4],dieselMaxLoad:.82,solarDelta:-.35},{id:`storm-front`,tag:`ШТОРМОВОЙ ФРОНТ`,title:`Плотная грозовая облачность`,description:`Стандартные веса [5, 4, 3] при падении солнечной генерации (−0,25) и повышенном расходе воды (+0,25).`,zoneId:`solar`,consumerLabels:[`Жилой квартал`,`Водонасосная`,`Цех`],lagrangeWeights:[5,4,3],lagrangeCaps:[5,4,2.8],solarDelta:-.25,waterDemandDelta:.25}],N=[{id:`deep-freeze-deficit`,tag:`КРИЗИС · ЖЁСТКИЙ ДЕФИЦИТ`,title:`Резкий заморозок и отказ солнечной секции`,description:`Солнечная генерация упала (−0,25), приоритет жизнеобеспечения жилья и воды вырос [8, 7, 1]. Мощности не хватит на цех — пожертвуйте им ради тепла и воды!`,zoneId:`substation`,consumerLabels:[`Дома и медотсек`,`Водонасосная`,`Цех (резерв)`],lagrangeWeights:[8,7,1],lagrangeCaps:[4.5,3.6,1.5],solarDelta:-.25,waterDemandDelta:.35},{id:`water-scarcity-s2`,tag:`КРИЗИС · ДЕФИЦИТ ВОДЫ`,title:`Перемерзание водозабора`,description:`Потребление воды подскочило (+0,65), приоритет насоса w_p = 8, цех снижен до w_w = 1 и канала 1,5. Откажитесь от нагрузки цеха ради воды.`,zoneId:`pump`,consumerLabels:[`Жилой квартал`,`Насос жизнеобеспечения`,`Цех (вторичный)`],lagrangeWeights:[6,8,1],lagrangeCaps:[4.2,4,1.5],waterDemandDelta:.65,solarDelta:-.15},{id:`channel-collapse-s2`,tag:`АВАРИЯ КАНАЛОВ`,title:`Обледенение кабельной эстакады`,description:`Пропускная способность каналов упала [3.8, 3.2, 1.8], нагрузка дизеля ограничена до 0,80, приоритеты [7, 6, 2].`,zoneId:`residential`,consumerLabels:[`Жилой квартал`,`Водонасосная`,`Цех`],lagrangeWeights:[7,6,2],lagrangeCaps:[3.8,3.2,1.8],dieselMaxLoad:.8}],P=[{id:`surge-medbay`,tag:`СМЕНА ПРИОРИТЕТА`,title:`Срочный сигнал из медотсека!`,description:`Приоритет жилого сектора и медотсека вырос на лету (w_r = 7), расход воды +0,20.`,zoneId:`residential`,consumerLabels:[`Дома + Медотсек (СРОЧНО)`,`Водонасосная`,`Цех`],lagrangeWeights:[7,5,4],waterDemandDelta:.2},{id:`surge-pump-priority`,tag:`СКАЧОК ВОДОПОТРЕБЛЕНИЯ`,title:`Аварийный сброс давления в системе воды!`,description:`Потребление воды резко выросло (+0,35 за смену), приоритет насосной поднят до w_p = 7, канал цеха ограничен до 2,2.`,zoneId:`pump`,consumerLabels:[`Жилой квартал`,`Водонасосная (ПРИОРИТЕТ)`,`Цех`],lagrangeWeights:[5,7,4],lagrangeCaps:[4.5,4,2.2],waterDemandDelta:.35},{id:`surge-solar-drop`,tag:`ПОЛОМКА ИСТОЧНИКА`,title:`Град выбил часть солнечных панелей!`,description:`Солнечная генерация просела на −0,35, канал жилья урезан до 4,0. Пересчитайте бюджет E и распределение!`,zoneId:`solar`,solarDelta:-.35,lagrangeCaps:[4,3.6,2.5]},{id:`surge-scarcity`,tag:`КРИЗИС ДЕФИЦИТА`,title:`Перекос шины — жёсткий дефицит мощности!`,description:`Канал цеха урезан до 2,0, солнце −0,20, веса смещены [6, 5, 3]. Урежьте второстепенные расходы или разрядите батарею!`,zoneId:`substation`,consumerLabels:[`Жилой квартал`,`Водонасосная`,`Цех (ограничен)`],lagrangeWeights:[6,5,3],lagrangeCaps:[4.2,3.5,2],solarDelta:-.2}],be={id:`clear-weather`,tag:`ОКНО ВОССТАНОВЛЕНИЯ`,title:`Короткое прояснение`,description:`Погода позволяет пополнить резервы, запустить цех и заняться ремонтом.`,zoneId:`solar`},F={...ye[1],id:`low-water-intake`,title:`Обмеление водозабора`,description:`Расход воды вырос на 0,35, приоритет насоса повышен до 7.`,waterDemandDelta:.35};function xe(e,t,n){let r=e^Math.imul(t+1,0x9e3779b9);return r=Math.imul(r^r>>>16,73244475),r=Math.imul(r^r>>>16,73244475),((r^r>>>16)>>>0)%n}function Se(e,t){let n=[be,ye[0],ye[2],ye[3],N[2],N[0],F,F,N[1],F];if(t<10)return n[t];let r=[[be],[ye[2],N[0],N[2]],[F,N[1]],[ye[3],F,N[0]]],i=r[(t-10)%r.length];return i[xe(e,t,i.length)]}function Ce(e){if(!e.endurance)return!0;let{shiftIndex:t}=e.endurance;return t>=3&&t%2==1}function we(e,t){return De(u(e,t),[Se(e,t)]).config}function Te(e){let t=e?ye.filter(t=>t.id!==e):ye,n=t.length>0?t:ye;return n[Math.floor(Math.random()*n.length)]}function Ee(e,t=[]){let n=e===0?ye:N,r=n.filter(e=>!t.includes(e.id)),i=r.length>0?r:n;return i[Math.floor(Math.random()*i.length)]}function De(e,t){let n=[...e.lagrange.weights],r=[...e.lagrange.caps],i=e.diesel.maxLoad,a=e.production.cableMax,o=[`Жилой квартал`,`Водонасосная`,`Цех`],s=0,c=0,l=[];for(let e of t)e.lagrangeWeights&&(n=[...e.lagrangeWeights]),e.lagrangeCaps&&(r=[Math.min(r[0],e.lagrangeCaps[0]),Math.min(r[1],e.lagrangeCaps[1]),Math.min(r[2],e.lagrangeCaps[2])]),e.dieselMaxLoad!==void 0&&(i=Math.min(i,e.dieselMaxLoad)),e.productionCableMax!==void 0&&(a=Math.min(a,e.productionCableMax)),e.consumerLabels&&(o=[...e.consumerLabels]),e.solarDelta!==void 0&&(s+=e.solarDelta),e.waterDemandDelta!==void 0&&(c+=e.waterDemandDelta),l.push(`${e.title}: ${e.description}`);let u=e.events.map(t=>e.endurance&&t.shiftNumber!==e.endurance.shiftIndex+1?t:{...t,solarBase:Math.max(.25,Math.round((t.solarBase+s)*100)/100),waterDemand:Math.max(.8,Math.round((t.waterDemand+c)*100)/100)});return{config:{...e,events:u,diesel:{...e.diesel,maxLoad:i},lagrange:{...e.lagrange,weights:n,caps:r},production:{...e.production,cableMax:a}},consumerLabels:o,activeNotes:l}}function Oe(e,n,r=t){let i=r.endurance?Se(r.endurance.seed,e):e===0?Te(n):Ee(e,n?[n]:[]),a=De(r,[i]);return{sessionWave:i,surgeEvent:null,surgeTriggered:!1,surgeChecked:!1,consumerLabels:a.consumerLabels,effectiveConfig:a.config,activeNotes:a.activeNotes}}function ke(e,n,r,i=t){if(n.surgeChecked||!Ce(i))return null;let a=i.endurance?xe(i.endurance.seed^0x51ed270b,i.endurance.shiftIndex,P.length):Math.floor(Math.random()*P.length),o=[...P.slice(a),...P.slice(0,a)];for(let t of o){let a=w(e);t.fuelShockDelta&&(a.fuel=Math.max(0,a.fuel+t.fuelShockDelta)),t.waterShockDelta&&(a.water=Math.max(0,a.water+t.waterShockDelta));let o=De(i,[n.sessionWave,t]);if(r(a,o.config))return{nextState:a,nextWaveState:{...n,surgeEvent:t,surgeTriggered:!0,surgeChecked:!0,consumerLabels:o.consumerLabels,effectiveConfig:o.config,activeNotes:o.activeNotes}}}return null}var I={thresholds:{survivalOverall:.78,dieselMinEfficiency:.75,lagrangeMinEfficiency:.78,simplexMinEfficiency:.75,dpMinEfficiency:.75},weights:{diesel:.25,lagrange:.3,simplex:.2,dp:.25},tolerances:{dieselMaxOverspeedGrace:.05,fuelOverburnGrace:.08,batteryBoundsGrace:.06,lineCapGraceFraction:.06,lineCapGraceAbs:.08,gridOverloadGraceFraction:.08,gridOverloadGraceAbs:.15,substationFatalOverload:2.6,productionConstraintGrace:.08,residentialComfortThreshold:2.7}};function Ae(e){return Number.isFinite(e)?Math.max(0,Math.min(1,e)):0}function L(...e){return e.every(Number.isFinite)}function je(e,t,n,r){return e>=t-r&&e<=n+r}function Me(e,t,n,r){let i=b(e,t)*n+x(e,t),a=(t.water.storageCapacity??1/0)-e.water+r;return Math.min(i,Math.max(0,a))}function Ne(e,t,n,r,i=[],a=0,o=g(e,t),s=0,c=n.energy.residential+n.energy.pump+n.energy.workshop,l=v(n.switches,t),u=[]){return{shiftNumber:e.completedShifts+1,sourceStateKey:te(e),canApply:!1,errors:r,warnings:i,status:C(e,t),dieselInterval:_(e,t),dieselEnergy:a,solarEnergy:o,batteryDelta:n.batteryDelta,batteryRateLimit:m(e,t),energyBudget:s,energyAllocated:c,energyCaps:l,productionConstraints:u,waterAdded:0,waterConsumed:p(e.completedShifts,t).waterDemand,comfortBefore:e.comfort,comfortChange:0,comfortAfter:e.comfort,resourceLedger:null,recoveryAction:n.recoveryAction,resilienceGained:0,causalNotes:[],accidents:[],damagedEquipment:[],casualtiesInShift:[],timeline:[],nextState:null}}function Pe(e,n,r,i,a=t){let{production:o,numericTolerance:s}=a,c=y(e,a),l={cableCap:c,workshopEnergy:Math.max(0,n),metal:e.metal,components:e.components},u={cableCap:r,workshopEnergy:r+i,metal:o.metalPerCable*r+o.metalPerPart*i,components:o.componentsPerCable*r+o.componentsPerPart*i},d={cableCap:`c ≤ ${c.toFixed(2).replace(/\.00$/,``)}`,workshopEnergy:`c + p ≤ m (${n.toFixed(3)})`,metal:`${o.metalPerCable}c + p ≤ металл (${e.metal.toFixed(2)})`,components:`c + ${o.componentsPerPart}p ≤ компоненты (${e.components.toFixed(2)})`};return Object.keys(u).map(e=>({id:e,expression:d[e],used:u[e],available:l[e],satisfied:L(u[e],l[e])&&u[e]<=l[e]+s}))}function Fe(e,n,r=t){let i=[],a=[],o=r.numericTolerance,s=C(e,r),c=_(e,r),l=p(e.completedShifts,r);s.kind!==`ongoing`&&i.push(`Миссия уже завершена; следующая смена невозможна.`),c.feasible||i.push(`Топлива недостаточно даже для минимального запуска дизель-генератора.`),L(n.dieselLoad)?je(n.dieselLoad,c.minimum,c.maximum,o)||i.push(`Нагрузка дизеля x=${n.dieselLoad.toFixed(4)} выходит за допустимый диапазон [${c.minimum.toFixed(3)}, ${c.maximum.toFixed(4)}].`):i.push(`Нагрузка дизель-генератора x должна быть конечным числом.`),e.assets.branchDamaged&&n.switches.branch&&i.push(`Повреждённое ответвление к двум жилым блокам нельзя включить до ремонта.`);let u=h(e,r),d=m(e,r);L(n.batteryDelta)?je(n.batteryDelta,u.minDelta,u.maxDelta,o)||i.push(`Изменение заряда батареи ΔB должно быть в пределах [${u.minDelta.toFixed(2)}, +${u.maxDelta.toFixed(2)}].`):i.push(`Режим батареи ΔB должен быть конечным числом.`);let f=L(n.dieselLoad)?r.diesel.baseEnergy+r.diesel.energyPerLoad*n.dieselLoad:0,y=g(e,r),b=f+y-n.batteryDelta;(!L(b)||b<-o)&&i.push(`Бюджет доступной энергии не может быть отрицательным (нельзя зарядить батарею больше выработки).`);let x=v(n.switches,r,e),S=n.energy.residential+n.energy.pump+n.energy.workshop;for(let[e,t]of[[`residential`,`Жилой сектор`],[`pump`,`Водяная станция`],[`workshop`,`Мастерская`]]){let r=n.energy[e],a=x[e];!L(r)||r<-o?i.push(`${t}: выделенная энергия должна быть конечным неотрицательным числом.`):r>a+o&&i.push(a<=o?`${t}: линия отключена, нельзя подавать энергию (${r.toFixed(2)} > 0).`:`${t}: превышен предел потребления (${r.toFixed(2)} > ${a}).`)}let w=x.residential+x.pump+x.workshop,ne=Math.min(Math.max(0,b),w);L(S)&&S>Math.max(0,b)+o?i.push(`Сумма распределённой энергии (${S.toFixed(3)}) превышает бюджет (${b.toFixed(3)}).`):L(S)&&S+.02<ne&&a.push(`Часть доступного бюджета энергии не использована (${S.toFixed(2)} из ${ne.toFixed(2)}).`);let{cable:re,parts:T}=n.production;(!L(re,T)||re<-o||T<-o)&&i.push(`План выпуска мастерской должен содержать конечные неотрицательные значения.`);let ie=Pe(e,n.switches.workshop?n.energy.workshop:0,re,T,r);for(let e of ie)e.satisfied||i.push(`Нарушено ограничение мастерской: ${e.expression} (${e.used.toFixed(3)} > ${e.available.toFixed(3)}).`);let E=Math.max(0,re),ae=Math.max(0,T),oe=e.cable+E,se=e.parts+ae,ce=0,D=0,O=0,k=n.recoveryAction;if(k!==null){let t=r.upgrades[k];k===`repair`&&!e.assets.branchDamaged?i.push(`Ответвление к жилым блокам уже исправлено.`):k===`inverter`&&e.assets.inverterUpgraded?i.push(`Инвертор солнечных панелей уже улучшен.`):k===`battery`&&e.assets.batteryExpanded?i.push(`Аккумуляторный блок уже расширен.`):k===`greenhouse`&&e.assets.greenhouseBuilt?i.push(`Автономная теплица уже построена.`):k===`purifier`&&e.assets.purifierBuilt?i.push(`Водоочиститель уже построен.`):(ce=t.cableCost,D=t.partsCost,O=t.reward,(oe+o<ce||se+o<D)&&i.push(`Недостаточно материалов для «${t.name}»: доступно кабель ${oe.toFixed(2)}, запчасти ${se.toFixed(2)}; нужно ${ce} и ${D}.`))}if(i.length>0)return Ne(e,r,n,i,a,f,y,Math.max(0,b),S,x,ie);let le=r.diesel.baseFuelCost+r.diesel.fuelPerLoad*n.dieselLoad,A=Math.max(0,e.fuel-le),ue=l.waterDemand,de=Me(e,r,n.switches.pump?n.energy.pump:0,ue),j=e.water+de-ue,fe=r.production.metalPerCable*E+r.production.metalPerPart*ae,pe=r.production.componentsPerCable*E+r.production.componentsPerPart*ae,me=Math.max(0,e.metal-fe),M=Math.max(0,e.components-pe),he=Math.max(0,oe-ce),ge=Math.max(0,se-D),_e=e.batteryCapacity+(k===`battery`?r.upgrades.battery.batteryCapacityBonus:0),ve=Math.min(_e,Math.max(0,e.batteryCharge+n.batteryDelta)),ye=!e.assets.branchDamaged&&n.switches.residential&&n.switches.branch&&n.energy.residential+o>=r.lagrange.comfortMinResidentialEnergy?r.comfort.gainWhenPowered:-r.comfort.lossWhenDisrupted,N=Math.min(r.comfort.maximum,Math.max(0,e.comfort+ye)),P=k===`repair`,be=!P&&e.assets.branchDamaged,F={...n.switches,branch:P&&r.totalShifts!==null&&e.completedShifts+1>=r.totalShifts?!0:n.switches.branch};!e.assets.branchDamaged&&!n.switches.branch&&a.push(`Ответвление исправно, но выключатель разомкнут — два жилых блока не получают питание.`),n.switches.residential&&n.energy.residential+o<r.lagrange.comfortMinResidentialEnergy&&a.push(`На дома подано ${n.energy.residential.toFixed(2)} (< ${r.lagrange.comfortMinResidentialEnergy}): комфорт снизится.`),j<r.water.minimumVictory&&a.push(`Запас воды после смены (${j.toFixed(2)}) ниже целевого порога ${r.water.minimumVictory}.`);let xe=ee({completedShifts:e.completedShifts+1,fuel:A,water:j,metal:me,components:M,cable:he,parts:ge,batteryCharge:ve,batteryCapacity:_e,comfort:N,resilienceScore:e.resilienceScore+O,assets:{...e.assets,branchDamaged:be,inverterUpgraded:e.assets.inverterUpgraded||k===`inverter`,batteryExpanded:e.assets.batteryExpanded||k===`battery`,greenhouseBuilt:e.assets.greenhouseBuilt||k===`greenhouse`,purifierBuilt:e.assets.purifierBuilt||k===`purifier`,switches:F},casualties:[...e.casualties]},r),Se=[`Дизель x=${n.dieselLoad.toFixed(3)} дал ${f.toFixed(2)} энергии и израсходовал ${le.toFixed(3)} топлива (остаток ${A.toFixed(3)}).`,`Солнце (${y.toFixed(2)}) и батарея (${n.batteryDelta===0?`в резерве`:n.batteryDelta>0?`заряд +${n.batteryDelta.toFixed(2)}`:`разряд ${n.batteryDelta.toFixed(2)}`}) сформировали бюджет ${b.toFixed(2)}.`,`Насос (w=${n.energy.pump.toFixed(2)}) добавил ${de.toFixed(2)} воды при расходе ${ue.toFixed(2)} → ${j.toFixed(2)}.`,`Мастерская (m=${n.energy.workshop.toFixed(2)}) выпустила кабель ${E.toFixed(2)} и запчасти ${ae.toFixed(2)}.`,k?`План DP: «${r.upgrades[k].name}»${P?` — ответвление восстановлено для включения`:``}.`:`План DP: ожидание без затрат материалов.`],Ce={fuel:{before:e.fuel,added:xe.fuel-A,spent:le,after:xe.fuel},water:{before:e.water,added:de,spent:ue,after:j},metal:{before:e.metal,added:xe.metal-me,spent:fe,after:xe.metal},components:{before:e.components,added:xe.components-M,spent:pe,after:xe.components},cable:{before:e.cable,added:E,spent:ce,after:he},parts:{before:e.parts,added:ae,spent:D,after:ge},batteryCharge:{before:e.batteryCharge,added:n.batteryDelta>0?n.batteryDelta:0,spent:n.batteryDelta<0?-n.batteryDelta:0,after:ve}};return{shiftNumber:e.completedShifts+1,sourceStateKey:te(e),canApply:!0,errors:[],warnings:a,status:C(xe,r),dieselInterval:c,dieselEnergy:f,solarEnergy:y,batteryDelta:n.batteryDelta,batteryRateLimit:d,energyBudget:b,energyAllocated:S,energyCaps:x,productionConstraints:ie,waterAdded:de,waterConsumed:ue,comfortBefore:e.comfort,comfortChange:ye,comfortAfter:N,resourceLedger:Ce,recoveryAction:k,resilienceGained:O,causalNotes:Se,accidents:[],damagedEquipment:[],casualtiesInShift:[],timeline:[],nextState:xe}}function Ie(e,t){let n=t.diesel;return(e-n.costQuadraticCenter)**2+n.costLinearCoefficient*e+n.costWaveAmplitude*Math.sin(n.costWaveFrequency*e)}function Le(e,n,r=t,i,a=I){let o=r.numericTolerance,s=e.completedShifts+1,c=_(e,r),l=p(e.completedShifts,r),u=g(e,r),d=h(e,r),f=m(e,r),y=v(n.switches,r,e),b=[],x=[],S=[],w=[],ne=[],re=new Map;for(let t of e.casualties)re.set(t.id,t);let T=(e,t,n)=>{re.has(e)||(re.set(e,{id:e,name:t,cause:n,shiftNumber:s}),ne.push({id:e,name:t,cause:n}))},ie=e.assets.dieselDamaged,E=e.assets.batteryDamaged,ae=e.assets.pumpDamaged,oe=e.assets.workshopDamaged,se=e.assets.residentialDamaged,ce=e.assets.substationDamaged,D=n.dieselLoad,O=0,k=0,le=e.fuel,A=``,ue=0,de=Math.max(0,Number.isFinite(D)?D:0);if(ie)A=`Дизель-генератор разрушен и не запускается (0 энергии).`,b.push({progress:.08,severity:`accident`,zoneId:`diesel`,title:`Генератор выведен из строя`,detail:A});else if(!Number.isFinite(D)||D<-o)ie=!0,k=Math.min(e.fuel,.25),le=Math.max(0,e.fuel-k),A=`Недопустимая нагрузка x=${Number.isFinite(D)?D.toFixed(2):`NaN`} вызвала клин вала и разрушение дизель-генератора.`,x.push(A),w.push(`Дизель-генератор`),b.push({progress:.1,severity:`fatal`,zoneId:`diesel`,title:`💥 Клин и взрыв дизеля!`,detail:A,residentId:`npc-olga`}),T(`npc-olga`,`Ольга`,`Клин и взрыв дизель-генератора из-за некорректной нагрузки`);else{let t=r.diesel.baseFuelCost+r.diesel.fuelPerLoad*D;if(D>r.diesel.maxLoad+a.tolerances.dieselMaxOverspeedGrace)ie=!0,k=Math.min(e.fuel,t),le=Math.max(0,e.fuel-k),O=0,A=`Разгон генератора до x=${D.toFixed(2)} (> 1,00) вызвал перегрев и взрыв турбины (выработка упала до 0).`,x.push(A),w.push(`Дизель-генератор`),b.push({progress:.12,severity:`fatal`,zoneId:`diesel`,title:`💥 ВЗРЫВ ДИЗЕЛЯ (перегрузка x > 1)!`,detail:A,residentId:`npc-olga`}),T(`npc-olga`,`Ольга`,`Взрыв дизель-генератора при превышении максимальной нагрузки`);else if(t>e.fuel+1e-4){ue=t-e.fuel;let n=t>0?Math.max(0,Math.min(1,e.fuel/t)):0;k=e.fuel,le=0,O=(r.diesel.baseEnergy+r.diesel.energyPerLoad*Math.min(D,r.diesel.maxLoad))*n,ue<=a.tolerances.fuelOverburnGrace?(A=`Небольшой дефицит топлива (${ue.toFixed(3)}): дизель доработал смену с перегревом и издержками, дав ${O.toFixed(2)} энергии.`,S.push(A),b.push({progress:.14,severity:`warn`,zoneId:`diesel`,title:`⚠ Перегрев дизеля (нехватка топлива)`,detail:A})):ue<=.25&&D<=c.maximum+.2?(A=`Топливо кончилось досрочно при x=${D.toFixed(3)} (нужно ${t.toFixed(3)}, было ${e.fuel.toFixed(3)}): дизель заглох с перегревом, дав лишь ${O.toFixed(2)} кВт.`,x.push(A),b.push({progress:.15,severity:`accident`,zoneId:`diesel`,title:`⚠ Топливо выгорело, перегрев дизеля`,detail:A})):(ie=!0,O*=.4,A=`Нехватка топлива при x=${D.toFixed(3)} (нужно ${t.toFixed(3)}, было ${e.fuel.toFixed(3)}): сухой ход взорвал генератор.`,x.push(A),w.push(`Дизель-генератор`),b.push({progress:.15,severity:`fatal`,zoneId:`diesel`,title:`💥 Перегрев и взрыв на сухом ходу!`,detail:A,residentId:`npc-olga`}),T(`npc-olga`,`Ольга`,`Пожар и взрыв дизеля из-за топливного голодания`))}else{de=Math.min(D,r.diesel.maxLoad),k=Math.min(e.fuel,t),le=Math.max(0,e.fuel-k),O=r.diesel.baseEnergy+r.diesel.energyPerLoad*de;let n=Ie(de,r),s=i?.dieselOptimalCost??.216,c=n>0?Ae(s/Math.max(s,n)):1;D>r.diesel.maxLoad+o?(A=`Нагрузка x=${D.toFixed(2)} чуть выше номинала 1,00 — мощность ограничена до ${O.toFixed(2)} с повышенным износом.`,S.push(A),b.push({progress:.14,severity:`warn`,zoneId:`diesel`,title:`⚠ Небольшой перегруз оборотов дизеля`,detail:A})):c<a.thresholds.dieselMinEfficiency?(A=`Дизель x=${de.toFixed(3)} дал ${O.toFixed(2)} энергии при заметном перерасходе/износе (C=${n.toFixed(3)}).`,S.push(A),b.push({progress:.14,severity:`warn`,zoneId:`diesel`,title:`⚠ Вибрация и повышенный износ дизеля`,detail:A})):(A=`Дизель x=${de.toFixed(3)} дал ${O.toFixed(2)} энергии и израсходовал ${k.toFixed(3)} топлива.`,b.push({progress:.12,severity:`info`,zoneId:`diesel`,title:`Дизель запущен (x=${de.toFixed(2)})`,detail:A}))}}let j=n.batteryDelta,fe=0,pe=e.batteryCharge,me=``;E?(pe=0,me=`Накопитель повреждён и отключён от шины.`):!Number.isFinite(j)||j>d.maxDelta+a.tolerances.batteryBoundsGrace?(E=!0,pe=Math.max(0,e.batteryCharge*.4),fe=Math.max(0,e.batteryCapacity-e.batteryCharge),me=`Перезаряд ΔB=${Number.isFinite(j)?j.toFixed(2):`NaN`} > +${d.maxDelta.toFixed(2)}: пробой и возгорание аккумуляторной сборки!`,x.push(me),w.push(`Аккумуляторная батарея`),b.push({progress:.25,severity:`accident`,zoneId:`battery`,title:`⚡ Пробой и пожар батареи!`,detail:me})):j<d.minDelta-a.tolerances.batteryBoundsGrace?(E=!0,fe=-Math.max(0,-d.minDelta)*.4,pe=0,me=`Глубокий переразряд ΔB=${j.toFixed(2)} < ${d.minDelta.toFixed(2)}: контроллер выбило, батарея вышла из строя.`,x.push(me),w.push(`Аккумуляторная батарея`),b.push({progress:.25,severity:`accident`,zoneId:`battery`,title:`⚠ Глубокий разряд — батарея повреждена!`,detail:me})):j>d.maxDelta+o||j<d.minDelta-o?(fe=Math.max(d.minDelta,Math.min(d.maxDelta,j)),pe=Math.min(e.batteryCapacity,Math.max(0,e.batteryCharge+fe)),me=`ΔB=${j.toFixed(2)} незначительно вышел за предел — сработал ограничитель с издержками (применено ${fe.toFixed(2)}).`,S.push(me),b.push({progress:.24,severity:`warn`,zoneId:`battery`,title:`⚠ Сработал ограничитель батареи`,detail:me})):(fe=j,pe=Math.min(e.batteryCapacity,Math.max(0,e.batteryCharge+j)),me=Math.abs(j)<=1e-6?`Батарея в резерве (ΔB = 0).`:j>0?`Заряд батареи +${j.toFixed(2)}.`:`Разряд батареи ${j.toFixed(2)}.`);let M=Math.max(0,O+u-fe),he=Math.max(0,O+u-j);if(ce){M*=.75;let e=`Шина подстанции была повреждена в прошлой смене: пропускная мощность снижена на 25% до ремонта.`;S.push(e),b.push({progress:.3,severity:`warn`,zoneId:`substation`,title:`⚠ Повреждённая шина (−25% к мощности)`,detail:e})}let ge=!1;if(e.assets.branchDamaged&&n.switches.branch){ge=!0,M*=.55;let e=n.switches.residential&&n.energy.residential>.2,t=e?`Подано напряжение на оборванную линию Б1–Б2: мощное короткое замыкание выжгло ввод и унесло жизнь Максима!`:`Замкнут рубильник на оборванном ответвлении Б1–Б2: короткое замыкание просадило сеть!`;x.push(t),b.push({progress:.34,severity:e?`fatal`:`accident`,zoneId:`blocks`,title:`⚡ КЗ на оборванной линии Б1–Б2!`,detail:t,residentId:e?`npc-max`:void 0}),e&&T(`npc-max`,`Максим`,`Поражение электрической дугой при включении оборванной линии Б1–Б2`)}let _e=Number.isFinite(n.energy.residential)?n.energy.residential:0,ve=Number.isFinite(n.energy.pump)?n.energy.pump:0,ye=Number.isFinite(n.energy.workshop)?n.energy.workshop:0,N=Math.max(0,_e)+Math.max(0,ve)+Math.max(0,ye),P=Math.max(0,_e),be=Math.max(0,ve),F=Math.max(0,ye);if(_e<-o||ve<-o||ye<-o){let e=`Отрицательное значение мощности вызвало сбой автоматики на подстанции.`;x.push(e),P=Math.max(0,P),be=Math.max(0,be),F=Math.max(0,F),b.push({progress:.38,severity:`accident`,zoneId:`substation`,title:`⚠ Сбой подстанции`,detail:e})}let xe=(e,t,n,r,i)=>{if(r<=o)return 0;if(!n){let n=`На отключённый фидер «${e}» подано ${r.toFixed(2)} кВт — пробой изоляции впустую сжёг мощность.`;return x.push(n),b.push({progress:.4,severity:`accident`,zoneId:t,title:`⚡ Пробой на выкл. линии (${e})`,detail:n}),0}if(r>i+o){if(r<=i+Math.max(a.tolerances.lineCapGraceAbs,i*a.tolerances.lineCapGraceFraction)){let n=`Линия «${e}» чуть выше номинала (${r.toFixed(2)} > ${i}) — автоматика ограничила подачу до ${i.toFixed(2)} с нагревом.`;return S.push(n),b.push({progress:.42,severity:`warn`,zoneId:t,title:`⚠ Нагрев линии: ${e}`,detail:n}),i}let n=`Превышен предел линии «${e}» (${r.toFixed(2)} > ${i}): перегорел линейный трансформатор на подстанции!`;return x.push(n),w.push(`Трансформатор (${e})`),t===`residential`&&(se=!0),t===`pump`&&(ae=!0),t===`workshop`&&(oe=!0),b.push({progress:.42,severity:`accident`,zoneId:t,title:`💥 Перегрузка линии: ${e} (сгорел трансформатор)!`,detail:n}),t===`residential`?i*.45:0}return r},Se=se?y.residential*.5:y.residential;if(se&&P>Se+o&&n.switches.residential){let e=`Жилая линия работает через сгоревший трансформатор (потолок снижен до ${Se.toFixed(2)} кВт).`;S.push(e),P=Se,b.push({progress:.41,severity:`warn`,zoneId:`residential`,title:`⚠ Сгоревший трансформатор жилья (50% потолка)`,detail:e})}else P=xe(`Жилой квартал`,`residential`,n.switches.residential,P,Se);be=ae?0:xe(`Водонасосная`,`pump`,n.switches.pump,be,y.pump),F=oe?0:xe(`Цех`,`workshop`,n.switches.workshop,F,y.workshop);let Ce=!1;if(N>M+.02){let e=N-M;if(e<=Math.max(a.tolerances.gridOverloadGraceAbs,M*a.tolerances.gridOverloadGraceFraction)&&M>.15){let e=Math.max(0,M/Math.max(.01,N));P*=e,be*=e,F*=e;let t=`Лёгкий перегруз бюджета (${N.toFixed(2)} > ${M.toFixed(2)}): подстанция удержала сеть с издержками (подача ${(e*100).toFixed(0)}%).`;S.push(t),b.push({progress:.46,severity:`warn`,zoneId:`substation`,title:`⚠ Напряжение просело (в пределах допуска)`,detail:t})}else if(e>1.2||M<=.15){Ce=!0,ce=!0,P=0,be=0,F=0;let t=e>a.tolerances.substationFatalOverload,n=t?`Критическая перегрузка подстанции (${N.toFixed(2)} > ${M.toFixed(2)}) вызвала взрыв шины и тотальный блэкаут! Монтёр Дима погиб при аварии.`:`Перегрузка подстанции (${N.toFixed(2)} > ${M.toFixed(2)}) выбила автоматы — посёлок полностью обесточен!`;x.push(n),w.push(`Силовая шина подстанции`),b.push({progress:.48,severity:t?`fatal`:`accident`,zoneId:`substation`,title:t?`💥 ВЗРЫВ ПОДСТАНЦИИ И БЛЭКАУТ!`:`💥 ПЕРЕГРУЗКА — БЛЭКАУТ!`,detail:n,residentId:t?`npc-dima`:void 0}),t&&T(`npc-dima`,`Дима`,`Взрыв дуги на силовой шине подстанции из-за критической перегрузки сети`)}else{let e=Math.max(0,M/Math.max(.01,N)*.78);P*=e,be*=e,F*=e;let t=`Превышен бюджет энергии (${N.toFixed(2)} > ${M.toFixed(2)}): аварийная просадка напряжения снизила питание до ${(e*100).toFixed(0)}%.`;x.push(t),b.push({progress:.48,severity:`accident`,zoneId:`substation`,title:`⚠ Аварийная просадка на подстанции`,detail:t})}}else M<.05&&N<=.05&&(Ce=!0);let we=l.waterDemand,Te=Me(e,r,ae||!n.switches.pump?0:be,we),Ee=e.water+Te-we,De=Math.max(0,Ee);if(Ee<=o){let e=`Запас воды полностью исчерпан (${Ee.toFixed(2)} → 0,00)! Смотритель Иван и повар Анна погибли от обезвоживания.`;x.push(e),b.push({progress:.62,severity:`fatal`,zoneId:`pump`,title:`☠ ПОСЁЛОК ОСТАЛСЯ БЕЗ ВОДЫ!`,detail:e,residentId:`npc-ivan`}),T(`npc-ivan`,`Иван`,`Критическое обезвоживание посёлка при нулевом запасе воды`),T(`npc-anna`,`Анна`,`Остановка жизнеобеспечения столовой из-за полного исчерпания воды`)}else De<r.water.minimumVictory&&b.push({progress:.6,severity:`warn`,zoneId:`pump`,title:`⚠ Нехватка воды (${De.toFixed(2)})`,detail:`Насос дал только +${Te.toFixed(2)}, запас упал ниже целевых ${r.water.minimumVictory}.`});let Oe=!e.assets.branchDamaged&&n.switches.residential&&n.switches.branch&&P+o>=a.tolerances.residentialComfortThreshold,ke=Oe?r.comfort.gainWhenPowered:-r.comfort.lossWhenDisrupted;(Ce||ge||P<1)&&(ke=Math.min(ke,-2));let L=Math.min(r.comfort.maximum,Math.max(0,e.comfort+ke));if(L<=1||Ce&&!n.switches.residential){let e=Ce?`Полное отключение света и тепла в жилых домах: жители получили критическое переохлаждение!`:`Сильный дефицит энергии в домах обрушил комфорт до опасного уровня.`;x.push(e),b.push({progress:.68,severity:L===0?`fatal`:`accident`,zoneId:`residential`,title:L===0?`☠ ОБЕСТОЧИВАНИЕ И ЗАМЕРЗАНИЕ!`:`⚠ Холод в жилом квартале`,detail:e,residentId:L===0?`npc-anna`:void 0}),L===0&&T(`npc-anna`,`Анна`,`Критическое переохлаждение при полном обесточивании жилого сектора`)}else Oe||b.push({progress:.66,severity:`warn`,zoneId:`residential`,title:`⚠ Снижение комфорта (${e.comfort} → ${L})`,detail:`На жилой сектор дошло ${P.toFixed(2)} кВт (или линия Б1–Б2 не запитана).`});let je=Number.isFinite(n.production.cable)?n.production.cable:0,Ne=Number.isFinite(n.production.parts)?n.production.parts:0,Fe=Pe(e,n.switches.workshop?F:0,Math.max(0,je),Math.max(0,Ne),r),Le=Fe.filter(e=>!e.satisfied),Re=0,ze=0,Be=0,Ve=0;if(oe&&(je>o||Ne>o)){let e=`Цех обесточен или повреждён — станки не запустились, выпуск равен 0.`;x.push(e),b.push({progress:.74,severity:`accident`,zoneId:`workshop`,title:`⚠ Простой повреждённого цеха`,detail:e})}else if(je<-o||Ne<-o){oe=!0;let e=`Отрицательный план выпуска сбил ЧПУ станка — механическая поломка в цехе!`;x.push(e),w.push(`Станки производственного цеха`),b.push({progress:.74,severity:`accident`,zoneId:`workshop`,title:`💥 Поломка станка (отрицательный ввод)`,detail:e})}else if(Le.length>0&&(je>o||Ne>o)){let t=Math.max(0,...Le.map(e=>e.used-e.available));if(t<=a.tolerances.productionConstraintGrace){let e=1;for(let t of Le)t.used>1e-6&&(e=Math.min(e,Math.max(0,t.available/t.used)));Re=Math.max(0,Math.floor(je*e*1e3)/1e3),ze=Math.max(0,Math.floor(Ne*e*1e3)/1e3),Be=r.production.metalPerCable*Re+r.production.metalPerPart*ze,Ve=r.production.componentsPerCable*Re+r.production.componentsPerPart*ze;let n=`План цеха чуть превысил предел (${t.toFixed(3)}) — выпуск урезан до ${Re.toFixed(2)} каб. и ${ze.toFixed(2)} дет. без поломки станка.`;S.push(n),b.push({progress:.74,severity:`warn`,zoneId:`workshop`,title:`⚠ Корректировка выпуска в цехе`,detail:n})}else{oe=!0,Be=Math.min(e.metal,(r.production.metalPerCable*je+r.production.metalPerPart*Ne)*.5),Ve=Math.min(e.components,(r.production.componentsPerCable*je+r.production.componentsPerPart*Ne)*.5);let t=Le.map(e=>e.expression).join(`; `),n=je+Ne>F+2.5||je>2,i=`Перегрузка цеха (${t}) привела к заклиниванию станков: сырьё испорчено, выпуск = 0!${n?` Мастер Сергей погиб при разрыве оснастки!`:``}`;x.push(i),w.push(`Станки производственного цеха`),b.push({progress:.76,severity:n?`fatal`:`accident`,zoneId:`workshop`,title:n?`💥 РАЗРЫВ СТАНКА В ЦЕХЕ!`:`💥 Заклинило станки в цехе!`,detail:i,residentId:n?`npc-sergey`:void 0}),n&&T(`npc-sergey`,`Сергей`,`Тяжёлая авария на заклинившем станке из-за невыполнимого плана выпуска`)}}else Re=Math.max(0,je),ze=Math.max(0,Ne),Be=r.production.metalPerCable*Re+r.production.metalPerPart*ze,Ve=r.production.componentsPerCable*Re+r.production.componentsPerPart*ze,(Re>o||ze>o)&&b.push({progress:.74,severity:`info`,zoneId:`workshop`,title:`Цех: +${Re.toFixed(2)} каб., +${ze.toFixed(2)} дет.`,detail:`Производственный план выполнен без перегрузок.`});let He=Math.max(0,e.metal-Be),Ue=Math.max(0,e.components-Ve),We=e.cable+Re,Ge=e.parts+ze,Ke=0,qe=0,Je=0,Ye=e.assets.branchDamaged,R=e.assets.inverterUpgraded,Xe=e.assets.batteryExpanded,Ze=e.assets.greenhouseBuilt,z=e.assets.purifierBuilt,B=`План развития: ожидание без затрат материалов.`,V=n.recoveryAction;if(V!==null){let t=r.upgrades[V];V===`repair`&&!e.assets.branchDamaged||V===`inverter`&&e.assets.inverterUpgraded||V===`battery`&&e.assets.batteryExpanded||V===`greenhouse`&&e.assets.greenhouseBuilt||V===`purifier`&&e.assets.purifierBuilt?(B=`Проект «${t.name}» уже был построен ранее — бригада отработала впустую.`,b.push({progress:.85,severity:`warn`,zoneId:`depot`,title:`⚠ «${t.name}» уже установлен`,detail:B})):We+o<t.cableCost||Ge+o<t.partsCost?(B=`Срыв монтажа «${t.name}»: на складе лишь ${We.toFixed(2)} каб. / ${Ge.toFixed(2)} дет. (нужно ${t.cableCost} / ${t.partsCost}).`,x.push(B),b.push({progress:.86,severity:`accident`,zoneId:`depot`,title:`💥 Срыв стройки: нехватка материалов!`,detail:B})):(Ke=t.cableCost,qe=t.partsCost,Je=t.reward,V===`repair`&&(Ye=!1),V===`inverter`&&(R=!0),V===`battery`&&(Xe=!0),V===`greenhouse`&&(Ze=!0),V===`purifier`&&(z=!0),B=`Проект «${t.name}» успешно смонтирован на площадке.`,b.push({progress:.86,severity:`info`,zoneId:`depot`,title:`✓ Построено: ${t.name}`,detail:B}))}let Qe=Math.max(0,We-Ke),H=Math.max(0,Ge-qe),$e=e.batteryCapacity+(Xe&&!e.assets.batteryExpanded?r.upgrades.battery.batteryCapacityBonus:0),et=Math.min($e,Math.max(0,pe)),tt;if(i){let t=[],s=Ie(de,r),c=1;if(ie||!Number.isFinite(D)||D<-o||D>r.diesel.maxLoad+a.tolerances.dieselMaxOverspeedGrace||ue>a.tolerances.fuelOverburnGrace)c=0;else{let e=i.dieselOptimalCost>0?Ae(i.dieselOptimalCost/Math.max(i.dieselOptimalCost,s)):1,t=i.dieselOptimalEnergy>0?Ae(O/(i.dieselOptimalEnergy*.9)):1;c=Ae(.65*e+.35*t),E&&(c*=.65)}t.push({station:`diesel`,efficiency:c,threshold:a.thresholds.dieselMinEfficiency,passed:c>=a.thresholds.dieselMinEfficiency,playerMetric:`x=${Number.isFinite(D)?D.toFixed(3):`—`}, C=${s.toFixed(3)}, E_д=${O.toFixed(2)}`,optimalMetric:`x*=${i.dieselOptimalX.toFixed(3)}, C*=${i.dieselOptimalCost.toFixed(3)}, E*=${i.dieselOptimalEnergy.toFixed(2)}`,deficitSummary:ie?`Генератор разрушен`:`Выработка ${(O-i.dieselOptimalEnergy).toFixed(2)}, потери +${Math.max(0,s-i.dieselOptimalCost).toFixed(3)}`});let l=r.lagrange.weights,u=l[0]*Math.log1p(n.switches.residential?P:0)+l[1]*Math.log1p(n.switches.pump&&!ae?be:0)+l[2]*Math.log1p(n.switches.workshop&&!oe?F:0),d=i.lagrangeOptimalUtility>0?Ae(u/i.lagrangeOptimalUtility):1;(ge||Ce)&&(d=Math.min(d,.2)),ae&&(d*=.65),t.push({station:`lagrange`,efficiency:d,threshold:a.thresholds.lagrangeMinEfficiency,passed:d>=a.thresholds.lagrangeMinEfficiency,playerMetric:`U=${u.toFixed(2)} (${P.toFixed(2)} / ${be.toFixed(2)} / ${F.toFixed(2)})`,optimalMetric:`U*=${i.lagrangeOptimalUtility.toFixed(2)} (${i.lagrangeOptimalAllocation.residential.toFixed(2)} / ${i.lagrangeOptimalAllocation.pump.toFixed(2)} / ${i.lagrangeOptimalAllocation.workshop.toFixed(2)})`,deficitSummary:Ce?`Блэкаут подстанции`:ge?`Короткое замыкание Б1–Б2`:`Дефицит полезности ΔU = ${Math.max(0,i.lagrangeOptimalUtility-u).toFixed(2)}`});let f=r.production.cableObjectiveWeight*Re+r.production.partsObjectiveWeight*ze,p=i.simplexOptimalValue,m=r.endurance&&!n.switches.workshop?Number(je<=o&&Ne<=o):oe?0:p>0?Ae(f/p):1;t.push({station:`simplex`,efficiency:m,threshold:a.thresholds.simplexMinEfficiency,passed:m>=a.thresholds.simplexMinEfficiency,playerMetric:`Z=${f.toFixed(2)} (каб=${Re.toFixed(2)}, дет=${ze.toFixed(2)})`,optimalMetric:`Z*=${p.toFixed(2)} (каб=${i.simplexOptimalPlan.cable.toFixed(2)}, дет=${i.simplexOptimalPlan.parts.toFixed(2)})`,deficitSummary:oe?`Станки цеха вышли из строя`:`Недовыпуск ΔZ = ${Math.max(0,p-f).toFixed(2)}`});let h=i.dpChosenValue??null,g=i.dpOptimalValue,_=V!==null&&(V===`repair`&&!e.assets.branchDamaged||V===`inverter`&&e.assets.inverterUpgraded||V===`battery`&&e.assets.batteryExpanded||V===`greenhouse`&&e.assets.greenhouseBuilt||V===`purifier`&&e.assets.purifierBuilt||We+o<r.upgrades[V].cableCost||Ge+o<r.upgrades[V].partsCost),v=1;_?v=.15:V===i.dpOptimalAction?v=1:g!==null&&h===null?v=0:g!==null&&g>0&&h!==null&&(v=Ae(h/g)),t.push({station:`dp`,efficiency:v,threshold:a.thresholds.dpMinEfficiency,passed:v>=a.thresholds.dpMinEfficiency,playerMetric:`${V??`wait`}${h===null?` (V=−∞)`:` (V=${h})`}`,optimalMetric:`${i.dpOptimalAction??`wait`}${g===null?` (V*=−∞)`:` (V*=${g})`}`,deficitSummary:_?`Срыв строительства (нехватка материалов или дубль)`:h===null&&g!==null?`Выбранная траектория не обеспечивает победу`:`Потеря ценности Беллмана ΔV = ${g!==null&&h!==null?Math.max(0,g-h).toFixed(1):`0`}`});let y=a.weights.diesel*c+a.weights.lagrange*d+a.weights.simplex*m+a.weights.dp*v,C=y>=a.thresholds.survivalOverall;if(tt={overallEfficiency:y,survivalThreshold:a.thresholds.survivalOverall,survivedThreshold:C,stations:t},!C&&x.length===0){let e=Math.round(y*100),t=Math.round(a.thresholds.survivalOverall*100),n=`Суммарная эффективность решений (${e}%) ниже порога выживания (${t}%): накопившийся перерасход и дефицит привели к падению запаса воды и сбою подстанции!`;x.push(n),De=Math.max(0,De-.5),L=Math.max(0,L-1),b.push({progress:.9,severity:`accident`,zoneId:`substation`,title:`⚠ Эффективность ${e}% < порога ${t}%!`,detail:n})}else if(C&&x.length===0&&S.length>0){let e=Math.round(y*100);b.push({progress:.92,severity:`info`,zoneId:`substation`,title:`✓ Порог выживания пройден (${e}%)`,detail:`Посёлок пережил смену с допустимыми техническими издержками.`})}}let nt=ee({completedShifts:e.completedShifts+1,fuel:le,water:De,metal:He,components:Ue,cable:Qe,parts:H,batteryCharge:et,batteryCapacity:$e,comfort:L,resilienceScore:e.resilienceScore+Je,assets:{branchDamaged:Ye,inverterUpgraded:R,batteryExpanded:Xe,greenhouseBuilt:Ze,purifierBuilt:z,dieselDamaged:ie,batteryDamaged:E,pumpDamaged:ae,workshopDamaged:oe,residentialDamaged:se,substationDamaged:ce,switches:{...n.switches,branch:!ge&&n.switches.branch}},casualties:Array.from(re.values())},r),rt=[`${A} ${me}`,`Бюджет по факту: ${M.toFixed(2)} (заявлено ${N.toFixed(2)}; солнце ${u.toFixed(2)}).`,`Вода: насос +${Te.toFixed(2)}, расход −${we.toFixed(2)} → ${De.toFixed(2)}.`,`Цех: кабель +${Re.toFixed(2)}, детали +${ze.toFixed(2)}.`,B],it={fuel:{before:e.fuel,added:nt.fuel-le,spent:k,after:nt.fuel},water:{before:e.water,added:Te,spent:we,after:De},metal:{before:e.metal,added:nt.metal-He,spent:Be,after:nt.metal},components:{before:e.components,added:nt.components-Ue,spent:Ve,after:nt.components},cable:{before:e.cable,added:Re,spent:Ke,after:Qe},parts:{before:e.parts,added:ze,spent:qe,after:H},batteryCharge:{before:e.batteryCharge,added:Math.max(0,et-e.batteryCharge),spent:Math.max(0,e.batteryCharge-et),after:et}};return{shiftNumber:s,sourceStateKey:te(e),canApply:!0,errors:x,warnings:S,status:C(nt,r),dieselInterval:c,dieselEnergy:O,solarEnergy:u,batteryDelta:j,batteryRateLimit:f,energyBudget:he,energyAllocated:N,energyCaps:y,productionConstraints:Fe,waterAdded:Te,waterConsumed:we,comfortBefore:e.comfort,comfortChange:ke,comfortAfter:L,resourceLedger:it,recoveryAction:V,resilienceGained:Je,causalNotes:rt,accidents:x,damagedEquipment:w,casualtiesInShift:ne,timeline:b.sort((e,t)=>e.progress-t.progress),evaluation:tt,nextState:nt}}function Re(e,t){if(!t.canApply||t.nextState===null)throw Error(`Нельзя зафиксировать смену: план содержит ошибки или нарушения ограничений.`);if(te(e)!==t.sourceStateKey)throw Error(`Состояние сети изменилось после расчёта предпросмотра; пересчитайте предпросмотр.`);return w(t.nextState)}function ze(e){let t=new Map,n=(t,n)=>`${t}::${e.stateKey(n)}`,r=(i,a)=>{let o=n(a,i),s=t.get(o);if(s)return s;if(a>=e.horizon){let n={stage:a,stateKey:e.stateKey(i),state:i,value:e.terminalValue(i),candidates:[],selectedAction:null,selectedActionKey:null,terminal:!0};return t.set(o,n),n}let c=[];for(let t of e.actions(i,a)){let n=e.transition(i,t,a);if(!n||!Number.isFinite(n.reward))continue;let o=e.stateKey(n.nextState),s=r(n.nextState,a+1);c.push({action:t,actionKey:e.actionKey(t),reward:n.reward,nextState:n.nextState,nextStateKey:o,continuationValue:s.value,value:s.value===null?null:n.reward+s.value,...n.transitionResult?{transitionResult:n.transitionResult}:{}})}let l=null;for(let t of c)t.value!==null&&(l===null||l.value===null||t.value>l.value+e.tolerance)&&(l=t);let u={stage:a,stateKey:e.stateKey(i),state:i,value:l?.value??null,candidates:c,selectedAction:l?.action??null,selectedActionKey:l?.actionKey??null,terminal:!1};return t.set(o,u),u},i=r(e.initialState,e.initialStage),a=[],o=i;for(;!o.terminal&&o.selectedActionKey!==null;){let e=o.candidates.find(e=>e.actionKey===o.selectedActionKey);if(!e)break;let r=t.get(n(o.stage+1,e.nextState));if(!r)break;a.push({stage:o.stage,state:o.state,action:e.action,nextState:e.nextState}),o=r}let s=[...t.values()].sort((e,t)=>t.stage-e.stage||e.stateKey.localeCompare(t.stateKey));return{feasible:i.value!==null,initialValue:i.value,initialNode:i,nodes:s,policy:a}}function Be(e,t=1e-4){let n=e.nodes.filter(e=>!e.terminal),r=n;if(n.length>10){let t=new Set(e.policy.map(e=>`${e.stage}::${te(e.state)}`));t.add(`${e.initialNode.stage}::${e.initialNode.stateKey}`);let i=n.filter(e=>t.has(`${e.stage}::${e.stateKey}`));i.length>0&&(r=i)}let i=e.nodes.filter(e=>e.terminal),a=r.map(e=>({stage:e.stage,state:e.state,stateKey:e.stateKey,expectedValue:e.value,expectedActionKey:e.selectedActionKey,candidateActionKeys:e.candidates.map(e=>e.actionKey),candidates:e.candidates}));return{rows:a,terminalNodes:i,rowIndex:0,attempts:0,history:[],tolerance:t,complete:a.length===0}}function Ve(e,n=t){let r=_(e,n);if(!r.feasible)return null;let i=O(r.minimum,r.maximum,n.diesel);if(i.status!==`converged`||!i.best)return null;let a=i.best.x,o=n.diesel.baseEnergy+n.diesel.energyPerLoad*a+g(e,n)-0,s={residential:!0,branch:!e.assets.branchDamaged,pump:!0,workshop:!0},c=v(s,n,e),l=A(o,n.lagrange.weights,[c.residential,c.pump,c.workshop],n.numericTolerance),u=ve(e,l.allocation.workshop,n);return!u.plan||u.session.status!==`optimal`?null:{dieselLoad:a,batteryDelta:0,switches:s,energy:l.allocation,production:u.plan}}function He(e,n=t,r){let i=new Map,a=te(e),o=n.totalShifts??e.completedShifts+3,s=new Map,c=t=>{if(!n.endurance||t===e.completedShifts)return n;let r=s.get(t);return r||(r=we(n.endurance.seed,t),s.set(t,r)),r},l=(t,n)=>{if(n===e.completedShifts&&r&&te(t)===a)return r;let o=te(t);return i.has(o)||i.set(o,Ve(t,c(n))),i.get(o)??null};return{initialState:e,initialStage:e.completedShifts,horizon:o,tolerance:n.numericTolerance,stateKey:te,actionKey:e=>e??`wait`,actions:(e,t)=>{let n=c(t);if(C(e,n).kind!==`ongoing`)return[];let r=n.availableUpgrades,i=[];return r.includes(`repair`)&&e.assets.branchDamaged&&i.push(`repair`),r.includes(`inverter`)&&!e.assets.inverterUpgraded&&i.push(`inverter`),r.includes(`battery`)&&!e.assets.batteryExpanded&&i.push(`battery`),r.includes(`greenhouse`)&&!e.assets.greenhouseBuilt&&i.push(`greenhouse`),r.includes(`purifier`)&&!e.assets.purifierBuilt&&i.push(`purifier`),i.push(null),i},transition:(e,t,r)=>{let i=l(e,r);if(!i)return null;let a=c(r),o={...i,recoveryAction:t},s=n.endurance?Le(e,o,a):Fe(e,o,a);return!s.canApply||!s.nextState||n.endurance&&(s.status.kind===`lost`||t&&!s.resilienceGained)?null:{nextState:s.nextState,reward:s.resilienceGained,transitionResult:s}},terminalValue:e=>{let t=C(e,n);return n.endurance?t.kind===`lost`?null:2*e.comfort+Math.min(e.water,3)+Math.min(e.fuel,1.5)+e.batteryCharge:t.kind===`won`?e.comfort*2:null}}}function Ue(e,n=t,r){return ze(He(e,n,r))}function We(e){let t=[],n=0;for(;n<e.length;){let r=e[n];if(/\s/.test(r))n+=1;else if(/[0-9.]/.test(r)){let r=n,i=0;for(;r<e.length&&/[0-9.]/.test(e[r]);)e[r]===`.`&&(i+=1),r+=1;if(i>1)return`Неверный формат десятичного числа.`;let a=e.slice(n,r),o=Number(a);if(!Number.isFinite(o))return`Число выходит за допустимые пределы.`;t.push({type:`number`,value:o}),n=r}else if(/[a-zA-Zπ_]/.test(r)){let r=n;for(;r<e.length&&/[a-zA-Z0-9π_]/.test(e[r]);)r+=1;t.push({type:`ident`,value:e.slice(n,r).toLowerCase()}),n=r}else if(r===`(`)t.push({type:`lparen`}),n+=1;else if(r===`)`)t.push({type:`rparen`}),n+=1;else if(r===`+`||r===`-`||r===`*`||r===`/`||r===`^`)t.push({type:`op`,value:r}),n+=1;else return`Неподдерживаемый символ «${r}» в выражении.`}return t}function Ge(e,t={}){let n=e.trim();if(!n)return{ok:!1,kind:`empty`,message:`Поле пустое.`};let r=n.replace(/,/g,`.`).replace(/−/g,`-`).replace(/·|×/g,`*`).replace(/÷/g,`/`).replace(/\*\*/g,`^`).replace(/²/g,`^2`).replace(/³/g,`^3`),i=Number(r);if(Number.isFinite(i)&&/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(r))return{ok:!0,value:i,isFormula:!1};let a=We(r);if(typeof a==`string`)return{ok:!1,kind:`syntax`,message:a};let o=[];for(let e=0;e<a.length;e+=1){let t=o[o.length-1],n=a[e];if(t){let e=t.type===`number`||t.type===`rparen`||t.type===`ident`&&!(n.type===`lparen`&&Ke(t.value)),r=n.type===`ident`||n.type===`lparen`||n.type===`number`;e&&r&&(t.type!==`number`||n.type!==`number`)&&o.push({type:`op`,value:`*`})}o.push(n)}let s=0;function c(){return o[s]}function l(){return o[s++]}function u(){let e=d();for(;;){let t=c();if(t?.type===`op`&&(t.value===`+`||t.value===`-`)){l();let n=d();e=t.value===`+`?e+n:e-n}else break}return e}function d(){let e=f();for(;;){let t=c();if(t?.type===`op`&&(t.value===`*`||t.value===`/`)){l();let n=f();if(t.value===`/`){if(Math.abs(n)<1e-15)throw RangeError(`Деление на ноль в формуле.`);e/=n}else e*=n}else break}return e}function f(){let e=p(),t=c();return t?.type===`op`&&t.value===`^`?(l(),e**f()):e}function p(){let e=c();if(e?.type===`op`&&(e.value===`+`||e.value===`-`)){l();let t=p();return e.value===`-`?-t:t}return m()}function m(){let e=c();if(!e)throw SyntaxError(`Неожиданный конец выражения.`);if(e.type===`number`)return l(),e.value;if(e.type===`lparen`){l();let e=u();if(c()?.type!==`rparen`)throw SyntaxError(`Не хватает закрывающей скобки ).`);return l(),e}if(e.type===`ident`){if(l(),e.value===`pi`||e.value===`π`)return Math.PI;if(e.value===`e`)return Math.E;if(e.value in t)return t[e.value];if(Ke(e.value)){if(c()?.type!==`lparen`)throw SyntaxError(`После функции ${e.value} ожидаются скобки (...).`);l();let t=u();if(c()?.type!==`rparen`)throw SyntaxError(`Не хватает скобки после ${e.value}(...).`);return l(),qe(e.value,t)}throw SyntaxError(`Неизвестное имя «${e.value}» в формуле.`)}throw SyntaxError(`Синтаксическая ошибка в выражении.`)}try{let e=u();return s<o.length?{ok:!1,kind:`syntax`,message:`Лишние символы в конце выражения.`}:Number.isFinite(e)?{ok:!0,value:e,isFormula:!0}:{ok:!1,kind:`domain`,message:`Результат выражения не является конечным числом.`}}catch(e){return e instanceof RangeError?{ok:!1,kind:`domain`,message:e.message}:{ok:!1,kind:`syntax`,message:e instanceof Error?e.message:`Не удалось разобрать выражение.`}}}function Ke(e){return[`sin`,`cos`,`tan`,`sqrt`,`abs`,`ln`,`log`].includes(e)}function qe(e,t){switch(e){case`sin`:return Math.sin(t);case`cos`:return Math.cos(t);case`tan`:return Math.tan(t);case`sqrt`:if(t<0)throw RangeError(`Нельзя извлечь квадратный корень из отрицательного числа.`);return Math.sqrt(t);case`abs`:return Math.abs(t);case`ln`:case`log`:if(t<=0)throw RangeError(`Логарифм определён только для положительных чисел.`);return Math.log(t);default:throw SyntaxError(`Неизвестная функция «${e}».`)}}function Je(e){return{step:e.initialStep,data:e.initialData,attempts:[],hintsUsed:0,errorCount:0,applied:!1,selectedParameters:[...e.initialParameters??[]],extraParameters:[]}}var Ye={evaluatedShifts:0,efficiencySum:0,stationSums:{diesel:0,lagrange:0,simplex:0,dp:0}};function R(e){return e.waveState.effectiveConfig}var Xe={repair:`Ремонт линии Б1–Б2`,inverter:`Солнечный инвертор`,battery:`Аккумуляторный модуль`,greenhouse:`Автономная теплица`,purifier:`Водоочиститель`,wait:`Отложить строительство`};function Ze(e){return{initialStep:e,initialData:null,hints:{},evaluate:()=>({accepted:!0,message:`Записано.`}),confirm:()=>({accepted:!0,message:`Записано.`}),resetData:()=>null}}function z(e,t={}){let n=e.trim();if(!n)return{value:0,valid:!1,raw:``};let r=Ge(n,t);return!r.ok||!Number.isFinite(r.value)?{value:0,valid:!1,raw:n}:{value:r.value,valid:!0,raw:n}}function B(e,t){let n=e.findIndex(e=>e.station===t.station&&e.stepLabel===t.stepLabel);if(n===-1)return[...e,t];let r=[...e];return r[n]=t,r}function V(e,t){return[...e,t]}function Qe(e,t){return e.filter(e=>e.station!==t)}function H(e,t){return{kind:`accepted`,title:e,message:t,revealsAnswer:!1}}function $e(e){return e.dieselSuboptimalLoad===null?e.dieselSession.samples.length>0&&e.dieselSession.best?e.dieselSession.best.x:null:e.dieselSuboptimalLoad}function et(e){let t=R(e),n=$e(e)??0;return(e.state.assets.dieselDamaged?0:t.diesel.baseEnergy+t.diesel.energyPerLoad*n)+g(e.state,t)-(e.batteryConfirmed?e.batteryDelta:0)}function tt(e){return!e.switches.workshop||!e.allocation?0:e.allocation.workshop}function nt({state:e,history:t=[],shiftDiffs:n=[],learning:r,previousWaveId:a,profileId:o=i,seed:c=Math.floor(Math.random()*4294967296),reportTotals:l=Ye}={}){let d=o===`endurance`?u(c,e?.completedShifts??0):s(o),p=e??f(d),m=Oe(p.completedShifts,a,d),h=m.effectiveConfig,y=_(p,h),b={...p.assets.switches},x=v(b,h,p),S=Ue(p,h),C=r||{diesel:Je(Ze(`diesel`)),lagrange:Je(Ze(`lagrange`)),simplex:Je(Ze(`simplex`)),dp:Je(Ze(`dp`))};return{profileId:o,state:p,activeStation:`diesel`,switches:b,batteryDelta:0,batteryConfirmed:!1,dieselSetupConfirmed:!1,dieselSession:ce(y.minimum,y.maximum,h.diesel),dieselSuboptimalLoad:null,rawDieselParams:null,lagrangeSession:ue(g(p,h),[x.residential,x.pump,x.workshop],h.lagrange.weights),allocation:null,simplexSetupConfirmed:!1,simplexSession:j(_e(p,0,h)),simplexSelection:null,productionPlan:null,dpSetupConfirmed:!1,dpResult:S,dpSession:Be(S),recoveryAction:null,dpChoiceConfirmed:!1,waveState:m,staleStations:{},auditTrail:[],history:t,reportTotals:l,learning:C,lastFeedback:H(`Смена ${p.completedShifts+1} · ${m.sessionWave.title}`,m.sessionWave.description),shiftDiffs:n}}function rt(e){let{endurance:t}=R(e),n=t?u(t.seed,e.state.completedShifts):s(e.profileId);if(e.waveState.surgeChecked||!Ce(n))return{session:e,triggered:!1};let r=ke(e.state,e.waveState,(e,t)=>Ue(e,t).feasible,n);if(!r||!r.nextWaveState.surgeEvent)return{session:{...e,waveState:{...e.waveState,surgeChecked:!0}},triggered:!1};let i=r.nextWaveState.surgeEvent,a=r.nextWaveState.effectiveConfig,o={...e.staleStations};i.dieselMaxLoad===void 0&&i.solarDelta===void 0&&i.fuelShockDelta===void 0||$e(e)===null&&!e.dieselSetupConfirmed||(o.diesel=!0),(e.allocation!==null||e.lagrangeSession.phase!==`lagrangian`)&&(o.lagrange=!0),(e.productionPlan!==null||e.simplexSetupConfirmed)&&(o.simplex=!0),(e.dpChoiceConfirmed||e.dpSetupConfirmed)&&(o.dp=!0);let c=Ue(r.nextState,a),l=Be(c);return{triggered:!0,session:{...e,state:r.nextState,waveState:r.nextWaveState,staleStations:o,dpResult:c,dpSession:l,lastFeedback:H(`⚡ Событие среды: ${i.title}`,i.description)}}}function it(e,t){return{...e,activeStation:t}}function at(e){let t=e.activeStation,n=R(e),r=Qe(e.auditTrail,t),i={...e.staleStations,[t]:!1},a=H(`Параметры сброшены`,`Можете ввести расчёт для этой станции заново.`);if(t===`diesel`){let t=_(e.state,n);return{...e,batteryDelta:0,batteryConfirmed:!1,dieselSetupConfirmed:!1,dieselSession:ce(t.minimum,t.maximum,n.diesel),dieselSuboptimalLoad:null,rawDieselParams:null,staleStations:i,auditTrail:r,lastFeedback:a}}if(t===`lagrange`){let t=v(e.switches,n,e.state);return{...e,lagrangeSession:ue(et(e),[t.residential,t.pump,t.workshop],n.lagrange.weights),allocation:null,staleStations:i,auditTrail:r,lastFeedback:a}}if(t===`simplex`){let t=tt(e);return{...e,simplexSetupConfirmed:!1,simplexSelection:null,simplexSession:j(_e(e.state,t,n)),productionPlan:null,staleStations:i,auditTrail:r,lastFeedback:a}}let o=Ue(e.state,n);return{...e,dpSetupConfirmed:!1,dpResult:o,dpSession:Be(o),recoveryAction:null,dpChoiceConfirmed:!1,staleStations:i,auditTrail:r,lastFeedback:a}}function ot(e,t){let n=R(e),r={...e.switches,[t]:!e.switches[t]},i={residential:e.waveState.consumerLabels[0],branch:`Ответвление Б1–Б2`,pump:e.waveState.consumerLabels[1],workshop:e.waveState.consumerLabels[2]},a=v(r,n,e.state),o=e.lagrangeSession;return o.phase!==`complete`&&(o=ue(et(e),[a.residential,a.pump,a.workshop],n.lagrange.weights)),{...e,switches:r,lagrangeSession:o,lastFeedback:H(`${i[t]}: ${r[t]?`ВКЛ`:`ВЫКЛ`}`,`Положение рубильника изменено.`)}}function st(t,n){let r=ne[n];if(!t.state.assets[n])return{...t,lastFeedback:H(`Ремонт не требуется`,`${r} уже в исправном состоянии.`)};let{cable:i,parts:a}=e,o=R(t);if(t.state.cable+o.numericTolerance<i||t.state.parts+o.numericTolerance<a)return{...t,lastFeedback:{kind:`incorrect-step`,title:`Недостаточно материалов`,message:`Для ремонта «${r}» нужно ${i.toFixed(1)} каб. и ${a.toFixed(1)} дет. (сейчас ${t.state.cable.toFixed(2)} / ${t.state.parts.toFixed(2)}).`,revealsAnswer:!1}};let s=w(t.state);s.cable=Math.max(0,s.cable-i),s.parts=Math.max(0,s.parts-a),s.assets[n]=!1;let c=Ue(s,o),l=Be(c),u={...t.staleStations};return t.allocation!==null&&(n===`residentialDamaged`||n===`pumpDamaged`||n===`workshopDamaged`||n===`substationDamaged`)&&(u.lagrange=!0),t.batteryConfirmed&&n===`batteryDamaged`&&(u.diesel=!0),t.productionPlan!==null&&n===`workshopDamaged`&&(u.simplex=!0),{...t,state:s,dpResult:c,dpSession:l,staleStations:u,lastFeedback:H(`Отремонтировано: ${r}`,`Списано ${i.toFixed(1)} каб. и ${a.toFixed(1)} дет. Узел снова готов к работе.`)}}function ct(e,t,n,r,i){let a=R(e),o=z(t),s=z(n),c=z(r),l=z(i),u=_(e.state,a),d=o.valid&&s.valid&&Math.abs(o.value-u.minimum)<=.01&&Math.abs(s.value-u.maximum)<=.01,f=a.diesel.minLipschitzBound,p=c.valid&&c.value+1e-6>=f&&c.value<=10,m=l.valid&&l.value>0&&l.value<=.25,h=o.valid&&s.valid&&c.valid&&l.valid,g=B(e.auditTrail,{station:`diesel`,stepLabel:`Постановка метода ломаных`,playerInput:`x ∈ [${o.raw||`∅`}; ${s.raw||`∅`}], L=${c.raw||`∅`}, ε=${l.raw||`∅`}`,expectedLogic:`x ∈ [${u.minimum.toFixed(2)}; ${u.maximum.toFixed(4)}] (из ограничения топлива 0,2 + 0,8x ≤ F и x ≤ ${a.diesel.maxLoad.toFixed(2)}), L ≥ ${f}, ε ∈ (0; 0,25].`,severity:!h||!d||!p?`error`:m?`ok`:`suboptimal`,impactSummary:!h||!d||!p?`Неверно заданные границы или слишком малая константа Липшица искажают поиск минимума потерь и допускают работу за пределом топлива.`:`Интервал и константа Липшица заданы корректно.`}),v=o.value,y=Math.max(v+.01,s.value),b=Math.max(.05,c.value),x=Math.max(.001,l.value),S=ce(v,y,{...a.diesel,lipschitzBound:b,searchTolerance:x});return{...e,dieselSetupConfirmed:!0,dieselSession:S,dieselSuboptimalLoad:null,staleStations:{...e.staleStations,diesel:!1},rawDieselParams:{lower:o.value,upper:s.value,lipschitz:c.value,epsilon:l.value},auditTrail:g,lastFeedback:H(`Параметры записаны`,`Теперь вы можете выполнять замеры C(x) и задать рабочую нагрузку дизеля.`)}}function lt(e,t,n){let r=z(t),i=z(n,{x:r.value}),a=se(r.value),o=r.valid&&i.valid&&Math.abs(i.value-a)<=.005,s=r.value>=e.dieselSession.interval.lower-1e-6&&r.value<=e.dieselSession.interval.upper+1e-6,c=V(e.auditTrail,{station:`diesel`,stepLabel:`Замер #${e.dieselSession.samples.length+1}`,playerInput:`x = ${r.raw||`∅`} (${r.value.toFixed(4)}), C(x) = ${i.raw||`∅`} (${i.value.toFixed(4)})`,expectedLogic:`Точное значение функции потерь в точке x=${r.value.toFixed(4)} равно C(x) = ${a.toFixed(4)} на отрезке [${e.dieselSession.interval.lower.toFixed(2)}; ${e.dieselSession.interval.upper.toFixed(4)}].`,severity:r.valid&&i.valid&&o&&s?`ok`:`error`,impactSummary:r.valid&&i.valid&&o&&s?`Точка замера рассчитана верно.`:`Ошибка в вычислении C(x) или выход за интервал исказили нижнюю ломаную ℓ(x).`}),l=[...e.dieselSession.samples,{x:r.value,value:i.value}].sort((e,t)=>e.x-t.x),u=l.reduce((e,t)=>!e||t.value<e.value?t:e,e.dieselSession.best),d=e.dieselSession.lipschitzBound,f=1/0;for(let e=0;e<l.length-1;e+=1){let t=l[e],n=l[e+1],r=.5*(t.value+n.value)-.5*d*(n.x-t.x);r<f&&(f=r)}let p=u&&Number.isFinite(f)?Math.max(0,u.value-f):1/0,m=Number.isFinite(p)&&p<=e.dieselSession.tolerance,h={...e.dieselSession,samples:l,best:u,optimalityGap:p,iteration:e.dieselSession.iteration+1,status:m?`converged`:`running`};return{...e,dieselSession:h,auditTrail:c,lastFeedback:H(`Замер записан`,`Точка x = ${r.value.toFixed(4)} добавлена в журнал замеров.`)}}function ut(e,t){let n=R(e),r=z(t),i=_(e.state,n),a=O(i.minimum,i.maximum,n.diesel).best?.x??i.minimum,o=r.valid&&r.value>=i.minimum-1e-6&&r.value<=i.maximum+I.tolerances.fuelOverburnGrace,s=se(a)/Math.max(se(a),se(r.value)),c=o&&s>=I.thresholds.dieselMinEfficiency,l=B(e.auditTrail,{station:`diesel`,stepLabel:`Рабочая нагрузка дизеля x`,playerInput:`x = ${r.raw||`∅`} (${r.value.toFixed(4)})`,expectedLogic:`По методу Пиявского–Шуберта минимум потерь на [${i.minimum.toFixed(2)}; ${i.maximum.toFixed(4)}] достигается при x* ≈ ${a.toFixed(3)} (порог эффективности ≥ ${(I.thresholds.dieselMinEfficiency*100).toFixed(0)}%).`,severity:!o||!r.valid?`error`:c?`ok`:`suboptimal`,impactSummary:!o||!r.valid?`Нагрузка выходит за физический предел [0; x_max] — это ведёт к перегреву, сухому ходу или взрыву генератора.`:c?`Режим укладывается в допустимый порог эффективности.`:`Эффективность ниже порога — заметный перерасход топлива и вибрация.`});return{...e,dieselSuboptimalLoad:r.value,staleStations:{...e.staleStations,diesel:!1},auditTrail:l,lastFeedback:H(`Нагрузка зафиксирована`,`Выставлена нагрузка дизеля x = ${r.value.toFixed(4)}.`)}}function dt(e,t){let n=R(e),r=z(t),i=h(e.state,n),a=r.valid&&r.value>=i.minDelta-1e-6&&r.value<=i.maxDelta+1e-6,o=B(e.auditTrail,{station:`diesel`,stepLabel:`Режим накопителя ΔB`,playerInput:`ΔB = ${r.raw||`∅`} (${r.value.toFixed(2)})`,expectedLogic:`Допустимый диапазон за смену [${i.minDelta.toFixed(2)}; +${i.maxDelta.toFixed(2)}] при текущем заряде ${e.state.batteryCharge.toFixed(2)}/${e.state.batteryCapacity.toFixed(1)}.`,severity:a?`ok`:`error`,impactSummary:a?`Изменение заряда укладывается в пределы накопителя.`:`Выход за пределы заряда/разряда приводит к пробою контроллера и отказу батареи в смене.`});return{...e,batteryDelta:r.value,batteryConfirmed:!0,staleStations:{...e.staleStations,diesel:!1},auditTrail:o,lastFeedback:H(`ΔB зафиксировано`,`Задано изменение заряда батареи ΔB = ${r.value.toFixed(2)}.`)}}function ft(e,t){let n=R(e),r=n.lagrange.weights,i=e=>String(t.get(e)??``).trim(),a=e.lagrangeSession.phase,o=v(e.switches,n,e.state);if(a===`lagrangian`){let t=i(`sign`),n=i(`constraint`),r=t===`minus`&&n===`sum-minus-energy`,a=B(e.auditTrail,{station:`lagrange`,stepLabel:`Шаг 1/4: Функция Лагранжа`,playerInput:`знак=${t||`не выбрано`}, скобка=${n||`не выбрано`}`,expectedLogic:`Для задачи максимизации U(e) при Σe ≤ E используется L(e, λ) = U(e) − λ(Σeᵢ − E).`,severity:r?`ok`:`error`,impactSummary:r?`Функция Лагранжа записана верно.`:`Неверный знак или скобка меняют знак множителя λ и нарушают условия ККТ.`});return{...e,lagrangeSession:{...e.lagrangeSession,phase:`derivatives`},auditTrail:a,lastFeedback:H(`Шаг 1/4 записан`,`Перейдите к условиям стационарности.`)}}if(a===`derivatives`){let t=i(`numerators`),n=t.split(/[;,\s]+/).filter(Boolean).map(e=>z(e)),a=z(i(`offset`)),s=z(i(`power`)),c=z(i(`coefficient`)),l=[o.residential>0?r[0]:0,o.pump>0?r[1]:0,o.workshop>0?r[2]:0],u=n.length===3&&n.every((e,t)=>e.valid&&Math.abs(e.value-l[t])<=1e-4)&&a.valid&&Math.abs(a.value-1)<=1e-4&&s.valid&&Math.abs(s.value-1)<=1e-4&&c.valid&&Math.abs(c.value-1)<=1e-4,d=B(e.auditTrail,{station:`lagrange`,stepLabel:`Шаг 2/4: Стационарность`,playerInput:`веса=[${t||`∅`}], сдвиг=${a.raw||`∅`}, степень=${s.raw||`∅`}, k_λ=${c.raw||`∅`}`,expectedLogic:`∂L/∂eᵢ = wᵢ/(1 + eᵢ)¹ − 1·λ = 0 при текущих весах [${l.join(`, `)}] (0 для выключенной линии).`,severity:u?`ok`:`error`,impactSummary:u?`Условия стационарности составлены точно.`:`Некорректная производная искажает последующий расчёт λ и долей мощности.`});return{...e,lagrangeSession:{...e.lagrangeSession,phase:`lambda`},auditTrail:d,lastFeedback:H(`Шаг 2/4 записан`,`Перейдите к нахождению множителя λ.`)}}if(a===`lambda`){let t=z(i(`lambda`)),n=et(e),a=A(Math.max(0,n),r,[o.residential,o.pump,o.workshop]),s=t.valid&&Math.abs(t.value-a.lambda)<=.04,c=B(e.auditTrail,{station:`lagrange`,stepLabel:`Шаг 3/4: Множитель λ`,playerInput:`λ = ${t.raw||`∅`} (${t.value.toFixed(4)})`,expectedLogic:`При бюджете E=${Math.max(0,n).toFixed(3)} и активных лимитах [${o.residential}, ${o.pump}, ${o.workshop}] баланс даёт λ* = ${a.lambda.toFixed(4)}.`,severity:s?`ok`:`error`,impactSummary:s?`Множитель Лагранжа найден верно.`:`Ошибка в λ сдвигает распределение eᵢ и ведёт к недогрузу или перегрузке сети.`});return{...e,lagrangeSession:{...e.lagrangeSession,phase:`allocation`},auditTrail:c,lastFeedback:H(`Шаг 3/4 записан`,`Вычислите распределение (e_r, e_p, e_w).`)}}let s=z(i(`residential`)),c=z(i(`pump`)),l=z(i(`workshop`));return mt(e,{residential:s.value,pump:c.value,workshop:l.value},s.valid&&c.valid&&l.valid)}function pt(e,t){let n=z(String(t.get(`residential`)??``)),r=z(String(t.get(`pump`)??``)),i=z(String(t.get(`workshop`)??``));return mt(e,{residential:n.value,pump:r.value,workshop:i.value},n.valid&&r.valid&&i.valid)}function mt(e,t,n){let r=R(e),i=r.lagrange.weights,a=et(e),o=v(e.switches,r,e.state),s=A(Math.max(0,a),i,[o.residential,o.pump,o.workshop]),c=t.residential+t.pump+t.workshop,l=t.residential>=-1e-6&&t.pump>=-1e-6&&t.workshop>=-1e-6,u=t.residential<=o.residential+Math.max(I.tolerances.lineCapGraceAbs,o.residential*I.tolerances.lineCapGraceFraction)&&t.pump<=o.pump+Math.max(I.tolerances.lineCapGraceAbs,o.pump*I.tolerances.lineCapGraceFraction)&&t.workshop<=o.workshop+Math.max(I.tolerances.lineCapGraceAbs,o.workshop*I.tolerances.lineCapGraceFraction),d=c<=Math.max(0,a)+Math.max(I.tolerances.gridOverloadGraceAbs,Math.max(0,a)*I.tolerances.gridOverloadGraceFraction),f=n&&l&&u&&d,p=l?i[0]*Math.log1p(Math.min(o.residential,t.residential))+i[1]*Math.log1p(Math.min(o.pump,t.pump))+i[2]*Math.log1p(Math.min(o.workshop,t.workshop)):0,m=f&&(s.utility<=0||p/s.utility>=I.thresholds.lagrangeMinEfficiency),h=B(e.auditTrail,{station:`lagrange`,stepLabel:`Шаг 4/4: Распределение мощности (e_r, e_p, e_w)`,playerInput:`дома=${t.residential.toFixed(2)}, насос=${t.pump.toFixed(2)}, цех=${t.workshop.toFixed(2)} (Σ=${c.toFixed(2)})`,expectedLogic:`Оптимум ККТ при E=${Math.max(0,a).toFixed(3)} и весах [${i.join(`, `)}]: e_r=${s.allocation.residential.toFixed(2)}, e_p=${s.allocation.pump.toFixed(2)}, e_w=${s.allocation.workshop.toFixed(2)} (порог ≥ ${(I.thresholds.lagrangeMinEfficiency*100).toFixed(0)}%).`,severity:f?m?`ok`:`suboptimal`:`error`,impactSummary:f?m?`Распределение укладывается в допустимый порог эффективности.`:`Эффективность ниже порога — возможен дефицит воды, тепла или энергии цеха.`:`Существенно нарушены пределы линий, отключённых рубильников или общий бюджет E — возможна перегрузка или блэкаут.`});return{...e,lagrangeSession:{...e.lagrangeSession,phase:`complete`,completion:f?m?`optimal`:`feasible-suboptimal`:`incomplete`},allocation:t,staleStations:{...e.staleStations,lagrange:!1},auditTrail:h,lastFeedback:H(`Распределение зафиксировано`,`Дома: ${t.residential.toFixed(2)}, Насос: ${t.pump.toFixed(2)}, Цех: ${t.workshop.toFixed(2)}.`)}}function ht(e,n,r,i,a,o=t){let{production:s}=o,c=[];return a.hasCable&&c.push({name:`Лимит кабеля`,coefficients:[1,0],bound:s.cableMax}),a.hasEnergy&&c.push({name:`Энергия цеха`,coefficients:[1,1],bound:Math.max(0,n)}),a.hasMetal&&c.push({name:`Металл`,coefficients:[s.metalPerCable,s.metalPerPart],bound:e.metal}),a.hasComp&&c.push({name:`Компоненты`,coefficients:[s.componentsPerCable,s.componentsPerPart],bound:e.components}),a.hasWater&&c.push({name:`Вода W_t ≥ 1,5`,coefficients:[0,0],bound:Math.max(0,e.water)}),c.length===0&&c.push({name:`Нет ограничений`,coefficients:[0,0],bound:0}),{variableNames:[`c`,`p`],objective:[r,i],constraints:c}}function gt(e,t){let n=R(e),r=z(String(t.get(`objC`)??``)),i=z(String(t.get(`objP`)??``)),a=t.get(`c_cable`)===`on`,o=t.get(`c_energy`)===`on`,s=t.get(`c_metal`)===`on`,c=t.get(`c_comp`)===`on`,l=t.get(`c_water`)===`on`,u=r.valid&&i.valid&&Math.abs(r.value-n.production.cableObjectiveWeight)<=1e-4&&Math.abs(i.value-n.production.partsObjectiveWeight)<=1e-4&&a&&o&&s&&c&&!l,d=[];a||d.push(`c ≤ ${n.production.cableMax}`),o||d.push(`c + p ≤ e_w`),s||d.push(`2c + p ≤ M_t`),c||d.push(`c + 2p ≤ K_t`);let f=B(e.auditTrail,{station:`simplex`,stepLabel:`Шаг 1: Постановка задачи ЛП`,playerInput:`Z = ${r.value}c + ${i.value}p; отм.: ${[a&&`кабель`,o&&`энергия`,s&&`металл`,c&&`компоненты`,l&&`вода(лишн.)`].filter(Boolean).join(`, `)||`нет`}`,expectedLogic:`Z = ${n.production.cableObjectiveWeight}c + ${n.production.partsObjectiveWeight}p при 4 ограничениях: c ≤ ${n.production.cableMax}, c + p ≤ e_w, 2c + p ≤ M_t, c + 2p ≤ K_t (норма воды не относится к цеху).`,severity:u?`ok`:d.length>0||!r.valid||!i.valid||Math.abs(r.value-5)>1e-4||Math.abs(i.value-4)>1e-4?`error`:`suboptimal`,impactSummary:u?`Линейная программа сформулирована точно.`:`Пропущенные ограничения или неверные коэффициенты ведут к невыполнимому плану выпуска и поломке станков.`}),p=tt(e),m=ht(e.state,p,r.value,i.value,{hasCable:a,hasEnergy:o,hasMetal:s,hasComp:c,hasWater:l},n);return{...e,simplexSetupConfirmed:!0,simplexSelection:{objC:r.value,objP:i.value,hasCable:a,hasEnergy:o,hasMetal:s,hasComp:c,hasWater:l},simplexSession:j(m),auditTrail:f,lastFeedback:H(`Таблица построена`,`Выполняйте шаги pivot или утвердите план выпуска.`)}}function _t(e,t){let n=z(String(t.get(`column`)??``)),r=z(String(t.get(`row`)??``)),i=z(String(t.get(`pivot`)??``)),a=Math.round(n.value),o=Math.round(r.value),s=e.simplexSession,c=Math.max(0,s.tableau.length-1),l=s.variableNames.length,u=s.tableau[o]?.[a],d=n.valid&&r.valid&&o>=0&&o<c&&a>=0&&a<l&&u!==void 0&&Math.abs(u)>1e-9,f=pe(s),p=i.valid&&u!==void 0&&Math.abs(u-i.value)<=.02,m=f.kind===`pivot`&&a===f.enteringColumn&&o===f.leavingRow&&p,h=V(e.auditTrail,{station:`simplex`,stepLabel:`Pivot #${s.iteration+1}`,playerInput:`строка=${r.raw||`∅`}, столбец=${n.raw||`∅`}, эл-т=${i.raw||`∅`}`,expectedLogic:f.kind===`pivot`?`Ожидался столбец ${f.enteringColumn} (наиболее отриц. Z), строка ${f.leavingRow} (min b/a) и элемент ${f.pivotElement.toFixed(3)}.`:`Таблица уже находится в оптимальном виде (все оценки в строке Z ≥ 0).`,severity:m?`ok`:`error`,impactSummary:m?`Шаг симплекс-метода выполнен верно.`:d?`Нарушен выбор входящего столбца или тест отношений b/a — базис смещён в неоптимальную или недопустимую вершину.`:`Указан нулевой или несуществующий элемент таблицы — шаг не пересчитал базис.`}),g=s;if(d){let e=s.tableau.map(e=>[...e]),t=e[o][a];for(let n=0;n<=l;n+=1)e[o][n]=e[o][n]/t;for(let t=0;t<e.length;t+=1){if(t===o)continue;let n=e[t][a];if(!(Math.abs(n)<=1e-12))for(let r=0;r<=l;r+=1)e[t][r]=e[t][r]-n*e[o][r]}let n=[...s.basis];n[o]=a;let r=(e[e.length-1]??[]).slice(0,l).every(e=>e>=-1e-6);g={...s,tableau:e,basis:n,iteration:s.iteration+1,status:r?`optimal`:`ready`}}return{...e,simplexSession:g,auditTrail:h,lastFeedback:H(`Шаг выполнен`,d?`Симплекс-таблица пересчитана.`:`Координаты шага записаны.`)}}function vt(e,t){let n=R(e),r=z(String(t.get(`cable`)??``)),i=z(String(t.get(`parts`)??``)),a={cable:r.value,parts:i.value},o=tt(e),s=he(ge(_e(e.state,Math.max(0,o),n))),c=s?.originalVariables[0]??0,l=s?.originalVariables[1]??0,u=y(e.state,n),d=r.valid&&i.valid&&a.cable>=-1e-6&&a.parts>=-1e-6&&a.cable<=u+I.tolerances.productionConstraintGrace&&a.cable+a.parts<=Math.max(0,o)+I.tolerances.productionConstraintGrace&&2*a.cable+a.parts<=e.state.metal+I.tolerances.productionConstraintGrace&&a.cable+2*a.parts<=e.state.components+I.tolerances.productionConstraintGrace,f=s?.objectiveValue??0,p=5*Math.max(0,a.cable)+4*Math.max(0,a.parts),m=f>0?p/f:1,h=d&&m>=I.thresholds.simplexMinEfficiency,g=B(e.auditTrail,{station:`simplex`,stepLabel:`Шаг 3: План выпуска (c, p)`,playerInput:`кабель c = ${r.raw||`∅`} (${a.cable.toFixed(3)}), детали p = ${i.raw||`∅`} (${a.parts.toFixed(3)})`,expectedLogic:`При e_w=${Math.max(0,o).toFixed(3)}, M_t=${e.state.metal.toFixed(1)}, K_t=${e.state.components.toFixed(1)} оптимум симплекса: c* = ${c.toFixed(3)}, p* = ${l.toFixed(3)} (порог ≥ ${(I.thresholds.simplexMinEfficiency*100).toFixed(0)}%).`,severity:d?h?`ok`:`suboptimal`:`error`,impactSummary:d?h?`План выпуска укладывается в допустимый порог эффективности.`:`Эффективность выпуска ниже порога — материалов может не хватить для этапа 04.`:`План превышает энергию цеха, станок или запасы склада — станки заклинит или сработает урезание выпуска.`});return{...e,productionPlan:a,staleStations:{...e.staleStations,simplex:!1},auditTrail:g,lastFeedback:H(`План выпуска записан`,`Задано производство: кабель ${a.cable.toFixed(3)}, детали ${a.parts.toFixed(3)}.`)}}function yt(e,t){let n=R(e),r=String(t.get(`terminalRule`)??``),i=String(t.get(`horizonRule`)??``),a=n.endurance?i===`rolling`&&r===`survival-reserves`:r===`win-2q`&&(i===`full-horizon`||i===`two-shifts`),o=B(e.auditTrail,{station:`dp`,stepLabel:`Шаг 1: Постановка уравнения Беллмана`,playerInput:`горизонт=${i||`не выбрано`}, V_T=${r||`не выбрано`}`,expectedLogic:n.endurance?`Обратная индукция на 3 смены. V_T = 2·C_жиз + min(W, 3) + min(F, 1,5) + B для жизнеспособного посёлка, иначе −∞.`:`Обратная индукция на весь горизонт T = ${n.totalShifts} смены с терминальной оценкой V_T = 2·C_жиз при выполнении целей победы (иначе −∞).`,severity:a?`ok`:`error`,impactSummary:a?`Постановка ДП верна.`:`Искажённый горизонт или терминальная оценка ведут к близорукому выбору проекта без учёта будущих смен.`});return{...e,dpSetupConfirmed:!0,auditTrail:o,lastFeedback:H(`Постановка ДП записана`,`Заполняйте таблицу Беллмана или выберите проект.`)}}function bt(e,t){let n=String(t.get(`value`)??``).trim(),r=String(t.get(`action`)??``).trim(),i=e.dpSession.rows[e.dpSession.rowIndex];if(!i)return e;let a=null,o=!0;if(n!==``&&n!==`-inf`&&n!==`-∞`&&n!==`−∞`){let e=Ge(n);e.ok&&Number.isFinite(e.value)?a=e.value:(o=!1,a=0)}let s=r===`__choose__`||r===``?null:r,c=o&&(a===null?i.expectedValue===null:i.expectedValue!==null&&Math.abs(a-i.expectedValue)<=e.dpSession.tolerance),l=i.expectedValue===null?s===null:s===i.expectedActionKey,u=V(e.auditTrail,{station:`dp`,stepLabel:`Строка DP #${e.dpSession.rowIndex+1} (Смена ${i.stage+1})`,playerInput:`V=${n||`−∞`}, действие=${s?Xe[s]??s:`нет (−∞)`}`,expectedLogic:`V_t(S) = ${i.expectedValue===null?`−∞`:i.expectedValue}, оптимальное действие: ${i.expectedActionKey?Xe[i.expectedActionKey]??i.expectedActionKey:`нет (−∞)`}.`,severity:c&&l?`ok`:`error`,impactSummary:c&&l?`Строка Беллмана вычислена верно.`:`Неточная оценка Беллмана искажает сравнение проектов между 1-й и 2-й сменой.`}),d=e.dpSession.rowIndex+1,f=d>=e.dpSession.rows.length,p={...e.dpSession,rowIndex:d,attempts:e.dpSession.attempts+1,complete:f,history:[...e.dpSession.history,{stage:i.stage,stateKey:i.stateKey,submittedValue:a,submittedActionKey:s,accepted:!0}]};return{...e,dpSession:p,auditTrail:u,lastFeedback:H(`Строка записана`,f?`Таблица заполнена — выберите проект развития.`:`Переход к строке ${d+1}.`)}}function xt(e){return{...e,dpSetupConfirmed:!0,dpSession:{...e.dpSession,rowIndex:e.dpSession.rows.length,complete:!0},lastFeedback:H(`Выбор проекта`,`Выберите проект развития для текущей смены.`)}}function St(e,t){let n=R(e),r=t===`repair`||t===`inverter`||t===`battery`||t===`greenhouse`||t===`purifier`?t:null,i=r??`wait`,a=e.dpResult.policy[0]?.action??null,o=e.productionPlan??{cable:0,parts:0},s=e.state.cable+Math.max(0,o.cable),c=e.state.parts+Math.max(0,o.parts),l=e.dpResult.initialNode.candidates.find(e=>e.action===r),u=e.dpResult.initialNode.value,d=l?.value!==null&&l?.value!==void 0&&u&&u>0?l.value/u:+(r===a),f=r===a||d>=I.thresholds.dpMinEfficiency?`ok`:`suboptimal`,p=r===a?`Выбор соответствует оптимальной политике Беллмана.`:`Выбор укладывается в порог выживания (возможны небольшие издержки по ресурсам или рейтингу).`;if(r!==null){let t=n.upgrades[r];r===`repair`&&!e.state.assets.branchDamaged||r===`inverter`&&e.state.assets.inverterUpgraded||r===`battery`&&e.state.assets.batteryExpanded||r===`greenhouse`&&e.state.assets.greenhouseBuilt||r===`purifier`&&e.state.assets.purifierBuilt?(f=`error`,p=`Объект «${t.name}» уже установлен — ресурсы или время смены потрачены впустую.`):s+1e-6<t.cableCost||c+1e-6<t.partsCost?(f=`error`,p=`Материалов недостаточно (${s.toFixed(2)}/${c.toFixed(2)} < ${t.cableCost}/${t.partsCost}) — монтаж сорвётся прямо на площадке!`):r!==a&&f!==`ok`&&(f=`suboptimal`,p=`Проект ниже порога эффективности на горизонте ${n.totalShifts??3} смен (проверьте состояние Б1–Б2 и будущую погоду).`)}else a!==null&&f!==`ok`&&(f=`suboptimal`,p=`Отказ от постройки при том, что по Беллману требовался проект «${Xe[a]??a}».`);let m=B(e.auditTrail,{station:`dp`,stepLabel:`Шаг 3: Выбор проекта развития`,playerInput:Xe[i]??i,expectedLogic:`Оптимальное решение по уравнению Беллмана: ${a?Xe[a]:`Отложить строительство`}.`,severity:f,impactSummary:p});return{...e,dpSetupConfirmed:!0,dpSession:{...e.dpSession,rowIndex:e.dpSession.rows.length,complete:!0},recoveryAction:r,dpChoiceConfirmed:!0,staleStations:{...e.staleStations,dp:!1},auditTrail:m,lastFeedback:H(`Проект выбран`,r?`Выбран «${Xe[r]}». Можно разместить на карте или сразу запускать смену.`:`Выбрано ожидание без строительства.`)}}function Ct(e){return{dieselLoad:$e(e)??0,batteryDelta:e.batteryConfirmed?e.batteryDelta:0,switches:{...e.switches},energy:e.allocation?{...e.allocation}:{residential:0,pump:0,workshop:0},production:e.productionPlan?{...e.productionPlan}:{cable:0,parts:0},recoveryAction:e.dpChoiceConfirmed?e.recoveryAction:null}}function wt(e,t,n){let r=R(e),i=[...e.auditTrail],a=_(e.state,r),o=O(a.minimum,a.maximum,r.diesel).best?.x??a.minimum;$e(e)===null&&(i=B(i,{station:`diesel`,stepLabel:`Рабочая нагрузка дизеля x`,playerInput:`не настроено (0,000)`,expectedLogic:`Требовался поиск минимума C(x) на [0; ${a.maximum.toFixed(4)}], x* ≈ ${o.toFixed(3)}.`,severity:`error`,impactSummary:`Генератор запущен на холостых 0,00 — дефицит выработки в сети.`}));let s=Math.max(0,n.energyBudget),c=v(t.switches,r,e.state),l=A(s,r.lagrange.weights,[c.residential,c.pump,c.workshop]);e.state.assets.branchDamaged&&t.switches.branch&&(i=V(i,{station:`lagrange`,stepLabel:`Аварийное включение ветки Б1–Б2`,playerInput:`Рубильник Б1–Б2: ВКЛ при обрыве`,expectedLogic:`При обрыве ответвление Б1–Б2 должно оставаться отключённым до завершения ремонта.`,severity:`error`,impactSummary:`Замыкание оборванной линии под напряжением вызвало электрическую дугу и короткое замыкание!`})),e.allocation||(i=B(i,{station:`lagrange`,stepLabel:`Распределение мощности`,playerInput:`не задано (0 / 0 / 0)`,expectedLogic:`При E=${s.toFixed(3)} и весах [${r.lagrange.weights.join(`, `)}] оптимум ККТ: e_r=${l.allocation.residential.toFixed(2)}, e_p=${l.allocation.pump.toFixed(2)}, e_w=${l.allocation.workshop.toFixed(2)}.`,severity:`error`,impactSummary:`Энергия не распределена — встали насос, цех и отопление домов.`}));let u=t.switches.workshop?Math.max(0,t.energy.workshop):0,d=he(ge(_e(e.state,u,r)));e.productionPlan||(i=B(i,{station:`simplex`,stepLabel:`План выпуска цеха`,playerInput:`не задано (0 / 0)`,expectedLogic:`Оптимум симплекса: кабель c*=${(d?.originalVariables[0]??0).toFixed(3)}, детали p*=${(d?.originalVariables[1]??0).toFixed(3)}.`,severity:u>.2?`suboptimal`:`ok`,impactSummary:u>.2?`Цех простоял с энергией без выпуска материалов.`:`Выпуск не запланирован.`}));let f=Ue(e.state,r,{dieselLoad:t.dieselLoad,batteryDelta:t.batteryDelta,switches:t.switches,energy:t.energy,production:t.production}).policy[0]?.action??null;return!e.dpChoiceConfirmed&&f!==null&&(i=B(i,{station:`dp`,stepLabel:`План развития (Штаб 04)`,playerInput:`не выбран (ожидание)`,expectedLogic:`При текущих ресурсах уравнение Беллмана предписывало проект «${Xe[f]}».`,severity:`suboptimal`,impactSummary:`Проект развития не заказан, что ухудшило состояние посёлка к следующей смене.`})),i}function Tt(e,t,n){let r=_(e,n),i=O(r.minimum,r.maximum,n.diesel),a=i.best?.x??r.minimum,o=i.best?.value??se(a),s=e.assets.dieselDamaged?0:n.diesel.baseEnergy+n.diesel.energyPerLoad*a,c=g(e,n),l=n.diesel.baseFuelCost+n.diesel.fuelPerLoad*Math.max(0,t.dieselLoad),u=!e.assets.dieselDamaged&&Number.isFinite(t.dieselLoad)&&t.dieselLoad>=0&&t.dieselLoad<=n.diesel.maxLoad+I.tolerances.dieselMaxOverspeedGrace&&l<=e.fuel+I.tolerances.fuelOverburnGrace?n.diesel.baseEnergy+n.diesel.energyPerLoad*Math.min(t.dieselLoad,n.diesel.maxLoad):s,d=h(e,n),f=Math.max(d.minDelta,Math.min(d.maxDelta,t.batteryDelta)),p=Math.max(0,u+c-f),m=v(t.switches,n,e),b=A(p,n.lagrange.weights,[m.residential,m.pump,m.workshop]),x=t.switches.workshop&&t.energy.workshop>0&&t.energy.workshop<=m.workshop+.1?t.energy.workshop:b.allocation.workshop,S=he(ge(_e(e,Math.max(0,x),n))),C={cable:S?.originalVariables[0]??0,parts:S?.originalVariables[1]??0},ee=S?.objectiveValue??0,w={cable:Math.max(0,Math.min(y(e,n),t.production.cable)),parts:Math.max(0,t.production.parts)},te=Ue(e,n,{dieselLoad:Math.max(0,Math.min(n.diesel.maxLoad,t.dieselLoad)),batteryDelta:f,switches:t.switches,energy:{residential:Math.max(0,Math.min(m.residential,t.energy.residential)),pump:Math.max(0,Math.min(m.pump,t.energy.pump)),workshop:Math.max(0,Math.min(m.workshop,t.energy.workshop))},production:w}),ne=n.endurance&&te.feasible?te:Ue(e,n),re=te.initialNode.candidates.find(e=>e.action===t.recoveryAction),T=ne.initialNode.candidates.find(e=>e.action===t.recoveryAction),ie=re?.value??(t.recoveryAction===ne.policy[0]?.action?T?.value??ne.initialNode.value:T?.value??null);return{dieselOptimalX:a,dieselOptimalCost:o,dieselOptimalEnergy:s,lagrangeOptimalUtility:b.utility,lagrangeOptimalAllocation:b.allocation,simplexOptimalValue:ee,simplexOptimalPlan:C,dpOptimalValue:ne.initialNode.value,dpOptimalAction:ne.policy[0]?.action??null,dpChosenValue:ie}}function Et(e){let t=R(e),n=Ct(e),r=Tt(e.state,n,t),i=Le(e.state,n,t,r,I);return{decisions:n,result:i,auditTrail:wt(e,n,i)}}function Dt(e,t,n){let r=[`Топливо: ${e.fuel.toFixed(2)} → ${t.fuel.toFixed(2)}`,`Вода: ${e.water.toFixed(2)} → ${t.water.toFixed(2)} (насос +${n.waterAdded.toFixed(2)}, расход −${n.waterConsumed.toFixed(2)})`,`Батарея: ${e.batteryCharge.toFixed(2)} → ${t.batteryCharge.toFixed(2)} / ${t.batteryCapacity.toFixed(2)}`,`Склад: М ${t.metal.toFixed(2)}, К ${t.components.toFixed(2)}, Каб ${t.cable.toFixed(2)}, Дет ${t.parts.toFixed(2)}`,`Комфорт: ${e.comfort} → ${t.comfort} / 5`];for(let e of n.accidents)r.push(`АВАРИЯ: ${e}`);for(let e of n.casualtiesInShift)r.push(`ПОТЕРЯ: ${e.name} — ${e.cause}`);e.assets.branchDamaged&&!t.assets.branchDamaged&&r.push(`Ответвление Б1–Б2 отремонтировано.`);let i=n.resourceLedger;return i&&(i.fuel.added||i.metal.added||i.components.added)&&r.push(`Поставка к смене ${n.shiftNumber+1} · топливо +${i.fuel.added.toFixed(2)}, металл +${i.metal.added.toFixed(2)}, компоненты +${i.components.added.toFixed(2)}.`),r}function Ot(e,t){let{result:n,auditTrail:r}=t,i=Re(e.state,n),a=Dt(e.state,i,n),o=R(e),s=[...o.endurance?e.history.slice(-5):e.history,{shiftNumber:n.shiftNumber,result:n,diffs:a,auditTrail:r}],c={...e.reportTotals,stationSums:{...e.reportTotals.stationSums}};if(n.evaluation){c.evaluatedShifts+=1,c.efficiencySum+=n.evaluation.overallEfficiency;for(let e of n.evaluation.stations)c.stationSums[e.station]+=e.efficiency}let l=C(i,o);return l.kind===`ongoing`?nt({state:i,history:s,shiftDiffs:a,learning:e.learning,previousWaveId:e.waveState.sessionWave.id,profileId:e.profileId,seed:o.endurance?.seed,reportTotals:c}):{...e,state:i,switches:{...i.assets.switches},auditTrail:r,history:s,reportTotals:c,shiftDiffs:a,lastFeedback:H(l.kind===`won`?`Смена завершена: победа`:`Смена завершена: авария`,`Подробный разбор причин и алгоритмов представлен в отчёте.`)}}var kt=`slime-game.endurance.v1`;function At(e){try{let t=e.getItem(kt);if(!t)return null;let n=JSON.parse(t),r=n?.state,i=n?.reportTotals;if(!r||!Number.isSafeInteger(r.completedShifts)||r.completedShifts<0||!Number.isInteger(n.seed)||!r.assets?.switches||!Array.isArray(r.casualties)||!Array.isArray(n.history)||!i?.stationSums||!Number.isFinite(i.efficiencySum)||!Number.isSafeInteger(i.evaluatedShifts)||i.evaluatedShifts<0||![i.stationSums.diesel,i.stationSums.lagrange,i.stationSums.simplex,i.stationSums.dp].every(Number.isFinite)||!n.history.every(e=>Array.isArray(e?.diffs)&&Array.isArray(e.auditTrail)&&Array.isArray(e.result?.causalNotes)&&Array.isArray(e.result.timeline)&&Array.isArray(e.result.accidents))||![r.fuel,r.water,r.metal,r.components,r.cable,r.parts,r.comfort,r.batteryCharge,r.batteryCapacity,r.resilienceScore].every(Number.isFinite))return null;let a=nt({seed:n.seed,state:r,history:n.history.slice(-6),reportTotals:i,shiftDiffs:n.history.at(-1)?.diffs});return C(r,R(a)).kind===`ongoing`?a:null}catch{return null}}function jt(e,t){try{let n=t&&R(t);if(!t||!n?.endurance||C(t.state,n).kind!==`ongoing`){e.removeItem(kt);return}let r={seed:n.endurance.seed,state:t.state,history:t.history,reportTotals:t.reportTotals};e.setItem(kt,JSON.stringify(r))}catch{}}var Mt=Object.assign({}),Nt=(()=>{for(let[e,t]of Object.entries(Mt))if(e.toLowerCase().includes(`calm`)&&typeof Audio<`u`){let e=new Audio(t);return e.loop=!0,e.volume=.4,e}return null})(),Pt=null,Ft=!1,It=!1,Lt=`calm`,Rt=0;function zt(){Nt&&(It&&!Ft&&Lt===`calm`?(Nt.volume=.4,Nt.paused&&(Nt.currentTime=0,Nt.play().catch(()=>{}))):Nt.paused||Nt.pause())}function Bt(){if(typeof window>`u`)return null;if(!Pt){let e=window.AudioContext||window.webkitAudioContext;if(!e)return null;Pt=new e}return Pt.state===`suspended`&&Pt.resume().catch(()=>{}),Pt}function Vt(){return Ft}function Ht(){return Ft=!Ft,zt(),Ft}function Ut(e){Lt!==e&&(Lt=e,Rt=0,zt())}function Wt(){if(It||typeof window>`u`||!Bt())return;It=!0,zt();let e=[196,null,null,233.08,null,null,293.66,null,261.63,null,null,233.08,null,null,196,null,174.61,null,null,220,null,null,261.63,null,233.08,null,null,196,null,null,174.61,null];window.setInterval(()=>{if(Ft||!Pt||Pt.state!==`running`||Lt===`none`||Nt)return;let t=Pt.currentTime,n=e[Rt%e.length];if(Rt+=1,!n)return;let r=Pt.createOscillator(),i=Pt.createBiquadFilter(),a=Pt.createGain();r.type=`sine`,r.frequency.setValueAtTime(n,t),i.type=`lowpass`,i.frequency.setValueAtTime(620,t),a.gain.setValueAtTime(.001,t),a.gain.linearRampToValueAtTime(.032,t+.08),a.gain.exponentialRampToValueAtTime(.001,t+.65),r.connect(i).connect(a).connect(Pt.destination),r.start(t),r.stop(t+.7)},280)}function U(e){if(Ft)return;let t=Bt();if(!t)return;let n=t.currentTime,r=t.createOscillator(),i=t.createGain();r.type=`triangle`,r.frequency.setValueAtTime(e?240:190,n),r.frequency.exponentialRampToValueAtTime(e?520:110,n+.07),i.gain.setValueAtTime(.14,n),i.gain.exponentialRampToValueAtTime(.001,n+.08),r.connect(i).connect(t.destination),r.start(n),r.stop(n+.085)}function Gt(){if(Ft)return;let e=Bt();if(!e)return;let t=e.currentTime,n=Math.floor(e.sampleRate*.1),r=e.createBuffer(1,n,e.sampleRate),i=r.getChannelData(0);for(let e=0;e<n;e+=1)i[e]=(Math.random()*2-1)*Math.exp(-e/(n*.35));let a=e.createBufferSource();a.buffer=r;let o=e.createBiquadFilter();o.type=`bandpass`,o.frequency.setValueAtTime(1800,t),o.Q.value=1.6;let s=e.createGain();s.gain.setValueAtTime(.12,t),s.gain.exponentialRampToValueAtTime(.001,t+.1),a.connect(o).connect(s).connect(e.destination),a.start(t)}function Kt(){if(Ft)return;let e=Bt();if(!e)return;let t=e.currentTime;[392,493.88,587.33,783.99].forEach((n,r)=>{let i=e.createOscillator(),a=e.createGain();i.type=`triangle`,i.frequency.setValueAtTime(n,t+r*.07),a.gain.setValueAtTime(.1,t+r*.07),a.gain.exponentialRampToValueAtTime(.001,t+r*.07+.26),i.connect(a).connect(e.destination),i.start(t+r*.07),i.stop(t+r*.07+.28)})}function qt(){if(Ft)return;let e=Bt();if(!e)return;let t=e.currentTime,n=.45,r=Math.floor(e.sampleRate*n),i=e.createBuffer(1,r,e.sampleRate),a=i.getChannelData(0);for(let e=0;e<r;e+=1)a[e]=(Math.random()*2-1)*Math.exp(-e/(r*.28));let o=e.createBufferSource();o.buffer=i;let s=e.createBiquadFilter();s.type=`lowpass`,s.frequency.setValueAtTime(340,t),s.frequency.exponentialRampToValueAtTime(70,t+n);let c=e.createGain();c.gain.setValueAtTime(.28,t),c.gain.exponentialRampToValueAtTime(.001,t+n),o.connect(s).connect(c).connect(e.destination),o.start(t)}var Jt=1800,Yt=1200,W=1280,Xt=Math.min(W/Jt,740/Yt),Zt=Xt,Qt=1.4,$t=[{id:`diesel`,title:`Дизельная станция`,subtitle:`Метод ломаных · 01`,x:265,y:255,w:176,h:118,station:`diesel`},{id:`solar`,title:`Солнечное поле`,subtitle:`Панели и погода`,x:250,y:575,w:184,h:112,station:`diesel`},{id:`battery`,title:`Аккумуляторная`,subtitle:`Накопитель заряда`,x:285,y:890,w:164,h:108,station:`diesel`},{id:`canteen`,title:`Столовая посёлка`,subtitle:`Бытовой корпус`,x:665,y:250,w:166,h:108,station:null},{id:`substation`,title:`Подстанция`,subtitle:`Множители Лагранжа · 02`,x:645,y:575,w:174,h:126,station:`lagrange`},{id:`residential`,title:`Жилой квартал`,subtitle:`Дома посёлка`,x:985,y:255,w:188,h:122,station:`lagrange`},{id:`pump`,title:`Водонасосная`,subtitle:`Речной водозабор`,x:1375,y:590,w:168,h:118,station:`lagrange`},{id:`workshop`,title:`Производственный цех`,subtitle:`Симплекс-метод · 03`,x:925,y:915,w:184,h:118,station:`simplex`},{id:`blocks`,title:`Жилые блоки Б1–Б2`,subtitle:`Удалённое ответвление`,x:1365,y:255,w:184,h:122,station:`dp`},{id:`depot`,title:`Штаб развития`,subtitle:`Уравнение Беллмана · 04`,x:1295,y:915,w:174,h:116,station:`dp`}],en=[{id:`residential`,label:`Рубильник: Жилой квартал`,x:815,y:410},{id:`pump`,label:`Рубильник: Водонасосная`,x:1020,y:585},{id:`workshop`,label:`Рубильник: Цех`,x:785,y:760},{id:`branch`,label:`Опора: Ответвление Б1–Б2`,x:1175,y:255}],tn=[{id:`repair`,title:`Площадка опоры Б1–Б2`,shortLabel:`Опора Б1–Б2`,x:1275,y:458,w:132,h:66,cablePoints:[{x:1275,y:425},{x:1275,y:315},{x:1175,y:315},{x:1175,y:255}],npcVisitPoint:{x:1175,y:375}},{id:`inverter`,title:`Солнечная площадка`,shortLabel:`Инвертор +0,5`,x:255,y:458,w:132,h:66,cablePoints:[{x:255,y:491},{x:255,y:519}],npcVisitPoint:{x:255,y:375}},{id:`battery`,title:`Площадка энергоузла`,shortLabel:`Батарея +1,0`,x:285,y:778,w:132,h:66,cablePoints:[{x:285,y:811},{x:285,y:836}],npcVisitPoint:{x:485,y:780}},{id:`greenhouse`,title:`Площадка теплицы`,shortLabel:`Теплица +цех/+вода`,x:645,y:930,w:138,h:68,cablePoints:[{x:645,y:896},{x:645,y:760},{x:645,y:638}],npcVisitPoint:{x:645,y:850}},{id:`purifier`,title:`Площадка водоочистки`,shortLabel:`Водоочиститель`,x:1435,y:755,w:138,h:68,cablePoints:[{x:1435,y:721},{x:1435,y:649}],npcVisitPoint:{x:1345,y:755}}],nn=[{id:`c-diesel`,kind:`diesel`,points:[{x:353,y:255},{x:475,y:255},{x:475,y:545},{x:558,y:545}]},{id:`c-solar`,kind:`solar`,points:[{x:342,y:575},{x:558,y:575}]},{id:`c-battery`,kind:`battery`,points:[{x:367,y:890},{x:475,y:890},{x:475,y:605},{x:558,y:605}]},{id:`c-res`,kind:`residential`,points:[{x:732,y:545},{x:815,y:545},{x:815,y:255},{x:891,y:255}]},{id:`c-pump`,kind:`pump`,points:[{x:732,y:585},{x:1291,y:585}]},{id:`c-work`,kind:`workshop`,points:[{x:732,y:615},{x:785,y:615},{x:785,y:915},{x:833,y:915}]},{id:`c-branch`,kind:`branch`,points:[{x:1079,y:255},{x:1273,y:255}]}],rn=[[{x:265,y:375},{x:665,y:375},{x:985,y:375},{x:1365,y:375}],[{x:250,y:695},{x:645,y:695},{x:1180,y:695},{x:1445,y:695}],[{x:285,y:1020},{x:925,y:1020},{x:1295,y:1020}],[{x:485,y:255},{x:485,y:1020}],[{x:825,y:375},{x:825,y:1020}],[{x:1165,y:375},{x:1165,y:1020}]],an=[{x:88,y:110,r:28,kind:`pine`},{x:145,y:155,r:22,kind:`pine`},{x:440,y:115,r:26,kind:`pine`},{x:830,y:105,r:24,kind:`birch`},{x:1180,y:100,r:28,kind:`pine`},{x:1460,y:110,r:24,kind:`pine`},{x:95,y:420,r:25,kind:`pine`},{x:95,y:740,r:27,kind:`pine`},{x:110,y:1060,r:30,kind:`pine`},{x:580,y:1095,r:24,kind:`birch`},{x:750,y:1110,r:26,kind:`pine`},{x:1105,y:1110,r:25,kind:`pine`},{x:1440,y:1085,r:26,kind:`birch`},{x:1030,y:485,r:22,kind:`birch`},{x:560,y:805,r:23,kind:`pine`}],on=[{x:540,y:390,rx:32,ry:14},{x:1080,y:368,rx:28,ry:12},{x:750,y:702,rx:34,ry:13},{x:1180,y:690,rx:26,ry:11}],sn=[{x:485,y:350},{x:825,y:350},{x:1165,y:350},{x:645,y:672},{x:985,y:672},{x:925,y:995}];function cn(){return[{id:`npc-anna`,name:`Анна`,jobTitle:`Повар столовой`,role:`cook`,activity:`working`,happiness:78,alive:!0,causeOfDeath:null,x:665,y:355,waypoints:[{x:665,y:355},{x:825,y:375},{x:985,y:375},{x:665,y:355}],restIndex:0,waypointIndex:1,waitTimer:.4,speed:64,facing:0,walkCycle:0,color:`#c96c53`,hatColor:`#f3e6cf`,hairColor:`#543829`,carryItem:`none`,bubbleText:null,bubbleTimer:0,rumor:`Когда в домах стабильный свет и хватает воды, настроение посёлка быстро растёт.`},{id:`npc-ivan`,name:`Иван`,jobTitle:`Смотритель насосной`,role:`waterCarrier`,activity:`working`,happiness:72,alive:!0,causeOfDeath:null,x:1260,y:695,waypoints:[{x:1375,y:695},{x:1165,y:695},{x:985,y:375},{x:665,y:375}],restIndex:3,waypointIndex:1,waitTimer:.8,speed:72,facing:0,walkCycle:0,color:`#4d85a1`,hatColor:`#d9ccb4`,hairColor:`#332a24`,carryItem:`bucket`,bubbleText:null,bubbleTimer:0,rumor:`Следи за расходом воды: каждая единица мощности на насосе даёт +0,6 воды за смену.`},{id:`npc-sergey`,name:`Сергей`,jobTitle:`Мастер цеха`,role:`worker`,activity:`hauling`,happiness:75,alive:!0,causeOfDeath:null,x:1060,y:1020,waypoints:[{x:925,y:1020},{x:1295,y:1020},{x:825,y:695},{x:665,y:375}],restIndex:3,waypointIndex:1,waitTimer:.6,speed:74,facing:0,walkCycle:0,color:`#6b7391`,hatColor:`#e2a743`,hairColor:`#2e2c2a`,carryItem:`crate`,bubbleText:null,bubbleTimer:0,rumor:`Цех перерабатывает металл и компоненты в кабель и детали для ремонта и развития.`},{id:`npc-olga`,name:`Ольга`,jobTitle:`Моторист дизеля`,role:`worker`,activity:`working`,happiness:80,alive:!0,causeOfDeath:null,x:420,y:375,waypoints:[{x:265,y:375},{x:485,y:375},{x:485,y:695},{x:665,y:375}],restIndex:3,waypointIndex:1,waitTimer:1,speed:70,facing:0,walkCycle:0,color:`#668c57`,hatColor:`#e2a743`,hairColor:`#75472f`,carryItem:`wrench`,bubbleText:null,bubbleTimer:0,rumor:`Метод ломаных помогает найти экономичные обороты дизеля без лишних потерь.`},{id:`npc-max`,name:`Максим`,jobTitle:`Житель блока Б1`,role:`resident`,activity:`resting`,happiness:55,alive:!0,causeOfDeath:null,x:1320,y:375,waypoints:[{x:1365,y:375},{x:1165,y:375},{x:985,y:375},{x:665,y:375}],restIndex:3,waypointIndex:1,waitTimer:.3,speed:62,facing:0,walkCycle:0,color:`#9a6c5a`,hatColor:`#dfd3bf`,hairColor:`#3a2e28`,carryItem:`none`,bubbleText:null,bubbleTimer:0,rumor:`Наше ответвление Б1–Б2 оборвано штормом. Нужен проект ремонта из штаба развития!`},{id:`npc-dima`,name:`Дима`,jobTitle:`Монтёр подстанции`,role:`worker`,activity:`working`,happiness:79,alive:!0,causeOfDeath:null,x:645,y:695,waypoints:[{x:645,y:695},{x:825,y:695},{x:825,y:375},{x:665,y:375}],restIndex:3,waypointIndex:1,waitTimer:.5,speed:68,facing:0,walkCycle:0,color:`#688276`,hatColor:`#e5c171`,hairColor:`#242220`,carryItem:`wrench`,bubbleText:null,bubbleTimer:0,rumor:`На подстанции мощность распределяется по условиям ККТ между домами, насосом и цехом.`}]}function ln(e){let t=Math.max(Zt,Math.min(Qt,e.zoom)),n=W/t,r=740/t;return{x:n>=1800?-(n-Jt)/2:Math.max(0,Math.min(Jt-n,e.x)),y:r>=1200?-(r-Yt)/2:Math.max(0,Math.min(Yt-r,e.y)),zoom:t,overview:Math.abs(t-Xt)<=.015}}function un(){return{time:0,shiftClock:0,camera:ln({x:830-W/2,y:220,zoom:1,overview:!1}),npcs:cn(),particles:[],callouts:[],faultZones:{},screenShake:0,blackout:!1,selectedNpcId:null,hoveredZoneId:null,hoveredPoleId:null,hoveredSlotId:null,lightningAlpha:0,nextLightningIn:11}}function dn(e,t,n){e.camera.overview||(e.camera=ln({...e.camera,x:t-W/(2*e.camera.zoom),y:n-740/(2*e.camera.zoom)}))}function fn(e,t){if(t)e.camera=ln({x:0,y:0,zoom:Xt,overview:!0});else{let t=e.camera.x+W/(2*e.camera.zoom),n=e.camera.y+740/(2*e.camera.zoom);e.camera=ln({x:t-W/2,y:n-370,zoom:1,overview:!1})}}function pn(e,t,n){e.camera=ln({...e.camera,x:e.camera.x+t/e.camera.zoom,y:e.camera.y+n/e.camera.zoom})}function mn(e,t,n,r){let i=hn(e,t,n),a=Math.max(Zt,Math.min(Qt,e.camera.zoom*r));e.camera=ln({x:i.x-t/a,y:i.y-n/a,zoom:a,overview:!1})}function hn(e,t,n){return{x:e.camera.x+t/e.camera.zoom,y:e.camera.y+n/e.camera.zoom}}function gn(e){let t=e.npcs.filter(e=>e.alive);return t.length===0?0:Math.round(t.reduce((e,t)=>e+t.happiness,0)/t.length)}function _n(e,t,n,r){let i=r===`explosion`?36:22;for(let a=0;a<i;a+=1){let i=Math.random()*Math.PI*2,o=r===`explosion`?45+Math.random()*140:30+Math.random()*80,s=a%3==0;e.particles.push({x:t+(Math.random()-.5)*24,y:n+(Math.random()-.5)*16,vx:Math.cos(i)*o,vy:Math.sin(i)*o-(s?32:12),life:0,maxLife:s?1.5:.75,size:s?9+Math.random()*8:4+Math.random()*5,color:s?`rgba(42, 38, 34, 0.72)`:r===`short`?Math.random()<.5?`#ffe985`:`#80d8ff`:Math.random()<.5?`#ff7a33`:`#ffcc4d`,kind:s?`smoke`:r===`short`?`spark`:`fire`})}r===`explosion`&&(e.screenShake=Math.max(e.screenShake,12),e.lightningAlpha=Math.max(e.lightningAlpha,.35))}function vn(e,t,n,r,i=`#f6df9d`){e.callouts.push({x:t,y:n,text:r,color:i,life:0,maxLife:2})}function yn(e,t,n){let{particles:r}=e,{switches:i,batteryMode:a,craftProgress:o,state:s}=t;if(s.fuel>.01&&Math.random()<n*8&&r.push({x:215+(Math.random()-.5)*10,y:205,vx:12+Math.random()*8,vy:-26-Math.random()*14,life:0,maxLife:1.5,size:5+Math.random()*5,color:`rgba(186, 175, 160, 0.34)`,kind:`smoke`}),i.residential&&Math.random()<n*5&&r.push({x:940+(Math.random()<.5?0:90),y:205,vx:8,vy:-20,life:0,maxLife:1.5,size:4+Math.random()*4,color:`rgba(210, 200, 188, 0.3)`,kind:`smoke`}),Math.random()<n*5&&r.push({x:665+(Math.random()-.5)*18,y:222,vx:(Math.random()-.5)*8,vy:-20-Math.random()*10,life:0,maxLife:1.2,size:4+Math.random()*3,color:`rgba(245, 232, 210, 0.32)`,kind:`steam`}),s.assets.branchDamaged&&Math.random()<n*9){let e=Math.random()*Math.PI*2,t=28+Math.random()*42;r.push({x:1175+(Math.random()-.5)*12,y:255+(Math.random()-.5)*12,vx:Math.cos(e)*t,vy:Math.sin(e)*t,life:0,maxLife:.45,size:2.5,color:Math.random()<.5?`#f5c25b`:`#e36846`,kind:`spark`})}if(i.pump&&Math.random()<n*7&&r.push({x:1375+(Math.random()-.5)*34,y:560,vx:(Math.random()-.5)*18,vy:-22-Math.random()*12,life:0,maxLife:.7,size:2.5,color:`#6bb4cf`,kind:`water`}),Math.random()<n*9&&r.push({x:1595+Math.random()*170,y:Math.random()*Yt,vx:0,vy:28,life:0,maxLife:1.8,size:3,color:`rgba(182, 214, 224, 0.28)`,kind:`ripple`}),i.workshop&&o!==null&&Math.random()<n*16){let e=-Math.PI/2+(Math.random()-.5)*1.6;r.push({x:925+(Math.random()-.5)*28,y:890,vx:Math.cos(e)*58,vy:Math.sin(e)*58,life:0,maxLife:.45,size:2.6,color:`#ffd578`,kind:`spark`})}a!==`reserve`&&Math.random()<n*5&&r.push({x:285+(Math.random()-.5)*50,y:875,vx:0,vy:a===`charge`?18:-18,life:0,maxLife:.6,size:2.5,color:a===`charge`?`#8eb872`:`#e2a743`,kind:`spark`});let c=p(Math.min(s.completedShifts,1)).shiftNumber>=2?60:18;Math.random()<n*c&&r.push({x:Math.random()*Jt,y:-10,vx:-38,vy:310,life:0,maxLife:3.4,size:1.6,color:`rgba(210, 218, 224, 0.2)`,kind:`rain`});for(let[t,i]of Object.entries(e.faultZones)){if(!i)continue;let e=$t.find(e=>e.id===t);if(e&&Math.random()<n*16){let t=i===`fire`||i===`overheat`;r.push({x:e.x+(Math.random()-.5)*(e.w*.65),y:e.y-e.h*.2,vx:(Math.random()-.5)*28,vy:-34-Math.random()*35,life:0,maxLife:t?.85:1.2,size:t?4+Math.random()*5:6+Math.random()*6,color:i===`short`?`#ffe985`:Math.random()<.45?`#ff6d2b`:`rgba(38, 34, 30, 0.65)`,kind:i===`short`?`spark`:Math.random()<.45?`fire`:`smoke`})}}}function bn(e,t,n){if(!e.alive)return 0;let{allocation:r,state:i,switches:a}=t,o=66;!i.assets.branchDamaged&&a.branch&&(o+=16),a.residential&&r.residential>=3?o+=14:o-=18,i.water>=2&&(o+=4),i.water<1.3&&(o-=22),i.water<=.01&&(o-=35),e.role===`resident`&&i.assets.branchDamaged&&(o-=10),n.blackout&&(o-=30),Object.keys(n.faultZones).length>0&&(o-=15);let s=n.npcs.filter(e=>!e.alive).length;return o-=s*16,Math.max(5,Math.min(100,Math.round(o)))}function xn(e,t,n){if(!e.alive)return null;let r=n.npcs.find(e=>!e.alive);if(r&&Math.random()<.45)return`${r.name} не выжил(а)...`;if(n.blackout)return`Полный блэкаут!`;if(t.state.assets.dieselDamaged)return`Дизель взорвался!`;if(t.state.water<=.05)return`Вода кончилась!`;let{state:i,switches:a,craftProgress:o,placedUpgrade:s}=t;return e.activity===`resting`?!i.assets.branchDamaged&&a.branch?`Спокойная смена`:`Перерыв в посёлке`:e.role===`cook`?a.residential?`Обед горячий!`:`Грею на плитке`:e.role===`resident`?s===`repair`?`Опору Б1–Б2 уже ставят!`:i.assets.branchDamaged?`Ждём ремонт Б1–Б2`:!a.branch||!a.residential?`Ждём рубильник`:`Дома тепло!`:e.role===`waterCarrier`?a.pump?i.water<2?`Экономим воду`:`Насос качает!`:`Насос без тока`:e.role===`worker`?e.id===`npc-olga`&&(i.assets.inverterUpgraded||s===`inverter`)?`Новый инвертор даёт +0,5!`:e.id===`npc-olga`&&(i.assets.batteryExpanded||s===`battery`)?`Батарея расширена!`:e.id===`npc-dima`&&(!i.assets.branchDamaged||s===`repair`)?`Линия Б1–Б2 под контролем!`:e.id===`npc-sergey`?a.workshop?o===null?`Станки готовы`:`Выпускаем партию!`:`Цех отключён`:`Сеть под контролем`:null}function Sn(e,t){let{state:n,placedUpgrade:r}=t,i={repair:!n.assets.branchDamaged||r===`repair`,inverter:n.assets.inverterUpgraded||r===`inverter`,battery:n.assets.batteryExpanded||r===`battery`,greenhouse:n.assets.greenhouseBuilt||r===`greenhouse`,purifier:n.assets.purifierBuilt||r===`purifier`};for(let t of tn)if(i[t.id])for(let n of e.npcs)(t.id===`repair`&&(n.id===`npc-max`||n.id===`npc-dima`)||(t.id===`inverter`||t.id===`battery`)&&n.id===`npc-olga`||t.id===`greenhouse`&&(n.id===`npc-sergey`||n.id===`npc-anna`)||t.id===`purifier`&&n.id===`npc-ivan`)&&(n.waypoints.some(e=>e.x===t.npcVisitPoint.x&&e.y===t.npcVisitPoint.y)||(n.waypoints=[...n.waypoints,t.npcVisitPoint]))}function Cn(e,t,n,r,i,a,o){let s=Math.min(.05,Math.max(.001,n));if(!i&&a){let t=0,n=0;if((r.keys.has(`KeyW`)||r.keys.has(`ArrowUp`))&&--n,(r.keys.has(`KeyS`)||r.keys.has(`ArrowDown`))&&(n+=1),(r.keys.has(`KeyA`)||r.keys.has(`ArrowLeft`))&&--t,(r.keys.has(`KeyD`)||r.keys.has(`ArrowRight`))&&(t+=1),t!==0||n!==0){let r=Math.hypot(t,n);pn(e,t/r*520*s,n/r*520*s)}}for(let t=e.callouts.length-1;t>=0;--t){let n=e.callouts[t];n.life+=s,n.y-=18*s,n.life>=n.maxLife&&e.callouts.splice(t,1)}let c=!a||i||o===0?0:s*o;if(!(c<=0)){e.time+=c,e.shiftClock+=c,e.lightningAlpha>0&&(e.lightningAlpha=Math.max(0,e.lightningAlpha-c*1.8)),e.screenShake>0&&(e.screenShake=Math.max(0,e.screenShake-s*24)),e.nextLightningIn-=c,e.nextLightningIn<=0&&(e.nextLightningIn=14+Math.random()*12,e.lightningAlpha=.22,Gt()),Sn(e,t);for(let n of e.npcs){if(n.happiness=bn(n,t,e),!n.alive){n.bubbleText=null;continue}if(n.bubbleTimer>0?(n.bubbleTimer-=c,n.bubbleTimer<=0&&(n.bubbleText=null)):Math.random()<c*.22&&(n.bubbleText=xn(n,t,e),n.bubbleTimer=2.4),n.waitTimer>0){n.waitTimer-=c,n.activity=n.waypointIndex===n.restIndex?`resting`:n.role===`resident`&&t.state.assets.branchDamaged?`chilling`:n.carryItem===`crate`?`hauling`:`working`;continue}let r=n.waypoints[n.waypointIndex],i=r.x-n.x,a=r.y-n.y,o=Math.hypot(i,a);if(o<6)n.waitTimer=n.waypointIndex===n.restIndex?2:.8+Math.random()*1.1,n.waypointIndex=(n.waypointIndex+1)%n.waypoints.length,n.walkCycle=0;else{let e=n.happiness>70?1.05:n.happiness<45?.82:.95;n.x+=i/o*n.speed*e*c,n.y+=a/o*n.speed*e*c,n.facing=Math.atan2(a,i),n.walkCycle+=c*8.5,n.activity=n.carryItem===`crate`?`hauling`:`working`}}yn(e,t,c);for(let t=e.particles.length-1;t>=0;--t){let n=e.particles[t];n.life+=c,n.life>=n.maxLife?e.particles.splice(t,1):(n.x+=n.vx*c,n.y+=n.vy*c)}}}function wn(e,t=2){return e.toFixed(t).replace(`.`,`,`)}function G(e){return e.replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]??e)}var Tn={diesel:`01 · Ломаные (Дизель и ΔB)`,lagrange:`02 · Лагранж / ККТ (Сеть)`,simplex:`03 · Симплекс-метод (Цех)`,dp:`04 · Беллман (Штаб развития)`};function En(e,t){return[`diesel`,`lagrange`,`simplex`,`dp`].map(n=>{let r=e.filter(e=>e.station===n),i=t?.stations.find(e=>e.station===n),a=i?Math.round(i.efficiency*100):null,o=i?Math.round(i.threshold*100):null,s=r.filter(e=>e.severity===`error`).length,c=r.filter(e=>e.severity===`suboptimal`).length,l=i?`<span class="${i.passed?`text-ok`:`text-danger`}">Эффективность: ${a}% (порог ${o}%)</span>`:r.length===0?`<span class="text-warn">Не настраивалось</span>`:s>0?`<span class="text-danger">Ошибок: ${s}${c>0?`, откл.: ${c}`:``}</span>`:c>0?`<span class="text-warn">Отклонения (${c})</span>`:`<span class="text-ok">Совпадает с алгоритмом</span>`,u=i?`<div class="audit-item ${i.passed?`is-ok`:`is-error`}">
            <div class="audit-head">
              <strong>Сравнение итога с эталонным алгоритмом</strong>
              <span>${i.passed?`✓ Выше порога`:`✕ Ниже порога`}</span>
            </div>
            <div class="audit-row"><b>Ваш итог:</b> ${G(i.playerMetric)}</div>
            <div class="audit-row"><b>Эталон алгоритма:</b> ${G(i.optimalMetric)}</div>
            <div class="audit-row"><b>Отклонение / дефицит:</b> ${G(i.deficitSummary)}</div>
          </div>`:``;return`
        <div class="subcard postmortem-station">
          <div class="subcard-head">
            <strong>${Tn[n]}</strong>
            ${l}
          </div>
          ${u}
          ${r.length===0?`<p class="muted-small">Игрок не задал параметры на этой станции — применены нулевые значения по умолчанию.</p>`:`<div class="audit-list">
                  ${r.map(e=>`<div class="audit-item is-${e.severity}">
                        <div class="audit-head">
                          <strong>${G(e.stepLabel)}</strong>
                          <span>${e.severity===`ok`?`✓ В норме`:e.severity===`suboptimal`?`⚠ Отклонение`:`✕ Ошибка`}</span>
                        </div>
                        <div class="audit-row"><b>Ваш ввод:</b> ${G(e.playerInput)}</div>
                        <div class="audit-row"><b>Алгоритм:</b> ${G(e.expectedLogic)}</div>
                        <div class="audit-row"><b>Эффект в мире:</b> ${G(e.impactSummary)}</div>
                      </div>`).join(``)}
                </div>`}
        </div>
      `}).join(``)}function Dn(e,t){let{state:n,history:r}=e,i=R(e),a=C(n,i),o=r[r.length-1],s={"water-depleted":`Запас воды полностью исчерпан — посёлок остался без водоснабжения.`,"water-below-target":`К финишу смены запас воды оказался ниже целевого порога 1,5.`,"comfort-too-low":`Комфорт в жилых домах рухнул ниже критического уровня.`,"comfort-below-target":`Комфорт жителей на финише оказался ниже целевого порога 3/5.`,"fuel-depleted":`Топливо дизель-генератора выгорело полностью.`,"diesel-infeasible":`Остатка топлива не хватает на минимальный пуск дизеля в следующей смене.`,"branch-still-damaged":`Ответвление к жилым блокам Б1–Б2 осталось оборванным.`,"branch-disconnected":`Ответвление Б1–Б2 не было подключено рубильником к концу Смены ${i.totalShifts}.`,"resident-fatalities":`Во время аварии в энергосети или дефицита жизнеобеспечения погибли жители посёлка.`,"diesel-destroyed":`Дизель-генератор разрушен — автономное энергоснабжение посёлка невозможно.`,"grid-catastrophe":`Каскадная авария вывела энергосеть из строя.`,"mission-succeeded":`Ответвление восстановлено и запитано, вода, тепло и жители спасены!`},l=gn(t),u=t.npcs.filter(e=>e.alive).length,d=[];n.assets.dieselDamaged&&d.push(`Дизель-генератор`),n.assets.substationDamaged&&d.push(`Подстанция (силовая шина)`),n.assets.residentialDamaged&&d.push(`Трансформатор жилого сектора`),n.assets.batteryDamaged&&d.push(`Аккумуляторная батарея`),n.assets.pumpDamaged&&d.push(`Насосная станция`),n.assets.workshopDamaged&&d.push(`Производственный цех`),n.assets.branchDamaged&&d.push(`Линия Б1–Б2`);let f=o?.result.accidents??[],p=o?.result.timeline??[],m=o?.result.evaluation,h=m?Math.round(m.overallEfficiency*100):null,g=m?Math.round(m.survivalThreshold*100):null,{evaluatedShifts:_,efficiencySum:v,stationSums:y}=e.reportTotals,b=_?Math.round(100*v/_):null,x=Math.max(0,n.completedShifts-Number(a.kind===`lost`&&a.reason!==`diesel-infeasible`)),S=c(Math.max(0,n.completedShifts-1)),ee=a.kind===`lost`?`F (Авария)`:b===null?`—`:b>=95?`S (Эталон)`:b>=88?`A (Отлично)`:b>=78?`B (Устойчиво)`:`C (На грани)`;return`
    <div class="modal-backdrop">
      <section class="modal-dialog panel" role="dialog" aria-modal="true" aria-label="Post-mortem разбор смены">
        <header class="modal-header">
          <div>
            <p class="eyebrow">СМЕНА ${n.completedShifts} · ${i.endurance?S:i.name}</p>
            <h2>${a.kind===`won`?`Победа: свет вернулся во все дома!`:a.kind===`lost`?`Прохождение завершено · пережито смен: ${x}`:i.endurance&&n.completedShifts===10?`10 смен пережито. Посёлок продолжает работу`:`Итоги смены`}</h2>
          </div>
          ${a.kind===`ongoing`?`<button type="button" class="icon-close" data-screen="shift" aria-label="Продолжить">✕</button>`:``}
        </header>
        <div class="modal-body report-panel">
          <p class="intro-copy">${G(a.reason?s[a.reason]??``:`Симуляция цикла завершена. Ниже показана реальная цепочка событий и расхождения с алгоритмами.`)}</p>

          <div class="report-summary">
            <div><span>Жители</span><strong class="${u<t.npcs.length?`text-danger`:`text-ok`}">${u} / ${t.npcs.length} живы (${l}%)</strong></div>
            <div><span>Эффективность цикла</span><strong class="${m?m.survivedThreshold?`text-ok`:`text-danger`:``}">${m?`${h}% (порог ≥ ${g}%)`:`—`}</strong></div>
            <div><span>Ответвление Б1–Б2</span><strong>${n.assets.branchDamaged?`Обрыв`:n.assets.switches.branch?`Запитано`:`Выкл`}</strong></div>
            <div><span>Вода / Комфорт</span><strong class="${n.water<1.5||n.comfort<3?`text-danger`:``}">${wn(n.water)} / ${n.comfort} из 5</strong></div>
          </div>

          ${a.kind!==`ongoing`&&b!==null?`<div class="rating-banner ${a.kind===`won`?`is-won`:`is-lost`}">
                  <div>
                    <strong>${i.endurance?`Средняя эффективность за прохождение · ${b}%`:`Рейтинг миссии · ${G(ee)}`}</strong>
                    <span>${Object.keys(Tn).map(e=>`${Tn[e]} ${Math.round(100*y[e]/_)}%`).join(` · `)}</span>
                  </div>
                </div>`:``}

          ${o?.diffs.length?`<ul class="feedback-details">${o.diffs.filter(e=>!e.startsWith(`АВАРИЯ:`)&&!e.startsWith(`ПОТЕРЯ:`)).map(e=>`<li>${G(e)}</li>`).join(``)}</ul>`:``}

          ${n.casualties.length>0?`<div class="feedback-box fb-error">
                  <div class="feedback-head"><strong>Потери среди жителей (${n.casualties.length})</strong></div>
                  <ul class="feedback-details">
                    ${n.casualties.map(e=>`<li><b>${G(e.name)}</b> (Смена ${e.shiftNumber}): ${G(e.cause)}</li>`).join(``)}
                  </ul>
                </div>`:``}

          ${f.length>0||d.length>0?`<div class="feedback-box fb-warn">
                  <div class="feedback-head"><strong>Аварии и повреждённые узлы (${d.length>0?G(d.join(`, `)):`сбои сети`})</strong></div>
                  ${f.length>0?`<ul class="feedback-details">${f.map(e=>`<li>${G(e)}</li>`).join(``)}</ul>`:``}
                </div>`:``}

          ${p.length>0?`<div class="subcard">
                  <div class="subcard-head">
                    <strong>Цепочка событий в мире · Смена ${o?.shiftNumber??n.completedShifts}</strong>
                    <span>Хронология последствий</span>
                  </div>
                  <div class="timeline-list">
                    ${p.map(e=>`<div class="timeline-item is-${e.severity}">
                          <strong>${G(e.title)}</strong>
                          <span>${G(e.detail)}</span>
                        </div>`).join(``)}
                  </div>
                </div>`:``}

          <details class="subcard" ${a.kind===`lost`?`open`:``}>
            <summary>
              <strong>Оценка эффективности и расхождения с алгоритмами · Смена ${o?.shiftNumber??n.completedShifts}</strong>
            </summary>
            ${o?En(o.auditTrail,m):`<p class='muted-small'>Нет данных аудита.</p>`}
          </details>

          ${r.length>1?`<details class="subcard">
                  <summary><strong>Последние смены</strong></summary>
                  ${r.slice(0,-1).reverse().map(e=>`
                    <div class="history-block">
                      <strong>Смена ${e.shiftNumber} (комфорт ${e.result.comfortBefore} → ${e.result.comfortAfter}, аварий: ${e.result.accidents.length})</strong>
                      <div class="causal-grid">
                        <div><span class="causal-tag">01 Дизель и батарея</span><span>${G(e.result.causalNotes[0]??``)}</span></div>
                        <div><span class="causal-tag">02 Сеть</span><span>${G(e.result.causalNotes[1]??``)} ${G(e.result.causalNotes[2]??``)}</span></div>
                        <div><span class="causal-tag">03 Цех</span><span>${G(e.result.causalNotes[3]??``)}</span></div>
                        <div><span class="causal-tag">04 Штаб</span><span>${G(e.result.causalNotes[4]??``)}</span></div>
                      </div>
                    </div>`).join(``)}
                </details>`:``}

          <div class="preview-actions">
            ${a.kind===`ongoing`?`<button type="button" class="primary-button" data-screen="shift">Перейти к Смене ${n.completedShifts+1} →</button>`:`<button type="button" class="primary-button" data-game-action="restart-mission">Начать новое прохождение</button>`}
            <button type="button" class="secondary-button" data-back-to-menu>В меню</button>
          </div>
        </div>
      </section>
    </div>
  `}var On={dieselX:.48,batteryDelta:0,branchSwitchOn:!1,resPower:3.1,pumpPower:2.3,workPower:1.7};function kn(e){return e.replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]??e)}function An(e,t=2){return e.toFixed(t).replace(`.`,`,`)}var jn=[{name:`Савенок Илья`,role:`Куратор игры`,avatarSrc:`./avatars/kurator.jpg`,avatarPos:`50% 24%`,initials:`СИ`,accent:`linear-gradient(135deg, #688e54, #2e4225)`},{name:`Алиса Микрюкова`,role:`Преподаватель практики · поток 1.4`,initials:`АМ`,accent:`linear-gradient(135deg, #d87a58, #7b3727)`}],Mn=[{name:`Руслан Ковалёв Бабекович`,role:`Разработчик · K3342, поток 1.4`,desc:`Архитектура симулятора, реализация солверов и ручного режима, физика аварий и система оценки порога выживания.`,avatarSrc:`./avatars/ruslan.jpg`,avatarPos:`50% 35%`,initials:`РК`,accent:`linear-gradient(135deg, #e2a743, #825418)`},{name:`Семён Чекалкин Александрович`,role:`Разработчик · K3342, поток 1.2`,desc:`Математическая постановка задач посёлка, интеграция динамического программирования Беллмана и дизайн 2D-карты.`,avatarSrc:`./avatars/semen.jpg`,avatarPos:`50% 20%`,initials:`СЧ`,accent:`linear-gradient(135deg, #5ea5c4, #284b5c)`}];function Nn(e){return`
    <article class="pres-person-card">
      ${e.avatarSrc?`<div class="pres-avatar"><img src="${e.avatarSrc}" alt="${kn(e.name)}" style="object-position:${e.avatarPos??`50% 25%`}" /></div>`:`<div class="pres-avatar is-initials" style="background:${e.accent}"><span>${kn(e.initials)}</span></div>`}
      <h3>${kn(e.name)}</h3>
      <span class="pres-person-role">${kn(e.role)}</span>
      ${e.desc?`<p>${kn(e.desc)}</p>`:``}
    </article>
  `}function Pn(){return`
    <svg viewBox="0 0 460 360" class="pres-hero-svg" aria-hidden="true">
      <defs>
        <linearGradient id="isoFloorDark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2c2a24" />
          <stop offset="100%" stop-color="#1d1c18" />
        </linearGradient>
        <linearGradient id="isoSunDark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f6cc70" />
          <stop offset="100%" stop-color="#d4892a" />
        </linearGradient>
      </defs>
      <!-- Isometric colony diamond base -->
      <polygon points="230,52 426,158 230,276 34,158" fill="url(#isoFloorDark)" stroke="#4f493c" stroke-width="2" class="anim-pop" />
      <polygon points="34,158 230,276 230,298 34,180" fill="#181714" class="anim-pop" />
      <polygon points="426,158 230,276 230,298 426,180" fill="#12110e" class="anim-pop" />

      <!-- Isometric Substation Center -->
      <polygon points="230,115 280,143 230,172 180,143" fill="#4f483a" class="anim-pop delay-1" />
      <polygon points="180,143 230,172 230,210 180,181" fill="#353128" class="anim-pop delay-1" />
      <polygon points="280,143 230,172 230,210 280,181" fill="#25221c" class="anim-pop delay-1" />
      <circle cx="230" cy="143" r="11" fill="url(#isoSunDark)" class="anim-pulse" />

      <!-- Diesel Station (Left) -->
      <polygon points="120,130 162,153 120,176 78,153" fill="#b87236" class="anim-pop delay-2" />
      <polygon points="78,153 120,176 120,204 78,181" fill="#824e24" class="anim-pop delay-2" />
      <polygon points="162,153 120,176 120,204 162,181" fill="#5e3819" class="anim-pop delay-2" />

      <!-- Pump & Water (Right) -->
      <polygon points="340,132 384,155 340,178 296,155" fill="#4f8da6" class="anim-pop delay-2" />
      <polygon points="296,155 340,178 340,206 296,183" fill="#356175" class="anim-pop delay-2" />
      <polygon points="384,155 340,178 340,206 384,183" fill="#264757" class="anim-pop delay-2" />

      <!-- Greenhouse & Houses (Bottom) -->
      <polygon points="230,192 276,218 230,244 184,218" fill="#6b9657" class="anim-pop delay-3" />
      <polygon points="184,218 230,244 230,264 184,238" fill="#4c6e3d" class="anim-pop delay-3" />
      <polygon points="276,218 230,244 230,264 276,238" fill="#39522d" class="anim-pop delay-3" />

      <!-- Animated power lines connecting nodes -->
      <path d="M120 153 L230 143 L340 155" fill="none" stroke="#e2a743" stroke-width="3.2" stroke-linecap="round" pathLength="100" class="anim-draw delay-2" />
      <path d="M230 143 L230 218" fill="none" stroke="#5ea5c4" stroke-width="3.2" stroke-linecap="round" pathLength="100" class="anim-draw delay-3" />

      <!-- Floating method tags -->
      <g class="anim-fade-up delay-1">
        <rect x="64" y="88" width="110" height="26" rx="13" fill="#1e1c18" stroke="#595040" />
        <text x="119" y="105" text-anchor="middle" font-size="11" font-weight="700" fill="#f4eee2">01 · Ломаные</text>
      </g>
      <g class="anim-fade-up delay-2">
        <rect x="175" y="42" width="110" height="26" rx="13" fill="#1e1c18" stroke="#595040" />
        <text x="230" y="59" text-anchor="middle" font-size="11" font-weight="700" fill="#f4eee2">02 · ККТ / Сеть</text>
      </g>
      <g class="anim-fade-up delay-3">
        <rect x="286" y="88" width="114" height="26" rx="13" fill="#1e1c18" stroke="#595040" />
        <text x="343" y="105" text-anchor="middle" font-size="11" font-weight="700" fill="#f4eee2">03 · Симплекс</text>
      </g>
      <g class="anim-fade-up delay-4">
        <rect x="170" y="308" width="120" height="26" rx="13" fill="#e2a743" />
        <text x="230" y="325" text-anchor="middle" font-size="11" font-weight="800" fill="#17140d">04 · Беллман ДП</text>
      </g>
    </svg>
  `}function Fn(){let e=e=>(e-.7)**2+.4*e+.03*Math.sin(6*Math.PI*e),t=Array.from({length:61},(e,t)=>t/60),n=e=>42+e*396,r=e=>185-(e-.15)/.85*145,i=t.map((t,i)=>`${i===0?`M`:`L`}${n(t).toFixed(1)} ${r(e(t)).toFixed(1)}`).join(` `),a=[0,.48,1],o=t.map((t,i)=>{let o=Math.max(...a.map(n=>e(n)-1.2*Math.abs(t-n)));return`${i===0?`M`:`L`}${n(t).toFixed(1)} ${Math.min(198,r(o)).toFixed(1)}`}).join(` `),s=n(.48),c=r(e(.48));return`
    <svg viewBox="0 0 460 220" class="pres-chart-svg">
      <line x1="42" y1="25" x2="42" y2="190" stroke="#4f483c" stroke-width="1.5" />
      <line x1="42" y1="190" x2="442" y2="190" stroke="#4f483c" stroke-width="1.5" />
      <line x1="42" y1="110" x2="442" y2="110" stroke="#2d2a23" stroke-dasharray="4 4" />
      <line x1="42" y1="60" x2="442" y2="60" stroke="#2d2a23" stroke-dasharray="4 4" />

      <text x="48" y="20" font-size="11" fill="#ada392">C(x) · потери и износ</text>
      <text x="438" y="180" text-anchor="end" font-size="10.5" fill="#ada392">Нагрузка x ∈ [0; 1]</text>
      <text x="${n(0)}" y="206" text-anchor="middle" font-size="10" fill="#ada392">0</text>
      <text x="${s.toFixed(1)}" y="206" text-anchor="middle" font-size="10" font-weight="700" fill="#e2a743">x*≈0,48</text>
      <text x="${n(1)}" y="206" text-anchor="middle" font-size="10" fill="#ada392">1,0</text>

      <path d="${o}" fill="none" stroke="#86ad6e" stroke-width="2.4" stroke-dasharray="6 4" pathLength="100" class="anim-draw delay-2" />
      <path d="${i}" fill="none" stroke="#e2a743" stroke-width="3.2" stroke-linecap="round" pathLength="100" class="anim-draw" />

      <line x1="${s.toFixed(1)}" y1="${c.toFixed(1)}" x2="${s.toFixed(1)}" y2="190" stroke="#e2a743" stroke-dasharray="4 3" class="anim-fade-up delay-3" />
      <circle cx="${s.toFixed(1)}" cy="${c.toFixed(1)}" r="6" fill="#e2a743" stroke="#171613" stroke-width="2" class="anim-pop delay-3" />
      <rect x="${(s+10).toFixed(1)}" y="${(c-14).toFixed(1)}" width="114" height="22" rx="6" fill="#e2a743" class="anim-fade-up delay-3" />
      <text x="${(s+67).toFixed(1)}" y="${(c+1).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="800" fill="#17140d" class="anim-fade-up delay-3">min C ≈ 0,216</text>
    </svg>
  `}function In(){let e=e=>Array.from({length:41},(t,n)=>{let r=n/40*5,i=44+r/5*390,a=186-e*Math.log1p(r)/14*145;return`${n===0?`M`:`L`}${i.toFixed(1)} ${a.toFixed(1)}`}).join(` `);return`
    <svg viewBox="0 0 460 220" class="pres-chart-svg">
      <line x1="44" y1="24" x2="44" y2="188" stroke="#4f483c" stroke-width="1.5" />
      <line x1="44" y1="188" x2="440" y2="188" stroke="#4f483c" stroke-width="1.5" />
      <text x="50" y="20" font-size="11" fill="#ada392">Uᵢ(e) = wᵢ · ln(1 + eᵢ)</text>
      <text x="436" y="205" text-anchor="end" font-size="11" fill="#ada392">Энергия линии e (кВт)</text>

      <path d="${e(8)}" fill="none" stroke="#86ad6e" stroke-width="3" pathLength="100" class="anim-draw" />
      <path d="${e(6)}" fill="none" stroke="#5ea5c4" stroke-width="2.8" pathLength="100" class="anim-draw delay-1" />
      <path d="${e(2)}" fill="none" stroke="#d85f45" stroke-width="2.5" stroke-dasharray="6 4" pathLength="100" class="anim-draw delay-2" />

      <g class="anim-fade-up delay-2">
        <rect x="292" y="26" width="144" height="62" rx="8" fill="#181713" stroke="#433e34" />
        <text x="304" y="45" font-size="10.5" font-weight="700" fill="#a8d48b">● Дома (w=8 в криз.)</text>
        <text x="304" y="61" font-size="10.5" font-weight="700" fill="#7ac0de">● Насосная (w=6..8)</text>
        <text x="304" y="77" font-size="10.5" font-weight="700" fill="#eb7d63">● Цех (жертвуется)</text>
      </g>
    </svg>
  `}function Ln(){let e=e=>46+e/1.5*350,t=e=>186-e/2.8*148,n=`${e(0)},${t(0)} ${e(1)},${t(0)} ${e(1)},${t(1.4)} ${e(0)},${t(2.4)}`;return`
    <svg viewBox="0 0 460 220" class="pres-chart-svg">
      <line x1="46" y1="24" x2="46" y2="188" stroke="#4f483c" stroke-width="1.5" />
      <line x1="46" y1="188" x2="430" y2="188" stroke="#4f483c" stroke-width="1.5" />
      <text x="54" y="20" font-size="11" fill="#ada392">Детали p</text>
      <text x="428" y="205" text-anchor="end" font-size="11" fill="#ada392">Кабель c</text>

      <polygon points="${n}" fill="rgba(134, 173, 110, 0.18)" class="anim-pop delay-2" />
      <line x1="${e(1)}" y1="28" x2="${e(1)}" y2="188" stroke="#e2a743" stroke-width="2" stroke-dasharray="5 4" pathLength="100" class="anim-draw" />
      <line x1="${e(0)}" y1="${t(2.4)}" x2="${e(1.4)}" y2="${t(1)}" stroke="#86ad6e" stroke-width="2.6" pathLength="100" class="anim-draw delay-1" />
      <polyline points="${n}" fill="none" stroke="#86ad6e" stroke-width="2.5" pathLength="100" class="anim-draw delay-2" />

      <circle cx="${e(1)}" cy="${t(1.4)}" r="6" fill="#e2a743" stroke="#171613" stroke-width="2" class="anim-pop delay-3" />
      <rect x="${e(1)+10}" y="${t(1.4)-16}" width="118" height="22" rx="6" fill="#e2a743" class="anim-fade-up delay-3" />
      <text x="${e(1)+69}" y="${t(1.4)-1}" text-anchor="middle" font-size="10" font-weight="800" fill="#17140d" class="anim-fade-up delay-3">max Z = 5c + 4p</text>
    </svg>
  `}function Rn(){let e=186-.78*145;return`
    <svg viewBox="0 0 460 220" class="pres-chart-svg">
      <line x1="46" y1="24" x2="46" y2="188" stroke="#4f483c" stroke-width="1.5" />
      <line x1="46" y1="188" x2="430" y2="188" stroke="#4f483c" stroke-width="1.5" />

      <rect x="47" y="${e.toFixed(1)}" width="382" height="${114.10000000000001.toFixed(1)}" fill="rgba(216, 95, 69, 0.10)" class="anim-pop" />
      <line x1="46" y1="${e.toFixed(1)}" x2="430" y2="${e.toFixed(1)}" stroke="#d85f45" stroke-width="2.4" stroke-dasharray="7 4" pathLength="100" class="anim-draw delay-1" />

      <g>
        <rect x="92" y="${116.95.toFixed(1)}" width="54" height="${71.05.toFixed(1)}" rx="6" fill="#d85f45" class="anim-grow-y delay-1" />
        <text x="119" y="205" text-anchor="middle" font-size="10.5" fill="#ada392">Авария (49%)</text>
      </g>
      <g>
        <rect x="204" y="${(188-.82*145).toFixed(1)}" width="54" height="${(.82*145).toFixed(1)}" rx="6" fill="#86ad6e" class="anim-grow-y delay-2" />
        <text x="231" y="205" text-anchor="middle" font-size="10.5" font-weight="700" fill="#cfe8be">Норма (82%)</text>
      </g>
      <g>
        <rect x="316" y="${(188-142.1).toFixed(1)}" width="54" height="${142.1.toFixed(1)}" rx="6" fill="#e2a743" class="anim-grow-y delay-3" />
        <text x="343" y="205" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fae0aa">Эталон (98%)</text>
      </g>
      <text x="54" y="${65.89999999999999.toFixed(1)}" text-anchor="start" font-size="10.5" font-weight="700" fill="#ff8e78">Порог выживания 78%</text>
    </svg>
  `}function zn(e){let t=we(0,0),n=f(t),r=Ve(n,t),i=O(0,t.diesel.maxLoad,t.diesel),a=i.best?.x??r.dieselLoad,o=i.best?.value??.216,s=t.diesel.baseEnergy+t.diesel.energyPerLoad*a,c=g(n,t),l=v({residential:!0,branch:e.branchSwitchOn,pump:!0,workshop:!0},t,n),u=A(Math.max(0,t.diesel.baseEnergy+t.diesel.energyPerLoad*Math.min(t.diesel.maxLoad,Math.max(0,e.dieselX))+c-e.batteryDelta),t.lagrange.weights,[l.residential,l.pump,l.workshop]),d=ve(n,e.workPower,t),p=Ue(n,t,r),m=Le(n,{dieselLoad:e.dieselX,batteryDelta:e.batteryDelta,switches:{residential:!0,branch:e.branchSwitchOn,pump:!0,workshop:!0},energy:{residential:e.resPower,pump:e.pumpPower,workshop:e.workPower},production:{cable:d.plan?.cable??0,parts:d.plan?.parts??0},recoveryAction:`repair`},t,{dieselOptimalX:a,dieselOptimalCost:o,dieselOptimalEnergy:s,lagrangeOptimalUtility:u.utility,lagrangeOptimalAllocation:u.allocation,simplexOptimalValue:d.objectiveValue??0,simplexOptimalPlan:d.plan??{cable:0,parts:0},dpOptimalValue:p.initialValue,dpOptimalAction:p.policy[0]?.action??null,dpChosenValue:p.initialValue}),h=Math.round((m.evaluation?.overallEfficiency??0)*100),_=m.accidents.length>0,y=m.casualtiesInShift.length>0;return`
    <div class="demo-status-card ${y||_?`is-danger`:m.evaluation?.survivedThreshold?`is-ok`:`is-warn`}">
      <div class="demo-status-head">
        <strong>${y?`☠ КАТАСТРОФА В ПОСЁЛКЕ`:_?`💥 АВАРИЯ В СЕТИ`:`✅ ПОСЁЛОК ПЕРЕЖИЛ СМЕНУ`}</strong>
        <span>Эффективность: <b>${h}%</b> (порог ≥ 78%)</span>
      </div>
      <div class="demo-metrics-row">
        <div><span>Бюджет E</span><b>${An(m.energyBudget)} кВт</b></div>
        <div><span>Запрошено</span><b>${An(m.energyAllocated)} кВт</b></div>
        <div><span>Вода W</span><b>${An(m.nextState?.water??0)}</b></div>
        <div><span>Комфорт</span><b>${m.comfortAfter}/5</b></div>
        <div><span>Потери</span><b>${m.casualtiesInShift.length} чел.</b></div>
      </div>
      <div class="demo-timeline-mini">
        ${m.timeline.slice(0,4).map(e=>`<div class="timeline-item is-${e.severity}">
              <strong>${kn(e.title)}</strong>
              <span>${kn(e.detail)}</span>
            </div>`).join(``)}
      </div>
    </div>
  `}function Bn(e,t){switch(e){case 0:return`
        <div class="pres-slide-two pres-slide-hero">
          <div class="pres-hero-copy anim-fade-up">
            <span class="pres-kicker">КУРСОВЫЙ ПРОЕКТ · МЕТОДЫ ОПТИМИЗАЦИИ · ИТМО</span>
            <h1 class="pres-h1">Последняя линия</h1>
            <p class="pres-subtitle">От аварийного отключения после шторма к устойчивой энергосистеме посёлка</p>

            <div class="pres-block">
              <h3>Задача оптимизации</h3>
              <p>Найти экономичный режим дизеля, распределить энергию по условиям ККТ, максимизировать выпуск цеха симплекс-методом и выбрать проект на ближайшие три смены.</p>
            </div>

            <div class="pres-block">
              <h3>Задача разработки</h3>
              <p>Создать симулятор без автоподсказок и «защиты от дурака», где математические просчёты напрямую вызывают перегрузки, сгорание трансформаторов и разбор ошибок в Post-Mortem.</p>
            </div>
          </div>

          <div class="pres-hero-visual">
            ${Pn()}
          </div>
        </div>
      `;case 1:return`
        <div class="pres-slide-col">
          <h2 class="pres-h2 anim-fade-up">Команда проекта</h2>
          <div class="pres-team-groups">
            <div class="pres-team-section">
              <span class="pres-group-title">Преподаватели и кураторство</span>
              <div class="pres-people-pair">
                ${jn.map(Nn).join(``)}
              </div>
            </div>
            <div class="pres-team-section">
              <span class="pres-group-title">Разработчики (студенты)</span>
              <div class="pres-people-pair">
                ${Mn.map(Nn).join(``)}
              </div>
            </div>
          </div>
        </div>
      `;case 2:return`
        <div class="pres-slide-col">
          <span class="pres-kicker">АРХИТЕКТУРА ОПТИМИЗАЦИИ</span>
          <h2 class="pres-h2 anim-fade-up">Четыре метода в единой цепочке решений</h2>
          <div class="pres-chain-row">
            <div class="pres-chain-card anim-fade-up">
              <span class="pres-badge-num">01</span>
              <h3>Пиявского–Шуберта</h3>
              <p>Поиск минимума невыпуклых потерь дизеля C(x) и управление батареей ΔB.</p>
              <div class="pres-arrow-tag">Выход ➔ Бюджет E</div>
            </div>
            <div class="pres-chain-connector" aria-hidden="true">
              <svg viewBox="0 0 40 24"><path d="M2 12 L34 12 M26 5 L34 12 L26 19" fill="none" stroke="#e2a743" stroke-width="2.5" pathLength="100" class="anim-draw delay-1" /></svg>
            </div>
            <div class="pres-chain-card anim-fade-up delay-1">
              <span class="pres-badge-num">02</span>
              <h3>Лагранж и ККТ</h3>
              <p>Распределение бюджета E между жильём, насосной и цехом при лимитах cᵢ.</p>
              <div class="pres-arrow-tag">Выход ➔ Энергия цеха e_w</div>
            </div>
            <div class="pres-chain-connector" aria-hidden="true">
              <svg viewBox="0 0 40 24"><path d="M2 12 L34 12 M26 5 L34 12 L26 19" fill="none" stroke="#5ea5c4" stroke-width="2.5" pathLength="100" class="anim-draw delay-2" /></svg>
            </div>
            <div class="pres-chain-card anim-fade-up delay-2">
              <span class="pres-badge-num">03</span>
              <h3>Симплекс-метод</h3>
              <p>Оптимальный выпуск кабеля и деталей (c, p) из энергии e_w и сырья M, K.</p>
              <div class="pres-arrow-tag">Выход ➔ Ресурсы (c, p)</div>
            </div>
            <div class="pres-chain-connector" aria-hidden="true">
              <svg viewBox="0 0 40 24"><path d="M2 12 L34 12 M26 5 L34 12 L26 19" fill="none" stroke="#86ad6e" stroke-width="2.5" pathLength="100" class="anim-draw delay-3" /></svg>
            </div>
            <div class="pres-chain-card anim-fade-up delay-3">
              <span class="pres-badge-num">04</span>
              <h3>Уравнение Беллмана</h3>
              <p>Выбор стройки на горизонте T смен (опора Б1–Б2, теплица, водоочиститель).</p>
              <div class="pres-arrow-tag">Выход ➔ Состояние S_{t+1}</div>
            </div>
          </div>

          <div class="pres-note-card anim-fade-up delay-3">
            <strong>Ключевой педагогический принцип:</strong> игрок сам выполняет роль алгоритма — вводит параметры вручную, а скрытый эталон оценивает отклонение от оптимума только после запуска смены.
          </div>
        </div>
      `;case 3:return`
        <div class="pres-slide-col">
          <span class="pres-kicker">ПРОХОЖДЕНИЕ НА ВЫНОСЛИВОСТЬ</span>
          <h2 class="pres-h2 anim-fade-up">Смены и условия выживания</h2>
          <div class="pres-slide-two">
            <div class="pres-card anim-fade-up">
              <h3>Этапы прохождения</h3>
              <ul class="pres-list">
                <li><b>Смены 1–2</b> — восстановление после шторма.</li>
                <li><b>Смены 3–6</b> — затяжной циклон.</li>
                <li><b>Смены 7–10</b> — водный кризис.</li>
                <li><b>С 11-й смены</b> — чередование кризисов и восстановления.</li>
              </ul>
              <p>Десятая смена — контрольная отметка. Игра продолжается до критического отказа посёлка.</p>
            </div>
            <div class="pres-card anim-fade-up delay-1">
              <h3>Как формируется смена</h3>
              <ul class="pres-list">
                <li>Номер смены задаёт этап и базовую погоду. События меняют расход воды, приоритеты и ограничения сети.</li>
                <li>Первые 10 событий заданы заранее. С 11-й смены события выбираются из наборов по начальному случайному числу прохождения.</li>
                <li>На чётных сменах начиная с четвёртой может прийти оперативная вводная. Её проверяют на наличие допустимого плана.</li>
                <li>Запасы, постройки и повреждения переходят между сменами. Штаб показывает прогноз на три смены.</li>
              </ul>
              <p>Начальное число сохраняется вместе с прохождением, поэтому поздние события воспроизводимы.</p>
            </div>
          </div>
        </div>
      `;case 4:return`
        <div class="pres-slide-col">
          <span class="pres-kicker">МЕТОД 01 · ОДНОМЕРНАЯ ГЛОБАЛЬНАЯ ОПТИМИЗАЦИЯ</span>
          <h2 class="pres-h2 anim-fade-up">Метод ломаных (Пиявского–Шуберта)</h2>
          <div class="pres-slide-two">
            <div class="pres-card anim-fade-up">
              <h3>Математическая модель дизеля</h3>
              <div class="pres-formula">C(x) = (x − 0,7)² + 0,4x + 0,03·sin(6πx),  L ≥ 1,2</div>
              <p>Игрок определяет допустимый отрезок по топливу <code>0 ≤ x ≤ min(x_max, (F − 0,2)/0,8)</code>, вручную выставляет точки замера и строит нижнюю оценочную ломаную <code>ℓ(x)</code> до точности <code>ε ≤ 0,05</code>.</p>
              <ul class="pres-list">
                <li><b>Выработка:</b> <code>E_диз(x) = 2 + 8x</code> + заряд/разряд батареи <code>ΔB</code>.</li>
                <li><b>Физика ошибки:</b> разгон <code>x &gt; 1</code> или сухой ход без топлива приводят к перегреву и взрыву дизель-генератора.</li>
              </ul>
            </div>
            <div class="pres-card anim-fade-up delay-1">
              <h3>График C(x) и оценочной ломаной</h3>
              ${Fn()}
              <p class="pres-caption">Кривая и нижняя огибающая рисуются при переходе: синусоида делает задачу многоэкстремальной, требуя глобального поиска.</p>
            </div>
          </div>
        </div>
      `;case 5:return`
        <div class="pres-slide-col">
          <span class="pres-kicker">МЕТОД 02 · НЕЛИНЕЙНОЕ ПРОГРАММИРОВАНИЕ</span>
          <h2 class="pres-h2 anim-fade-up">Множители Лагранжа и условия ККТ</h2>
          <div class="pres-slide-two">
            <div class="pres-card anim-fade-up">
              <h3>Распределение мощности по веткам</h3>
              <div class="pres-formula">max U(e) = Σ wᵢ·ln(1 + eᵢ),   eᵢ*(λ) = clip(wᵢ/λ − 1, 0, cᵢ)</div>
              <p>Динамические волны меняют веса приоритетов <code>w = (w_r, w_p, w_w)</code> и потолки линий <code>cᵢ</code>. В кризис медотсека или перемерзания водозабора веса смещаются, заставляя пересчитывать <code>λ</code>.</p>
              <ul class="pres-list">
                <li><b>Перегруз ветки (eᵢ &gt; cᵢ):</b> сгорает линейный трансформатор на подстанции и падает мощность узла до ремонта.</li>
                <li><b>Перегруз шины (Σeᵢ &gt; E):</b> срабатывает блэкаут посёлка; замыкание оборванной ветки Б1–Б2 вызывает КЗ.</li>
              </ul>
            </div>
            <div class="pres-card anim-fade-up delay-1">
              <h3>Профили полезности потребителей</h3>
              ${In()}
              <p class="pres-caption">Вогнутость логарифма даёт убывающую предельную полезность: при дефиците оптимально отключать или урезать второстепенный цех.</p>
            </div>
          </div>
        </div>
      `;case 6:return`
        <div class="pres-slide-col">
          <span class="pres-kicker">МЕТОДЫ 03 И 04 · ПРОИЗВОДСТВО И СТРАТЕГИЯ РАЗВИТИЯ</span>
          <h2 class="pres-h2 anim-fade-up">Симплекс-метод и динамическое программирование</h2>
          <div class="pres-slide-two">
            <div class="pres-card anim-fade-up">
              <h3>03 · Симплекс-метод для одной смены</h3>
              <div class="pres-formula">max Z(c, p) = 5c + 4p  при  A·(c, p)ᵀ ≤ b</div>
              <p>Выпуск кабеля <code>c</code> и деталей <code>p</code> ограничен энергией цеха <code>e_w</code> из этапа 02, лимитом станка и запасами металла <code>M</code> и компонентов <code>K</code>.</p>
              ${Ln()}
              <p class="pres-caption">Превышение допустимого многогранника заклинивает станок и портит половину сырья.</p>
            </div>
            <div class="pres-card anim-fade-up delay-1">
              <h3>04 · Уравнение Беллмана на горизонте T смен</h3>
              <div class="pres-formula">V_t(S) = max_{a ∈ U(S)} [ r(S, a) + V_{t+1}(T(S, a)) ]</div>
              <p>Обратная индукция с конца горизонта оценивает, какая постройка на 2D-карте открывает выживание в поздних холодных/засушливых сменах:</p>
              <table class="pres-table">
                <thead>
                  <tr><th>Проект развития</th><th>Затраты (каб/дет)</th><th>Эффект со след. смены</th></tr>
                </thead>
                <tbody>
                  <tr class="is-highlight"><td>Ремонт Б1–Б2</td><td>1,0 / 0,5</td><td>r=+4 · питание жилых блоков</td></tr>
                  <tr><td>Инвертор</td><td>0,5 / 0,5</td><td>r=+2 · +0,5 солнечной энергии</td></tr>
                  <tr><td>Теплица</td><td>0,6 / 0,5</td><td>r=+3 · +0,6 цех и +0,35 воды</td></tr>
                  <tr><td>Водоочиститель</td><td>0,5 / 0,8</td><td>r=+3 · КПД насоса +0,25 и +0,45💧</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;case 7:return`
        <div class="pres-slide-col">
          <span class="pres-kicker">ЖИВАЯ ПЕСОЧНИЦА · ПОПРОБУЙТЕ МЕХАНИКУ ПРЯМО СЕЙЧАС</span>
          <h2 class="pres-h2 anim-fade-up">Интерактивная демонстрация игрового процесса</h2>
          <div class="pres-slide-two">
            <div class="pres-card anim-fade-up">
              <div class="demo-preset-row">
                <button type="button" class="chip-button" data-pres-preset="optimal">✓ Оптимум</button>
                <button type="button" class="chip-button" data-pres-preset="line-burn">💥 Перегруз ветки</button>
                <button type="button" class="chip-button" data-pres-preset="blackout">⚡ Перегруз шины</button>
                <button type="button" class="chip-button" data-pres-preset="short-circuit">🔥 Замкнуть Б1–Б2</button>
              </div>

              <div class="demo-controls-grid">
                <label class="demo-slider">
                  <span>01 · Нагрузка дизеля <b>x = <em id="demo-val-x">${An(t.dieselX)}</em></b></span>
                  <input type="range" min="0" max="1.35" step="0.02" value="${t.dieselX}" data-pres-demo-input="dieselX" />
                </label>
                <label class="demo-slider">
                  <span>01 · Батарея <b>ΔB = <em id="demo-val-b">${An(t.batteryDelta)}</em></b></span>
                  <input type="range" min="-0.5" max="0.8" step="0.05" value="${t.batteryDelta}" data-pres-demo-input="batteryDelta" />
                </label>
                <label class="demo-slider">
                  <span>02 · Дома (лимит 5,0) <b>e_r = <em id="demo-val-res">${An(t.resPower)}</em></b></span>
                  <input type="range" min="0" max="6.2" step="0.1" value="${t.resPower}" data-pres-demo-input="resPower" />
                </label>
                <label class="demo-slider">
                  <span>02 · Насос (лимит 4,0) <b>e_p = <em id="demo-val-pump">${An(t.pumpPower)}</em></b></span>
                  <input type="range" min="0" max="5.2" step="0.1" value="${t.pumpPower}" data-pres-demo-input="pumpPower" />
                </label>
                <label class="demo-slider">
                  <span>02 · Цех (лимит 2,8) <b>e_w = <em id="demo-val-work">${An(t.workPower)}</em></b></span>
                  <input type="range" min="0" max="3.8" step="0.1" value="${t.workPower}" data-pres-demo-input="workPower" />
                </label>
                <label class="demo-toggle-row">
                  <input type="checkbox" ${t.branchSwitchOn?`checked`:``} data-pres-demo-branch />
                  <span>Рубильник оборванной линии Б1–Б2 (${t.branchSwitchOn?`ВКЛ ⚠`:`ВЫКЛ`})</span>
                </label>
              </div>
              <p class="pres-caption">Двигайте ползунки или выберите пресет — движок <code>simulateShiftExecution</code> мгновенно просчитает реальный исход смены.</p>
            </div>

            <div class="pres-card anim-fade-up delay-1">
              <h3>Реакция энергосети и эффективность</h3>
              <div id="pres-demo-live">
                ${zn(t)}
              </div>
            </div>
          </div>
        </div>
      `;case 8:return`
        <div class="pres-slide-col">
          <span class="pres-kicker">ОПЫТ РАЗРАБОТКИ · ЧАСТЬ 1: ГЕЙМДИЗАЙН И БАЛАНС</span>
          <h2 class="pres-h2 anim-fade-up">Сложности геймплея и найденные решения</h2>
          <div class="pres-challenges-grid">
            <article class="pres-challenge-card anim-fade-up">
              <div class="challenge-badge is-problem">Сложность 1 · Отвлечение от математики</div>
              <h3>Первая версия с экшеном мешала учиться</h3>
              <p>В раннем прототипе были беготня персонажем, тушение случайных пожаров и мечи — вместо анализа формул игрок тратил внимание на аркаду, а потом подсказки UI делали расчёт за него.</p>
              <div class="challenge-solution"><b>Решение:</b> перевели игру в спокойный темп диспетчера с паузой, убрали автоподстановки, шаговые подсказки и маркеры ответов <code>★</code> во всех 4 станциях.</div>
            </article>

            <article class="pres-challenge-card anim-fade-up delay-1">
              <div class="challenge-badge is-problem">Сложность 2 · «Защита от дурака» vs идеальность</div>
              <h3>Блокировки не давали ошибиться, а оптимум душил</h3>
              <p>Если UI запрещает ввод неверных чисел — игрок не видит физику последствий. Но требовать 100% математического идеала тоже несправедливо.</p>
              <div class="challenge-solution"><b>Решение:</b> разрешили любые провальные решения, подключили аварии (взрывы, сгорание трансформаторов, гибель жителей), разбор Post-Mortem и порог выживания <code>78%</code> в <code>BALANCE_CONFIG</code>.</div>
            </article>

            <article class="pres-challenge-card anim-fade-up delay-2">
              <div class="challenge-badge is-problem">Сложность 3 · Заучивание одного паттерна</div>
              <h3>Статичные смены проходились по одной шпаргалке</h3>
              <p>Один раз найдя <code>x ≈ 0,48</code> и фиксированные потоки, можно было повторять один и тот же набор цифр каждую партию.</p>
              <div class="challenge-solution"><b>Решение:</b> создали менеджер волн и сбоев <code>events.ts</code>, меняющий приоритеты ККТ, каналы, солнце и воду (вплоть до кризисного урезания цеха) с пересчётом станций <code>↻</code>.</div>
            </article>
          </div>
        </div>
      `;case 9:return`
        <div class="pres-slide-col">
          <span class="pres-kicker">ОБРАТНАЯ СВЯЗЬ УЧАСТНИКОВ</span>
          <h2 class="pres-h2 anim-fade-up">Опыт работы над проектом</h2>
          <div class="pres-slide-two">
            <div class="pres-card anim-fade-up">
              <h3>Руслан Ковалёв</h3>
              <p>Создание игры стало для меня интересным опытом работы с TypeScript, Vite, Canvas и Web Audio API. Я смог применить этот стек для реализации симуляции, интерфейса и звукового сопровождения.</p>
              <p>Проектный формат обучения позволил пройти путь от идеи и математических моделей до работающего приложения, а затем проверить и доработать его по результатам тестирования.</p>
            </div>
            <div class="pres-card anim-fade-up delay-1">
              <h3>Семён Чекалкин</h3>
              <p>Проект помог мне закрепить изученные на курсе методы оптимизации. При работе над игровыми задачами я смог проследить, как постановка задачи, ограничения и выбор метода влияют на полученное решение.</p>
              <p>Создание игры помогло применить теорию к связанным практическим ситуациям и увидеть, как результаты расчётов отражаются на развитии посёлка.</p>
            </div>
          </div>
        </div>
      `;default:return`
        <div class="pres-slide-col">
          <span class="pres-kicker">ОПЫТ РАЗРАБОТКИ · ЧАСТЬ 2: АЛГОРИТМЫ, ИНЖЕНЕРИЯ И ИТОГ</span>
          <h2 class="pres-h2 anim-fade-up">Технические сложности, порог 78% и верификация</h2>
          <div class="pres-slide-two">
            <div class="pres-card anim-fade-up">
              <h3>Технические вызовы и как мы их закрыли</h3>
              <ul class="pres-list">
                <li><b>Беллман в прохождении на выносливость.</b> Штаб планирует на ближайшие три смены и пересчитывает прогноз при смене условий. Терминальная оценка учитывает комфорт и запасы.</li>
                <li><b>Баг «двойного клика» в HUD:</b> обновление <code>innerHTML</code> каждые 300 мс в <code>requestAnimationFrame</code> сносило кнопку между <code>pointerdown</code> и <code>click</code>. <i>Решение:</i> мемоизация DOM и блокировка перерисовки при активном клике.</li>
                <li><b>3D-проекция сцены меню:</b> положительный угол наклона переворачивал камеру под остров. <i>Решение:</i> аэросъёмка с <code>camY = 8,4</code>, <code>pitch = −0,44</code> и парящий низкополигональный остров.</li>
              </ul>
              <div class="pres-final-cta">
                <button type="button" class="primary-button" data-pres-play>▶ Перейти к игре</button>
              </div>
            </div>

            <div class="pres-card anim-fade-up delay-1">
              <h3>Оценка решений (порог 78%) и автотесты</h3>
              ${Rn()}
              <p class="pres-caption">Автотесты проверяют методы оптимизации, переходы между этапами, перенос запасов и построек, аварии и сохранение прохождения.</p>
            </div>
          </div>
        </div>
      `}}function Vn(e,t,n=On){let r=Math.max(0,Math.min(10,e)),i=r===0,a=r===10;return`
    <div class="pres-backdrop" role="dialog" aria-modal="true" aria-label="Презентация проекта">
      <div class="pres-deck">
        <div class="pres-stage" data-slide-key="${r}">
          ${Bn(r,n)}
        </div>

        <footer class="pres-footer">
          <div class="pres-nav-left">
            <button type="button" class="pres-btn-icon" data-pres-prev ${i?`disabled`:``} aria-label="Предыдущий слайд">←</button>
            <span class="pres-counter">${r+1} из 11</span>
            <button type="button" class="pres-btn-icon is-primary" data-pres-next ${a?`disabled`:``} aria-label="Следующий слайд">→</button>
          </div>

          <div class="pres-dots" aria-label="Слайды">
            ${Array.from({length:11},(e,t)=>`<button type="button" class="pres-dot${t===r?` is-active`:``}" data-pres-dot="${t}" aria-label="Слайд ${t+1}"></button>`).join(``)}
          </div>

          <div class="pres-nav-right">
            <button type="button" class="pres-btn-text" data-pres-fullscreen>${t?`Обычный режим (F)`:`На весь экран (F)`}</button>
            <button type="button" class="pres-btn-text" data-pres-close>🏠 В меню (Esc)</button>
          </div>
        </footer>
      </div>
    </div>
  `}function Hn(e){return`
    <div class="menu-clean-backdrop">
      <section class="menu-clean-card panel" role="dialog" aria-modal="true" aria-label="Главное меню">
        <div class="menu-clean-top">
          <span class="menu-chip">МЕТОДЫ ОПТИМИЗАЦИИ · ИТМО</span>
          <a class="hud-link" href="./guide.html" target="_blank" rel="noopener">Памятка ↗</a>
        </div>

        <h1 class="menu-clean-title">Последняя линия</h1>
        <p class="menu-clean-sub">
          Восстановите энергосеть после шторма, переживите циклон и водный кризис. Сохраняйте запасы и развивайте посёлок, чтобы продержаться как можно больше смен.
        </p>

        <div class="menu-actions-stack">
          ${e===null?``:`<button type="button" class="primary-button menu-play-btn" data-resume-game>▶ Продолжить со смены ${e+1}</button>`}
          <button type="button" class="${e===null?`primary-button menu-play-btn`:`secondary-button`}" data-start-game>Начать прохождение</button>
          <div class="menu-secondary-row">
            <button type="button" class="secondary-button" data-open-presentation>📊 Презентация проекта</button>
            <button type="button" class="secondary-button" data-open-tutorial>📘 Обучение</button>
          </div>
        </div>
      </section>
    </div>
  `}function K(e){return e.replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]??e)}function q(e,t=2){return e.toFixed(t).replace(`.`,`,`)}function Un(e,t=3){let n=10**t;return(Math.floor((e+1e-9)*n)/n).toFixed(t).replace(`.`,`,`)}var Wn={repair:`Ремонт линии Б1–Б2`,inverter:`Солнечный инверторный блок`,battery:`Аккумуляторный модуль`,greenhouse:`Автономная теплица (+цех/+вода)`,purifier:`Водоочиститель (+вода/+КПД)`,wait:`Отложить строительство`};function J(e,t,n=``,r=``){return`<label class="input-field">
    <span>${e}</span>
    <input name="${t}" type="text" value="${K(n)}" placeholder="${K(r)}" autocomplete="off" />
  </label>`}function Gn(){return`
    <div class="station-toolbar">
      <div class="toolbar-actions">
        <button type="button" class="chip-button" data-game-action="reset-station">Сбросить</button>
      </div>
    </div>
  `}function Kn(e,t){let{sessionWave:n,surgeEvent:r}=e.waveState,i=e.staleStations[t];return`
    <div class="subcard wave-context-card">
      <div class="subcard-head">
        <strong>🌊 Обстановка: ${K(n.title)}</strong>
        <span>${r?`⚡ Кризис: ${K(r.tag)}`:K(n.tag)}</span>
      </div>
      <p class="muted-small">${K(n.description)}</p>
      ${r?`<p class="muted-small" style="color:#ffd27e;margin-top:4px;"><b>⚡ Новая вводная на лету:</b> ${K(r.description)}</p>`:``}
      ${i?`<p class="muted-small" style="color:#ffbe80;margin-top:4px;">↻ Условия изменились после последнего ввода — пересчитайте станцию под новые параметры.</p>`:``}
    </div>
  `}function qn(e){return`
    <div class="feedback-box fb-ok" role="status" aria-live="polite">
      <div class="feedback-head"><strong>${K(e.title)}</strong></div>
      <p>${K(e.message)}</p>
    </div>`}function Jn(t){let n=re(t.state);return n.length===0?``:`
    <div class="subcard fault-repair-card">
      <div class="subcard-head">
        <strong>🔧 Повреждённые узлы после прошлой смены</strong>
        <span>Аварийный ремонт: ${q(e.cable,1)} каб. + ${q(e.parts,1)} дет. за узел (склад: ${q(t.state.cable)} / ${q(t.state.parts)})</span>
      </div>
      <div class="pill-row">
        ${n.map(e=>`<button type="button" class="chip-button" data-repair-asset="${e}">Починить: ${K(ne[e])}</button>`).join(``)}
      </div>
    </div>
  `}function Yn(e){let t=m(e.state),n=e.state.batteryCharge,r=e.state.batteryCapacity;return`
    <div class="subcard">
      <div class="subcard-head">
        <strong>Накопитель энергии (ΔB)</strong>
        <span>${e.batteryConfirmed?`Задано ΔB = ${q(e.batteryDelta)}`:`Ввод параметра`}</span>
      </div>
      <p class="muted-small">
        Текущий заряд <b>B = ${q(n)}</b>, ёмкость <b>B_max = ${q(r)}</b>, номинал скорости за смену <b>±${q(t)}</b>.
        <code>ΔB &gt; 0</code> — заряд из сети, <code>ΔB &lt; 0</code> — разряд в сеть, <code>0</code> — резерв.
      </p>
      <form data-station-form="battery-delta" class="station-form">
        ${J(`Изменение заряда ΔB`,`deltaB`,e.batteryConfirmed?String(e.batteryDelta):``)}
        <button type="submit" class="primary-button">Зафиксировать ΔB</button>
      </form>
    </div>
  `}function Xn(e){let{dieselSession:t}=e,n=t.interval.lower,r=Math.max(n+.01,t.interval.upper),i=t.samples.length>0,a=Array.from({length:61},(e,a)=>{let o=n+(r-n)*a/60;return{x:o,l:i?E(t.samples,t.lipschitzBound,o):0}}),o=t.samples.map(e=>e.value),s=i?[...a.map(e=>e.l),...o]:[0,1],c=Math.min(...s),l=Math.max(...s),u=Math.max(.05,l-c),d=e=>36+(e-n)/(r-n)*568,f=e=>148-(e-c)/u*112,p=i?a.map((e,t)=>`${t===0?`M`:`L`}${d(e.x).toFixed(1)},${f(e.l).toFixed(1)}`).join(` `):``;return`
    <svg class="lesson-plot" viewBox="0 0 640 180" role="img" aria-label="График замеров и нижней ломаной">
      ${[0,.25,.5,.75,1].map(e=>{let t=36+e*568,i=n+e*(r-n);return`<path d="M${t.toFixed(1)} 24V150" stroke="#2a2720" stroke-width="1"/>
        <text x="${t.toFixed(1)}" y="168" fill="#9c9280" font-size="10" text-anchor="middle">${i.toFixed(2)}</text>`}).join(``)}
      <path d="M36 148H604M36 24V148" stroke="#5b5344" fill="none" />
      ${p?`<path d="${p}" fill="none" stroke="#e2a743" stroke-width="1.8" stroke-dasharray="5 4" />`:``}
      ${t.samples.map(e=>`<circle cx="${d(e.x).toFixed(1)}" cy="${f(e.value).toFixed(1)}" r="4.5" fill="#e2a743" stroke="#141310" stroke-width="1.3">
              <title>x=${e.x.toFixed(3)}, C=${e.value.toFixed(4)}</title>
            </circle>`).join(``)}
      <text x="42" y="16" fill="#9bc284" font-size="10">Замеренные точки (xᵢ, C(xᵢ))</text>
      <text x="430" y="16" fill="#e2a743" font-size="10">Нижняя ломаная ℓ(x)</text>
    </svg>
  `}function Zn(e,t){let{state:n,dieselSession:r}=e,i=R(e),a=g(n,i),o=p(n.completedShifts,i),s=$e(e),c=et(e),l=r.interval.lower,u=r.interval.upper,d=Number.isFinite(r.optimalityGap)?q(r.optimalityGap,4):`—`,f=[...r.samples].sort((e,t)=>e.x-t.x),m=f.length>0?`<div class="subcard">
          <div class="subcard-head">
            <strong>Выполненные замеры (${f.length})</strong>
            <span>Текущий минимум замеров: ${r.best?`C(${r.best.x.toFixed(3)}) = ${r.best.value.toFixed(4)}`:`—`}</span>
          </div>
          <div class="table-scroll">
            <table class="simplex-table">
              <thead><tr><th>#</th><th>Точка xᵢ</th><th>Значение C(xᵢ)</th><th>Выработка E</th><th>Расход F</th></tr></thead>
              <tbody>
                ${f.map((e,t)=>`<tr><th>${t+1}</th><td>${e.x.toFixed(4)}</td><td>${e.value.toFixed(4)}</td><td>${(2+8*e.x).toFixed(2)}</td><td>${(.2+.8*e.x).toFixed(2)}</td></tr>`).join(``)}
              </tbody>
            </table>
          </div>
        </div>`:``,h=e.dieselSetupConfirmed?`
      ${Xn(e)}
      <div class="algorithm-status">
        <span>Интервал: [${l.toFixed(2)}; ${u.toFixed(3)}] · L = ${r.lipschitzBound}</span>
        <span>Разрыв: <b>${d}</b> (цель ≤ ${r.tolerance})</span>
        <strong>${r.status===`converged`?`✓ Поиск сошёлся`:`Журнал замеров`}</strong>
      </div>
      ${m}
      <div class="two-col-forms">
        <form data-station-form="diesel-sample" class="station-form">
          <p class="form-instruction">
            <strong>Шаг 2 (Метод ломаных):</strong> Точка <code>x</code> и вычисленное вами <code>C(x)</code>.
          </p>
          ${J(`Точка замера x`,`x`,``)}
          ${J(`Значение C(x)`,`value`,``)}
          <button type="submit" class="primary-button">Добавить замер</button>
        </form>
        <form data-station-form="diesel-suboptimal" class="station-form">
          <p class="form-instruction">
            <strong>Рабочая нагрузка дизеля x</strong> · <span>${s===null?`из замера или ввода`:`активно x = ${s.toFixed(4)}`}</span>
          </p>
          ${J(`Задать рабочую нагрузку x`,`x`,e.dieselSuboptimalLoad===null?``:String(e.dieselSuboptimalLoad))}
          <button type="submit" class="secondary-button">Утвердить x</button>
        </form>
      </div>
    `:`
      <form data-station-form="diesel-params" class="station-form">
        <p class="form-instruction">
          <strong>Шаг 1 (Постановка):</strong> Задайте интервал поиска <code>[x_min; x_max]</code>, оценку Липшица <code>L</code> и точность <code>ε</code> по исходным данным генератора.
        </p>
        ${J(`Нижняя граница x_min`,`lower`,``)}
        ${J(`Верхняя граница x_max`,`upper`,``)}
        ${J(`Константа Липшица L`,`lipschitz`,``)}
        ${J(`Точность ε`,`epsilon`,``)}
        <button type="submit" class="primary-button">Подтвердить параметры поиска</button>
      </form>
    `;return`
    <div class="station-workspace">
      ${Gn()}
      ${Kn(e,`diesel`)}
      ${Jn(e)}
      <div class="lesson-context">
        <strong>Задача 01 · Дизель-генератор и накопитель</strong>
        <p>Запас топлива: <b>F = ${Un(n.fuel,4)}</b>. Расход дизеля: <code>0,2 + 0,8x</code>, выработка: <code>E_diesel(x) = 2 + 8x</code> (предельная нагрузка <code>0 ≤ x ≤ ${i.diesel.maxLoad.toFixed(2)}</code>). Солнечная генерация смены: <b>+${q(a)}</b>, расход воды: <b>${q(o.waterDemand)}</b>.</p>
        <p>Функция потерь: <code>C(x) = (x − 0,7)² + 0,4x + 0,03·sin(6πx)</code>, оценка Липшица <code>|C'(x)| ≤ ${q(i.diesel.minLipschitzBound,1)}</code>, точность <code>ε = 0,05</code>.</p>
      </div>

      ${h}

      <div class="two-col-forms">
        ${Yn(e)}
        <div class="subcard">
          <div class="subcard-head">
            <strong>Итоговые параметры для сети (02)</strong>
            <span>Бюджет E = <b>${Un(c,3)}</b></span>
          </div>
          <p class="muted-small">
            Нагрузка дизеля: <b>x = ${s===null?`0,000`:s.toFixed(3)}</b><br/>
            Режим батареи: <b>ΔB = ${q(e.batteryConfirmed?e.batteryDelta:0)}</b>
          </p>
        </div>
      </div>

      ${qn(t)}

      <details class="theory-card">
        <summary>Теория: Метод ломаных (Пиявского–Шуберта)</summary>
        <div class="theory-body">
          <p><strong>Постановка:</strong> минимизировать функцию <code>C(x)</code> на отрезке <code>[a; b]</code> при известной константе Липшица <code>L</code> (<code>|C'(x)| ≤ L</code>).</p>
          <ol class="compact-list">
            <li>Для каждой замеренной точки <code>xᵢ</code> строятся два луча конуса снизу: <code>C(xᵢ) − L|x − xᵢ|</code>.</li>
            <li>Верхняя огибающая всех конусов образует нижнюю ломаную <code>ℓ(x) = maxᵢ (C(xᵢ) − L|x − xᵢ|)</code>.</li>
            <li>Минимум ломаной на отрезке между соседними точками <code>[xᵢ; xⱼ]</code> достигается в точке <code>x* = (xᵢ + xⱼ)/2 − (C(xⱼ) − C(xᵢ)) / (2L)</code> с высотой <code>ℓ(x*) = (C(xᵢ) + C(xⱼ))/2 − L(xⱼ − xᵢ)/2</code>.</li>
            <li>Следующий замер выполняется в глобальном минимуме <code>ℓ(x)</code> до тех пор, пока <code>minᵢ C(xᵢ) − min ℓ(x) ≤ ε</code>.</li>
          </ol>
        </div>
      </details>
    </div>
  `}function Qn(e,t){let{switches:n,state:r,lagrangeSession:i}=e,a=R(e),o=a.lagrange.weights,s=a.lagrange.caps,c=e.waveState.consumerLabels,l=v(n,a,r),u=b(r,a),d=x(r,a),f=p(r.completedShifts,a),m=et(e),h=e.allocation,g=`
    <div class="subcard">
      <div class="subcard-head"><strong>Выключатели линий</strong><span>Управление подачей на линии</span></div>
      <div class="switch-grid">
        ${[{id:`residential`,label:c[0],capText:`до ${q(s[0],1)}`},{id:`branch`,label:`Блоки Б1–Б2`,capText:r.assets.branchDamaged?`обрыв`:`свет блокам`},{id:`pump`,label:c[1],capText:`до ${q(s[1],1)}`},{id:`workshop`,label:c[2],capText:`до ${q(s[2],1)}`}].map(e=>{let t=n[e.id];return`<button type="button" class="switch-tile ${t?`is-on`:`is-off`}" data-toggle-switch="${e.id}">
              <strong>${e.label}</strong>
              <small>${e.capText} · ${t?`ВКЛ`:`ВЫКЛ`}</small>
            </button>`}).join(``)}
      </div>
    </div>
  `,_=``;if(i.phase===`lagrangian`)_=`
      <form data-station-form="lagrange-step" class="station-form">
        <p class="form-instruction"><strong>Шаг 1/4 (Функция Лагранжа):</strong> Составьте функцию Лагранжа для задачи <code>max U(e)</code> при ограничении <code>e_r + e_p + e_w ≤ E</code>.</p>
        <label class="input-field">
          <span>Знак перед λ</span>
          <select name="sign">
            <option value="">— Выберите —</option>
            <option value="minus">− λ</option>
            <option value="plus">+ λ</option>
          </select>
        </label>
        <label class="input-field">
          <span>Выражение ограничения</span>
          <select name="constraint">
            <option value="">— Выберите —</option>
            <option value="sum-minus-energy">(e_r + e_p + e_w − E)</option>
            <option value="energy-minus-sum">(E − e_r − e_p − e_w)</option>
          </select>
        </label>
        <button type="submit" class="primary-button">Записать функцию Лагранжа</button>
      </form>
    `;else if(i.phase===`derivatives`)_=`
      <form data-station-form="lagrange-step" class="station-form">
        <p class="form-instruction"><strong>Шаг 2/4 (Стационарность):</strong> Укажите веса <code>w_r, w_p, w_w</code> и параметры производной <code>∂L/∂eᵢ = wᵢ / (a + eᵢ)^k − m·λ = 0</code>.</p>
        ${J(`Веса w_r, w_p, w_w (через запятую)`,`numerators`,``)}
        ${J(`Сдвиг в знаменателе a`,`offset`,``)}
        ${J(`Степень знаменателя k`,`power`,``)}
        ${J(`Коэффициент m при λ`,`coefficient`,``)}
        <button type="submit" class="primary-button">Записать стационарность</button>
      </form>
    `;else if(i.phase===`lambda`)_=`
      <form data-station-form="lagrange-step" class="station-form">
        <p class="form-instruction"><strong>Шаг 3/4 (Множитель λ):</strong> Вычислите множитель <code>λ</code> при бюджете <code>E = ${Un(m,3)}</code> и текущих пределах <code>cᵢ</code>.</p>
        ${J(`Множитель λ`,`lambda`,``)}
        <button type="submit" class="primary-button">Записать λ</button>
      </form>
    `;else if(i.phase===`allocation`)_=`
      <form data-station-form="lagrange-step" class="station-form">
        <p class="form-instruction"><strong>Шаг 4/4 (Распределение энергии):</strong> Введите потоки <code>(e_r, e_p, e_w)</code> для жилого сектора, насоса и цеха.</p>
        ${J(`Дома e_r`,`residential`,``)}
        ${J(`Насос e_p`,`pump`,``)}
        ${J(`Цех e_w`,`workshop`,``)}
        <button type="submit" class="primary-button">Зафиксировать распределение</button>
      </form>
    `;else{let e=h?.residential??0,t=h?.pump??0,n=h?.workshop??0,r=e>-1&&t>-1&&n>-1?(o[0]*Math.log1p(e)+o[1]*Math.log1p(t)+o[2]*Math.log1p(n)).toFixed(2):`—`;_=`
      <div class="subcard">
        <div class="subcard-head">
          <strong>Распределение энергии выставлено</strong>
          <span>Σe = ${q(e+t+n)} / ${Un(m,3)} · U(e) = ${r}</span>
        </div>
        <ol class="compact-list">
          <li>${K(c[0])}: <b>e_r = ${q(e)}</b> (лимит ${l.residential}).</li>
          <li>${K(c[1])}: <b>e_p = ${q(t)}</b> (лимит ${l.pump}).</li>
          <li>${K(c[2])} (03): <b>e_w = ${q(n)}</b> (лимит ${l.workshop}).</li>
        </ol>
        <div class="preview-actions">
          <button type="button" class="secondary-button" data-game-action="reset-station">Пересчитать шаги</button>
        </div>
      </div>
    `}return`
    <div class="station-workspace">
      ${Gn()}
      ${Kn(e,`lagrange`)}
      ${Jn(e)}
      <div class="lesson-context">
        <strong>Задача 02 · Энергосеть и подстанция · Расчётный бюджет E = ${Un(m,3)}</strong>
        <p>Целевая функция полезности: <code>U(e) = ${o[0]}·ln(1 + e_r) + ${o[1]}·ln(1 + e_p) + ${o[2]}·ln(1 + e_w)</code>.</p>
        <p>Активные характеристики линий: ${K(c[0])} <code>w_r = ${o[0]}, 0 ≤ e_r ≤ ${l.residential}</code> (комфорт ≥ 3); ${K(c[1])} <code>w_p = ${o[1]}, 0 ≤ e_p ≤ ${l.pump}</code> (+${q(u)} воды за 1 ед.${d>0?`, бонус построек +${q(d)}`:``}, расход <b>${q(f.waterDemand)}</b>); ${K(c[2])} <code>w_w = ${o[2]}, 0 ≤ e_w ≤ ${l.workshop}</code>.</p>
      </div>

      ${g}

      ${_}

      <details class="subcard">
        <summary>Быстрый ручной ввод потоков (e_r, e_p, e_w)</summary>
        <form data-station-form="lagrange-direct" class="station-form">
          ${J(`Дома e_r`,`residential`,h?String(h.residential):``)}
          ${J(`Насос e_p`,`pump`,h?String(h.pump):``)}
          ${J(`Цех e_w`,`workshop`,h?String(h.workshop):``)}
          <button class="secondary-button" type="submit">Применить потоки</button>
        </form>
      </details>

      ${qn(t)}

      <details class="theory-card">
        <summary>Теория: Множители Лагранжа и условия ККТ</summary>
        <div class="theory-body">
          <p><strong>Постановка:</strong> максимизировать вогнутую функцию <code>U(e) = Σ wᵢ·ln(1 + eᵢ)</code> при бюджетном ограничении <code>Σeᵢ ≤ E</code> и коробочных ограничениях <code>0 ≤ eᵢ ≤ cᵢ</code>.</p>
          <ol class="compact-list">
            <li>Записывается функция Лагранжа <code>L(e, λ) = U(e) − λ(Σeᵢ − E)</code> с множителем <code>λ ≥ 0</code>.</li>
            <li>По условиям Каруша–Куна–Таккера доля равна <code>eᵢ*(λ) = clip(wᵢ/λ − 1, 0, cᵢ)</code>.</li>
            <li>Если <code>Σcᵢ ≤ E</code>, активные ветки насыщаются до максимумов <code>cᵢ</code> и <code>λ = 0</code>; иначе <code>λ &gt; 0</code> подбирается из <code>Σeᵢ*(λ) = E</code>.</li>
          </ol>
        </div>
      </details>
    </div>
  `}function $n(e){let{simplexSession:t}=e,{tableau:n,variableNames:r,basis:i}=t;if(n.length===0)return``;let a=r.length;return`
    <div class="table-scroll">
      <table class="simplex-table" aria-label="Симплекс-таблица">
        <thead>
          <tr>
            <th>Базис</th>
            ${r.map((e,t)=>`<th>[${t}] ${K(e)}</th>`).join(``)}
            <th>b</th>
          </tr>
        </thead>
        <tbody>
          ${n.map((e,t)=>{let o=t===n.length-1,s=o?`Z`:`[${t}] ${r[i[t]]??`—`}`,c=e[a]??0;return`<tr>
                <th>${K(s)}</th>
                ${e.slice(0,a).map(e=>`<td>${e.toFixed(3)}</td>`).join(``)}
                <td><strong>${o?c.toFixed(3):(Math.floor((c+1e-9)*1e3)/1e3).toFixed(3)}</strong></td>
              </tr>`}).join(``)}
        </tbody>
      </table>
    </div>
  `}function er(e,t){let{simplexSession:n,state:r}=e,i=R(e),a=p(r.completedShifts,i),o=tt(e),s=r.cable+(e.productionPlan?.cable??0),c=r.parts+(e.productionPlan?.parts??0),l=`
    <form data-station-form="simplex-setup" class="station-form">
      <p class="form-instruction"><strong>Шаг 1 (Постановка ЛП):</strong> Задайте коэффициенты целевой функции <code>Z = w_c·c + w_p·p</code> и выберите ограничения для таблицы цеха.</p>
      ${J(`Ценность кабеля w_c`,`objC`,``)}
      ${J(`Ценность деталей w_p`,`objP`,``)}
      <div class="checkbox-grid">
        <label><input type="checkbox" name="c_cable" /> c ≤ ${q(i.production.cableMax,1)} (предел станка кабеля)</label>
        <label><input type="checkbox" name="c_energy" /> c + p ≤ e_w (энергия цеха)</label>
        <label><input type="checkbox" name="c_metal" /> 2c + p ≤ M_t (расход металла)</label>
        <label><input type="checkbox" name="c_comp" /> c + 2p ≤ K_t (расход компонентов)</label>
        <label><input type="checkbox" name="c_water" /> W_t ≥ 1,5 (минимальный остаток воды)</label>
      </div>
      <button type="submit" class="primary-button">Построить симплекс-таблицу</button>
    </form>
  `,u=e.simplexSetupConfirmed&&n.status!==`optimal`?`
      ${$n(e)}
      <form data-station-form="simplex-pivot" class="station-form">
        <p class="form-instruction">
          <strong>Шаг 2 (Симплекс-шаг ${n.iteration+1}):</strong> Введите индекс строки, столбца (с 0) и значение разрешающего элемента <code>a_{r,k}</code>.
        </p>
        ${J(`Индекс строки (с 0)`,`row`,``)}
        ${J(`Индекс столбца (с 0)`,`column`,``)}
        ${J(`Разрешающий элемент`,`pivot`,``)}
        <button type="submit" class="primary-button">Выполнить шаг pivot</button>
      </form>
    `:e.simplexSetupConfirmed?$n(e):``,d=`
    ${e.productionPlan?`<div class="subcard">
            <strong>Текущий план выпуска:</strong>
            кабель <b>c = ${q(e.productionPlan.cable)}</b>, детали <b>p = ${q(e.productionPlan.parts)}</b>.
          </div>`:``}
    <form data-station-form="simplex-direct" class="station-form">
      <p class="form-instruction">
        <strong>Шаг 3 (Фиксация выпуска):</strong> Задайте объём производства кабеля <code>c</code> и деталей <code>p</code> на смену.
      </p>
      ${J(`Кабель c`,`cable`,e.productionPlan?String(e.productionPlan.cable):``)}
      ${J(`Детали p`,`parts`,e.productionPlan?String(e.productionPlan.parts):``)}
      <button type="submit" class="primary-button">Утвердить план выпуска</button>
    </form>
  `,f=y(r,i);return`
    <div class="station-workspace">
      ${Gn()}
      ${Kn(e,`simplex`)}
      ${Jn(e)}
      <div class="lesson-context">
        <strong>Задача 03 · Производственный цех · Энергия цеха e_w = ${Un(o,3)}</strong>
        <p>Склад сырья: металл <b>M_t = ${q(r.metal,1)}</b>, компоненты <b>K_t = ${q(r.components,1)}</b>. Расход воды за смену: <code>${q(a.waterDemand)}</code> (норма остатка <code>W_t ≥ 1,5</code>).</p>
        <p>Расход на 1 ед. кабеля <code>c</code> (ценность <code>${i.production.cableObjectiveWeight}</code>): станок <code>1</code> (лимит <code>${q(f,1)}</code>), энергия <code>1</code>, металл <code>2</code>, компоненты <code>1</code>.</p>
        <p>Расход на 1 ед. деталей <code>p</code> (ценность <code>${i.production.partsObjectiveWeight}</code>): энергия <code>1</code>, металл <code>1</code>, компоненты <code>2</code>.</p>
      </div>

      ${e.simplexSetupConfirmed?u:l}

      ${d}

      <div class="subcard">
        <strong>Итог по материалам (с учётом склада):</strong>
        Кабель: <b>${q(s)}</b>, детали: <b>${q(c)}</b>
        (ремонт Б1–Б2: <code>1,0 / 0,5</code>; инвертор: <code>0,5 / 0,5</code>; батарея: <code>0,5 / 0,7</code>).
      </div>

      ${qn(t)}

      <details class="theory-card">
        <summary>Теория: Симплекс-метод (Линейное программирование)</summary>
        <div class="theory-body">
          <p><strong>Постановка:</strong> максимизировать линейную функцию <code>Z = cᵀx</code> при ограничениях <code>Ax + s = b</code>, <code>x, s ≥ 0</code>.</p>
          <ol class="compact-list">
            <li>Входящая переменная (столбец <code>k</code>) выбирается по наиболее отрицательному коэффициенту в индексной строке <code>Z</code>.</li>
            <li>Выходящая строка <code>r</code> определяется по минимальному отношению <code>bᵢ / aᵢₖ</code> среди строк с <code>aᵢₖ &gt; 0</code>.</li>
            <li>Ведущая строка делится на <code>a_{r,k}</code>, затем столбец <code>k</code> зануляется в остальных строках до отсутствия отрицательных оценок в <code>Z</code>.</li>
          </ol>
        </div>
      </details>
    </div>
  `}function tr(e){let t=e.dpSession.history;return t.length===0?``:`
    <div class="subcard">
      <div class="subcard-head">
        <strong>Рассчитанные вами значения Беллмана V_t(S)</strong>
        <span>Шагов: ${t.length}</span>
      </div>
      <div class="table-scroll">
        <table class="simplex-table">
          <thead><tr><th>Смена</th><th>Ключ состояния S</th><th>V_t(S)</th><th>Выбранное действие</th></tr></thead>
          <tbody>
            ${t.map(e=>`<tr>
                  <td>Смена ${e.stage+1}</td>
                  <td><code>${K(e.stateKey)}</code></td>
                  <td><strong>${e.submittedValue===null?`−∞`:e.submittedValue}</strong></td>
                  <td>${e.submittedActionKey?K(Wn[e.submittedActionKey]??e.submittedActionKey):`Нет допустимого (−∞)`}</td>
                </tr>`).join(``)}
          </tbody>
        </table>
      </div>
    </div>
  `}function nr(e,t,n){let{dpSession:r,state:i}=e,a=R(e),o=i.cable+(e.productionPlan?.cable??0),s=i.parts+(e.productionPlan?.parts??0),c=a.endurance,l=c?3:a.totalShifts,u=c?i.completedShifts+3:a.totalShifts,f=``;if(!e.dpSetupConfirmed)f=`
      <form data-station-form="dp-setup" class="station-form">
        <p class="form-instruction"><strong>Шаг 1 (Постановка ДП).</strong> Задайте горизонт и правило терминальной оценки <code>V_T(S)</code> после смены ${u}.</p>
        <label class="input-field">
          <span>Горизонт планирования</span>
          <select name="horizonRule">
            <option value="">— Выберите —</option>
            <option value="${c?`rolling`:`full-horizon`}">T = ${l} смены (обратная индукция)</option>
            <option value="one-shift">Только текущая смена (без учёта завтра)</option>
          </select>
        </label>
        <label class="input-field">
          <span>Терминальная оценка V_T(S)</span>
          <select name="terminalRule">
            <option value="">— Выберите —</option>
            ${c?`<option value="survival-reserves">Комфорт и резервы жизнеспособного посёлка, иначе −∞</option>`:`<option value="win-2q">2·C_жиз при выполнении цели победы, иначе −∞</option>`}
            <option value="always-zero">Всегда 0</option>
          </select>
        </label>
        <button type="submit" class="primary-button">Подтвердить постановку Беллмана</button>
      </form>
    `;else if(!r.complete&&r.rows[r.rowIndex]){let t=r.rows[r.rowIndex];f=`
      ${tr(e)}
      <div class="subcard">
        <div class="subcard-head">
          <strong>Строка ${r.rowIndex+1} / ${r.rows.length} (Смена ${t.stage+1})</strong>
          <span>Состояние <code>${K(t.stateKey)}</code></span>
        </div>
        <p class="muted-small">
          W = <b>${q(t.state.water)}</b> · F = <b>${q(t.state.fuel)}</b> · C = <b>${t.state.comfort}/5</b> ·
          Кабель = <b>${q(t.state.cable)}</b> · Детали = <b>${q(t.state.parts)}</b> ·
          Б1–Б2: <b>${t.state.assets.branchDamaged?`обрыв`:`цела`} (${t.state.assets.switches.branch?`ВКЛ`:`ВЫКЛ`})</b>
        </p>
        <div class="table-scroll">
          <table class="simplex-table">
            <thead>
              <tr>
                <th>Действие a</th>
                <th>Награда r</th>
                <th>Ключ след. состояния S'</th>
                <th>Параметры S'</th>
              </tr>
            </thead>
            <tbody>
              ${t.candidates.map(e=>`<tr>
                    <th>${K(Wn[e.actionKey]??e.actionKey)}</th>
                    <td>${e.reward}</td>
                    <td><code>${K(e.nextStateKey)}</code></td>
                    <td>W:${q(e.nextState.water)} · F:${q(e.nextState.fuel)} · C:${e.nextState.comfort} · Б1–Б2:${e.nextState.assets.branchDamaged?`обрыв`:`цела`}(${e.nextState.assets.switches.branch?`ВКЛ`:`ВЫКЛ`})</td>
                  </tr>`).join(``)}
            </tbody>
          </table>
        </div>
      </div>
      <form data-station-form="dp-row" class="station-form">
        <p class="form-instruction">
          <strong>Шаг 2 (Обратная индукция):</strong> Вычислите <code>V_t(S) = max [r + V_{t+1}(S')]</code>. Для пустых/отрицательных исходов используйте пустое поле или <code>-inf</code>.
        </p>
        ${J(`Значение V_t(S)`,`value`,``)}
        <label class="input-field">
          <span>Оптимальное действие</span>
          <select name="action">
            <option value="__choose__">— Выберите действие —</option>
            ${t.candidateActionKeys.map(e=>`<option value="${e}">${K(Wn[e]??e)}</option>`).join(``)}
            <option value="">Нет допустимого (все ветки дают −∞)</option>
          </select>
        </label>
        <div class="preview-actions">
          <button type="submit" class="primary-button">Записать строку Беллмана</button>
          <button type="button" class="secondary-button" data-game-action="skip-dp">Перейти к выбору проекта</button>
        </div>
      </form>
    `}else f=`
      ${tr(e)}
      <div class="subcard">
        <div class="subcard-head">
          <strong>Выбор проекта развития</strong>
          <span>На складе: ${q(o)} каб. / ${q(s)} дет.</span>
        </div>
        <div class="choice-cards">
          ${[...a.availableUpgrades,null].map(t=>{let n=t??`wait`,r=t?a.upgrades[t]:null,i=e.dpChoiceConfirmed&&e.recoveryAction===t,o=r?`${r.cableCost} каб., ${r.partsCost} дет.`:`без затрат`,s=r?`r = +${r.reward} · ${r.description}`:`резерв материалов`;return`<button type="button" class="choice-card${i?` is-selected`:``}" data-select-recovery="${n}">
                <strong>${Wn[n]??n}</strong>
                <small>Затраты: ${o}</small>
                <small>${K(s)}</small>
              </button>`}).join(``)}
        </div>
      </div>
    `;let m=e.dpChoiceConfirmed?e.recoveryAction:null,h=m!==null&&n===m,g=(c?a.events.map((e,t)=>t===0?e:p(e.shiftNumber-1,we(c.seed,e.shiftNumber-1))):a.events.slice(i.completedShifts)).map(e=>{let t=c&&e.shiftNumber>i.completedShifts+1&&d(e.shiftNumber);return`Смена ${e.shiftNumber}: ☀ ${q(e.solarBase,1)} / 💧 −${q(e.waterDemand,1)}${t?` / поставка F +${q(t.fuel)}, М +${t.metal}, К +${t.components}`:``}`}).join(` · `);return`
    <div class="station-workspace">
      ${Gn()}
      ${Kn(e,`dp`)}
      ${Jn(e)}
      <div class="lesson-context">
        <strong>Задача 04 · Штаб развития и прогноз погоды (T = ${l})</strong>
        <p><b>${g||`Финиш`}</b></p>
        ${c?`<p>Оценка на конце прогноза <code>V_T = 2·C_жиз + min(W, 3) + min(F, 1,5) + B</code>. Если посёлок погибает, <code>V_T = −∞</code>.</p>`:`<p>К финишу миссии подключите Б1–Б2 и удержите воду <code>W ≥ 1,5</code> и комфорт <code>C_жиз ≥ 3</code>.</p>`}
        <p>Доступно: <b>Ремонт Б1–Б2</b> (1,0 / 0,5), <b>Инвертор</b> (0,5 / 0,5, +0,5☀), <b>Батарея</b> (0,5 / 0,7, +1,0 емк.)${a.availableUpgrades.includes(`greenhouse`)?`, <b>Теплица</b> (0,6 / 0,5, +0,6 цех, +0,35💧)`:``}${a.availableUpgrades.includes(`purifier`)?`, <b>Водоочиститель</b> (0,5 / 0,8, +0,45💧, КПД насоса +0,25)`:``}.</p>
      </div>

      ${f}

      ${m===null?``:`<div class="subcard placement-callout">
              <div class="subcard-head">
                <strong>Строительная площадка 2D-карты</strong>
                <span>${h?`✓ Площадка отмечена на карте`:`Необязательно: разместить на карте`}</span>
              </div>
              <div class="preview-actions">
                <button type="button" class="secondary-button" data-start-placement="${m}">
                  ${h?`📍 Посмотреть площадку`:`📍 Разместить на площадке 2D-карты`}
                </button>
              </div>
            </div>`}

      ${qn(t)}

      <details class="theory-card">
        <summary>Теория: Динамическое программирование (уравнение Беллмана)</summary>
        <div class="theory-body">
          <p><strong>Уравнение Беллмана (обратная индукция):</strong></p>
          <p class="formula-line">V_t(S) = max_{a ∈ U(S)} [ r(S, a) + V_{t+1}(T(S, a)) ]</p>
          <ol class="compact-list">
            <li>Расчёт идёт с конца горизонта: сначала вычисляются значения для Смены 2 через <code>V_T(S')</code>, затем для Смены 1 с опорой на <code>V_1(S')</code>.</li>
            <li>Терминальная оценка <code>V_T(S)</code> равна <code>2·C_жиз</code> при выполнении условий победы (Б1–Б2 без обрыва и с включённым рубильником, <code>W ≥ 1,5</code>, <code>C_жиз ≥ 3</code>), иначе <code>−∞</code>.</li>
          </ol>
        </div>
      </details>
    </div>
  `}var rr={diesel:{title:`01 · Дизель-генератор и накопитель`,subtitle:`Метод ломаных (Пиявского–Шуберта)`},lagrange:{title:`02 · Энергосеть и подстанция`,subtitle:`Множители Лагранжа и условия ККТ`},simplex:{title:`03 · Производственный цех`,subtitle:`Симплекс-метод линейного программирования`},dp:{title:`04 · Штаб развития`,subtitle:`Динамическое программирование (уравнение Беллмана)`}};function ir(e,t,n={},r=null){if(!t)return``;let i=rr[t],a=n[t]??{kind:`accepted`,title:i.title,message:`Настройте параметры станции и при необходимости переходите к следующим шагам.`,revealsAnswer:!1},o=t===`diesel`?Zn(e,a):t===`lagrange`?Qn(e,a):t===`simplex`?er(e,a):nr(e,a,r);return`
    <div class="modal-backdrop" data-close-modal>
      <section class="modal-dialog panel" role="dialog" aria-modal="true" aria-label="${i.title}">
        <header class="modal-header">
          <div>
            <p class="eyebrow">${i.subtitle}</p>
            <h2>${i.title}</h2>
          </div>
          <button type="button" class="icon-close" data-close-modal aria-label="Закрыть окно">✕</button>
        </header>
        <div class="modal-body">
          ${o}
        </div>
      </section>
    </div>
  `}var ar=[{badge:`ШАГ 1 ИЗ 5 · ПУЛЬТ ДИСПЕТЧЕРА`,title:`Как устроен посёлок и управление временем`,lead:`Вы управляете автономной энергосетью сверху: ставьте игру на паузу, рассчитывайте решения и наблюдайте за жизнью посёлка.`,cards:[{title:`⏸ Пауза / 1x / 2x`,text:`Нажмите Пауза в верхней панели, чтобы спокойно решать формулы и таблицы. Режимы 1x и 2x запускают движение жителей и живое выполнение смены.`},{title:`🗺 Карта и клики по объектам`,text:`Перетаскивайте карту мышью или клавишами WASD, масштабируйте колесом. Клик по зданию или нижней панели 01–04 открывает нужный пульт; клик по опоре переключает рубильник.`},{title:`🌊 Волны и приоритеты вверху`,text:`Верхняя панель показывает активную волну обстановки (веса ККТ, солнце ☀, расход воды 💧), ресурсы (F, W, B), склад и состояние линии Б1–Б2.`}],tip:`Перед расчётом всегда проверьте текущую волну в верхней строке — условия меняются каждую смену.`},{badge:`ШАГ 2 ИЗ 5 · ЭНЕРГИЯ И СЕТЬ (01 → 02)`,title:`Дизель-генератор (01) и распределение по ККТ (02)`,lead:`Все расчёты вводятся вручную по сырым данным — автозаполнения и подсказок правильных чисел нет.`,cards:[{title:`01 · Дизель и батарея (Ломаные)`,text:`По формуле расхода 0,2 + 0,8x ≤ F выберите нагрузку x и режим батареи ΔB (>0 заряд, <0 разряд, 0 резерв). Это задаёт общий бюджет E = E_диз + E_солн − ΔB.`},{title:`02 · Энергосеть (Лагранж / ККТ)`,text:`Распределите бюджет E между жилым сектором (e_r), насосом (e_p) и цехом (e_w) с учётом текущих весов и лимитов линий. Можно идти пошагово или сразу ввести потоки.`},{title:`⚠ Осторожно с рубильником Б1–Б2!`,text:`В начале миссии ответвление к блокам Б1–Б2 оборвано. Не включайте его рубильник до завершения ремонта в 04 — иначе произойдёт короткое замыкание!`}],tip:`После ремонта ответвления Б1–Б2 не забудьте на следующей смене вручную включить его рубильник на схеме или на карте.`},{badge:`ШАГ 3 ИЗ 5 · ЦЕХ И СТРОЙКА (03 → 04)`,title:`Производство (03) и развитие посёлка (04)`,lead:`Энергия цеха e_w ограничивает выпуск материалов, а материалы тратятся на восстановление и расширение посёлка.`,cards:[{title:`03 · Производственный цех (Симплекс)`,text:`Из энергии цеха e_w, металла M и компонентов K выпустите кабель (c) и детали (p). Превышение ограничений заклинит станок и испортит сырьё.`},{title:`04 · Штаб развития (Беллман)`,text:`Выберите проект на ближайшие три смены. Ремонт Б1–Б2 возвращает тепло жилым блокам, инвертор даёт больше энергии, батарея увеличивает резерв, а теплица и водоочиститель пополняют запас воды.`},{title:`📍 Строительные площадки на карте`,text:`После выбора проекта в 04 можно нажать «Разместить на площадке» и кликнуть по подсвеченному слоту на 2D-карте — к объекту сразу протянутся провода.`}],tip:`Перед водным кризисом проверьте прогноз в штабе. Запасы и постройки переходят в следующую смену, а поставки пополняют топливо и сырьё.`},{badge:`ШАГ 4 ИЗ 5 · БЕЗ ЗАЩИТЫ ОТ ДУРАКА И ПОРОГ 78%`,title:`Физические последствия, порог выживания и Post-Mortem`,lead:`Интерфейс разрешает любые, даже заведомо провальные параметры — все ошибки проверяет физика игрового мира.`,cards:[{title:`💥 Реальные аварии и ремонт узлов`,text:`Перегрузка дизеля (>1) взорвёт генератор, превышение лимита линии сожжёт трансформатор на подстанции, а перегруз шины E вызовет блэкаут. Сгоревшие узлы можно починить (0,3 каб. + 0,3 дет.).`},{title:`🎯 Достаточно порога ~78%`,text:`Не нужно искать 100% идеальный оптимум: фоновый эталон сравнивает эффективность решений. При 78%+ посёлок переживает смену (возможен умеренный износ); ниже — системный сбой.`},{title:`⚡ Внезапные сбои и жёсткий дефицит`,text:`Перед запуском смены может прийти новая вводная (⚡). Пересчитайте станции с пометкой ↻. В кризис можно отключить цех, чтобы направить энергию в жильё и насосную.`}],tip:`После смены или аварии откроется экран Post-Mortem с процентом эффективности и точным разбором расхождений.`},{badge:`ШАГ 5 ИЗ 5 · БЫСТРЫЙ ЧЕК-ЛИСТ`,title:`Порядок действий на одну смену`,lead:`Держите этот короткий алгоритм перед глазами, когда откроете диспетчерский пульт.`,cards:[{title:`1. Осмотрите волну → 01 Дизель`,text:`Оцените интервал нагрузки по топливу F, введите рабочую нагрузку x и режим батареи ΔB.`},{title:`2. 02 Сеть → 03 Цех`,text:`Распределите бюджет E между Домами, Насосом и Цехом в пределах лимитов линий; затем задайте выпуск (c, p) под e_w.`},{title:`3. 04 Штаб → ▶ Запустить смену`,text:`Выберите постройку (в 1-й смене обычно Ремонт Б1–Б2) и нажмите «▶ Запустить смену» на нижней панели.`}],tip:`Сначала почините Б1–Б2 и подключите линию со следующей смены. После десятой смены продолжайте держать посёлок на ходу, пока хватает резервов.`}];function or(e,t){let n=Math.max(0,Math.min(ar.length-1,e)),r=ar[n],i=n===0,a=n===ar.length-1;return`
    <div class="modal-backdrop" data-close-modal>
      <section class="modal-dialog modal-tutorial panel" role="dialog" aria-modal="true" aria-label="Обучение диспетчера">
        <header class="modal-header">
          <div>
            <p class="eyebrow">${r.badge}</p>
            <h2>${r.title}</h2>
          </div>
          <button type="button" class="icon-close" data-tutorial-close aria-label="Закрыть обучение">✕</button>
        </header>

        <div class="modal-body">
          <div class="tutorial-tabs" role="tablist" aria-label="Шаги обучения">
            ${ar.map((e,t)=>`<button type="button" class="chip-button${t===n?` is-selected`:``}" data-tutorial-step="${t}">${t+1}. ${e.title.split(` `)[0]}</button>`).join(``)}
          </div>

          <p class="intro-copy">${r.lead}</p>

          <div class="tutorial-grid">
            ${r.cards.map(e=>`
              <div class="subcard">
                <strong>${e.title}</strong>
                <p class="muted-small">${e.text}</p>
              </div>
            `).join(``)}
          </div>

          <div class="feedback-box fb-ok">
            <div class="feedback-head"><strong>Совет диспетчеру</strong></div>
            <p>${r.tip}</p>
          </div>

          <div class="tutorial-footer">
            <button type="button" class="secondary-button" data-tutorial-prev ${i?`disabled`:``}>← Назад</button>
            <div class="tutorial-footer-right">
              ${a?t?`<button type="button" class="primary-button" data-tutorial-start>▶ Начать игру</button>`:`<button type="button" class="primary-button" data-tutorial-close>Понятно, к пульту ✓</button>`:`<button type="button" class="primary-button" data-tutorial-next>Далее →</button>`}
              ${t&&!a?`<button type="button" class="secondary-button" data-tutorial-start>Пропустить и начать ▶</button>`:``}
            </div>
          </div>
        </div>
      </section>
    </div>
  `}function sr(e,t=2){return e.toFixed(t).replace(`.`,`,`)}function cr(e){return e.replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]??e)}function lr(t,n,r,i,a,o=0){if(i===`start`)return``;let{state:s}=r,l=R(t),u=l.endurance?.shiftIndex??Math.min(s.completedShifts,(l.totalShifts??1)-1),f=p(u,l),m=u+(u%2==0?3:2),h=l.endurance&&d(m),_=g(s,l),v=C(s,l),y=gn(n),b=n.npcs.filter(e=>e.alive).length,x=Vt(),{sessionWave:S,surgeEvent:ee,surgeChecked:w}=t.waveState,te=re(s),T=[{id:`diesel`,label:`01 Дизель`,done:$e(t)!==null&&t.batteryConfirmed,stale:!!t.staleStations.diesel},{id:`lagrange`,label:`02 Сеть`,done:t.allocation!==null,stale:!!t.staleStations.lagrange},{id:`simplex`,label:`03 Цех`,done:t.productionPlan!==null,stale:!!t.staleStations.simplex},{id:`dp`,label:`04 Штаб развития`,done:t.dpChoiceConfirmed,stale:!!t.staleStations.dp}],ie=!s.assets.branchDamaged&&r.switches.branch&&r.switches.residential,E=n.selectedNpcId?n.npcs.find(e=>e.id===n.selectedNpcId)??null:null,ae=r.placingUpgrade;return`
    <div class="hud-top-stack">
      <header class="hud-top">
        <div class="hud-brand">
          <span class="brand-dot" aria-hidden="true"></span>
          <div>
            <strong>Последняя линия</strong>
            <small>Смена ${u+1}${l.endurance?` · ${c(u)}`:`/${l.totalShifts}`} · ${cr(S.title)}${ee?` + ⚡ ${cr(ee.title)}`:``}</small>
          </div>
        </div>

        <div class="hud-stocks" aria-label="Показатели посёлка">
          <span class="hud-pill is-warn" title="Приоритеты ККТ и погода/расход воды">
            <b>ККТ</b> ${l.lagrange.weights.join(`/`)} · <b>☀</b>+${sr(_)} <b>💧</b>−${sr(f.waterDemand)}
          </span>
          <span class="hud-pill ${s.assets.dieselDamaged||s.assets.batteryDamaged||s.water<=.01?`is-danger`:``}">
            <b>F</b> ${s.assets.dieselDamaged?`ВЗОРВАН`:sr(s.fuel)} · <b>W</b> ${sr(s.water)}${l.water.storageCapacity?`/${l.water.storageCapacity}`:``} · <b>B</b> ${s.assets.batteryDamaged?`ПРОБОЙ`:`${sr(s.batteryCharge)}/${sr(s.batteryCapacity,1)}`}
          </span>
          <span class="hud-pill">
            <b>Склад</b> М/К ${sr(s.metal,1)}/${sr(s.components,1)} · Каб/Дет ${sr(s.cable,1)}/${sr(s.parts,1)}
          </span>
          ${h?`<span class="hud-pill" title="До заполнения склада. Топливо +${sr(h.fuel)} · Металл +${h.metal} · Компоненты +${h.components}">Поставка · смена ${m}</span>`:``}
          <span class="hud-pill ${b<n.npcs.length?`is-danger`:s.comfort<3?`is-warn`:`is-ok`}">
            <b>Посёлок</b> Комф. ${s.comfort}/5 · ${b}/${n.npcs.length} (${y}%)
          </span>
          <span class="hud-pill ${s.assets.branchDamaged||n.blackout?`is-danger`:ie?`is-ok`:`is-warn`}">
            <b>Б1–Б2</b> ${s.assets.branchDamaged?`Обрыв`:ie?`ВКЛ`:`Выкл`}${n.blackout?` · БЛЭКАУТ`:``}
          </span>
        </div>

        <div class="hud-actions">
          <div class="time-controls" role="group" aria-label="Управление временем">
            <button type="button" class="hud-btn time-btn${a===0?` is-active`:``}" data-time-speed="0">⏸ Пауза</button>
            <button type="button" class="hud-btn time-btn${a===1?` is-active`:``}" data-time-speed="1">▶ 1x</button>
            <button type="button" class="hud-btn time-btn${a===2?` is-active`:``}" data-time-speed="2">⏩ 2x</button>
          </div>
          <button type="button" class="hud-btn" data-toggle-overview>${n.camera.overview?`🔍 Приблизить`:`🗺 Вся карта`}</button>
          <button type="button" class="hud-btn" data-open-tutorial>📘 Обучение</button>
          <button type="button" class="hud-btn" data-toggle-mute>${x?`🔇`:`🔊`}</button>
          ${t.history.length>0&&i!==`simulating`?`<button type="button" class="hud-btn" data-open-report>Отчёт</button>`:``}
          ${i===`playing`&&v.kind===`ongoing`&&!w&&Ce(l)?`<button type="button" class="hud-btn" data-trigger-surge>⚡ Новая вводная</button>`:``}
          <button type="button" class="hud-btn" data-restart-game>Заново</button>
          <button type="button" class="hud-btn" data-back-to-menu>Меню</button>
        </div>
      </header>
    </div>

    ${i===`simulating`?`<div class="hud-bottom">
            <div class="sim-banner">
              <strong>⚡ СМЕНА ${s.completedShifts+1} В РАБОТЕ · ${Math.min(100,Math.round(o*100))}%</strong>
              <span>Наблюдайте за реакцией оборудования и посёлка в реальном времени</span>
              <button type="button" class="primary-button" data-skip-simulation>Открыть разбор ▸</button>
            </div>
          </div>`:i===`playing`&&v.kind===`ongoing`?`
      <div class="hud-bottom">
        <div class="hud-tasks" aria-label="Станции оптимизации">
          ${T.map(e=>`<button type="button" class="task-pill${e.done&&!e.stale?` is-done`:``}" data-open-station="${e.id}">
                <span>${e.stale?`↻`:e.done?`✓`:`○`}</span> ${e.label}
              </button>`).join(``)}
          <button type="button" class="task-pill task-commit is-ready" data-launch-shift>
            ▶ Запустить смену ${s.completedShifts+1}
          </button>
        </div>
      </div>

      ${ae?`<div class="world-alert">
              <span>📍 Кликните по площадке на 2D-карте для установки: <b>${cr(l.upgrades[ae].name)}</b></span>
              <button type="button" class="secondary-button" data-cancel-placement>Отмена</button>
            </div>`:te.length>0?`<div class="world-alert">
                <span>🔧 Повреждены узлы (ремонт: ${sr(e.cable,1)} каб. + ${sr(e.parts,1)} дет.):</span>
                <div class="pill-row">
                  ${te.map(e=>`<button type="button" class="chip-button" data-repair-asset="${e}">Починить: ${cr(ne[e])}</button>`).join(``)}
                </div>
              </div>`:ee?`<div class="world-toast">
                  <strong>⚡ ${cr(ee.title)}:</strong> ${cr(ee.description)}
                </div>`:``}

      ${E?`<div class="villager-card">
              <div class="villager-card-head">
                <strong>${cr(E.name)}${E.alive?``:` (погиб/ла)`}</strong>
                <button type="button" class="icon-close" data-close-villager aria-label="Закрыть карточку">✕</button>
              </div>
              <div class="villager-bars">
                <span><b>Работа:</b> ${cr(E.jobTitle)}</span>
                <span><b>Состояние:</b> ${E.alive?cr({working:`Работает на участке`,resting:`Отдыхает в посёлке`,hauling:`Переносит материалы`,chilling:`Ждёт подключения света`}[E.activity]??E.activity):cr(E.causeOfDeath??`погиб в аварии`)}</span>
                <span><b>Настроение:</b> ${E.happiness}%</span>
                ${E.alive?`<span style="color:#e5cfa0;margin-top:4px;font-family:inherit;font-style:italic;">«${cr(E.rumor)}»</span>`:``}
              </div>
            </div>`:``}
    `:``}
  `}function ur(e,t,n,r,i={},a=null,o=!1,s=0,c=!1,l=0,u=!1,d=On,f=null){return c?Vn(l,u,d):o?or(s,n===`start`):n===`start`?Hn(f):n===`result`?Dn(e,t):n===`simulating`?``:ir(e,r,i,a)}function dr(e,t){return{x:e.x-t.x,y:e.y-t.y,z:e.z-t.z}}function fr(e,t){return{x:e.y*t.z-e.z*t.y,y:e.z*t.x-e.x*t.z,z:e.x*t.y-e.y*t.x}}function pr(e){let t=Math.hypot(e.x,e.y,e.z)||1;return{x:e.x/t,y:e.y/t,z:e.z/t}}function mr(e,t){return e.x*t.x+e.y*t.y+e.z*t.z}function hr(e,t){let n=Math.cos(t),r=Math.sin(t);return{x:e.x*n-e.z*r,y:e.y,z:e.x*r+e.z*n}}function gr(e,t,n,r,i,a,o,s,c=0){let l=i/2,u=o/2,d=n+a,f=[{x:t-l,y:n,z:r-u},{x:t+l,y:n,z:r-u},{x:t+l,y:d,z:r-u},{x:t-l,y:d,z:r-u},{x:t-l,y:n,z:r+u},{x:t+l,y:n,z:r+u},{x:t+l,y:d,z:r+u},{x:t-l,y:d,z:r+u}];for(let[t,n,r,i]of[[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7]])e.push({a:f[t],b:f[n],c:f[r],baseColor:s,emissive:c}),e.push({a:f[t],b:f[r],c:f[i],baseColor:s,emissive:c})}function _r(e,t,n,r,i,a,o,s,c=0){let l={x:t,y:n+a,z:r},u=[];for(let e=0;e<o;e+=1){let a=e/o*Math.PI*2+Math.PI/o;u.push({x:t+Math.cos(a)*i,y:n,z:r+Math.sin(a)*i})}for(let t=0;t<o;t+=1){let n=u[t],r=u[(t+1)%o];e.push({a:n,b:r,c:l,baseColor:s,emissive:c})}}function vr(e,t,n,r,i,a,o,s){let c={x:t,y:n+a,z:r},l={x:t,y:n-a,z:r},u=[];for(let e=0;e<4;e+=1){let a=o+e*Math.PI/2;u.push({x:t+Math.cos(a)*i,y:n,z:r+Math.sin(a)*i})}for(let t=0;t<4;t+=1){let n=u[t],r=u[(t+1)%4];e.push({a:n,b:r,c,baseColor:s,emissive:.48}),e.push({a:r,b:n,c:l,baseColor:s,emissive:.3})}}function yr(){let e=[],t=9.2,n=[];for(let e=0;e<=8;e+=1){let r=[];for(let n=0;n<=8;n+=1){let i=(n/8-.5)*2,a=(e/8-.5)*2,o=Math.hypot(i,a),s=Math.sin(i*2.1+.3)*Math.cos(a*2.1-.4)*.45+(o<.42?.25:0),c=o>.85?-(o-.85)*3.8:0;r.push({x:i*t,y:s+c,z:a*t})}n.push(r)}for(let t=0;t<8;t+=1)for(let r=0;r<8;r+=1){let i=n[t][r],a=n[t][r+1],o=n[t+1][r],s=n[t+1][r+1],c=(i.y+a.y+o.y+s.y)/4,l=c>.15?[86,114,72]:c>-.25?[64,88,60]:[49,68,54];e.push({a:i,b:a,c:s,baseColor:l}),e.push({a:i,b:s,c:o,baseColor:l})}let r={x:0,y:-4.8,z:0},i=[];for(let e=0;e<12;e+=1){let n=e/12*Math.PI*2,r=t*(e%2==0?1.15:1.02);i.push({x:Math.cos(n)*r,y:-.55,z:Math.sin(n)*r})}for(let t=0;t<12;t+=1){let n=i[t],a=i[(t+1)%12];e.push({a:n,b:a,c:r,baseColor:[56,52,46]})}return e}var br=yr(),xr=Array.from({length:64},(e,t)=>({x:(Math.sin(t*127.1)+1)*.5*W,y:(Math.sin(t*311.7)+1)*.5*532.8,r:.8+t%3*.6,phase:t*.9}));function Sr(e,t,n={x:0,y:0}){let r=e.createLinearGradient(0,0,0,740);r.addColorStop(0,`#0d1116`),r.addColorStop(.55,`#151d24`),r.addColorStop(1,`#191814`),e.fillStyle=r,e.fillRect(0,0,W,740);let i=W*.64,a=e.createRadialGradient(i,330,20,i,330,470);a.addColorStop(0,`rgba(226, 167, 67, 0.24)`),a.addColorStop(.45,`rgba(78, 134, 158, 0.10)`),a.addColorStop(1,`rgba(13, 17, 22, 0)`),e.fillStyle=a,e.fillRect(0,0,W,740);for(let n of xr)e.fillStyle=`rgba(244, 232, 206, ${(.35+.55*Math.sin(t*1.4+n.phase)).toFixed(2)})`,e.beginPath(),e.arc(n.x,n.y,n.r,0,Math.PI*2),e.fill();let o=[...br];gr(o,0,.1,0,2.8,1.8,2.8,[74,68,56]),_r(o,0,1.9,0,2.2,1.8,4,[212,156,66],.22),vr(o,0,4.7+Math.sin(t*2.2)*.25,0,.62,.95,t*1.15,[246,194,88]),gr(o,-4.4,0,-2,2.5,1.6,2.2,[104,82,62]),gr(o,-4.9,1.6,-2.2,.55,1.3,.55,[174,92,66]),_r(o,-4.2,1.6,-1.9,1.4,.85,4,[132,110,82]),gr(o,-3.5,0,3.8,2.1,1.3,1.8,[142,86,68]),_r(o,-3.5,1.3,3.8,1.5,.95,4,[186,114,78]),gr(o,-.6,0,4.4,2,1.25,1.8,[138,84,66]),_r(o,-.6,1.25,4.4,1.45,.9,4,[182,110,74]),gr(o,4.6,0,2.2,2.5,1.25,2.1,[54,98,122],.15),_r(o,4.6,1.25,2.2,1.65,.8,6,[88,154,182],.2),gr(o,3.8,0,-2.8,2.7,1.1,2,[68,118,76],.14),_r(o,3.8,1.1,-2.8,1.8,.9,4,[122,188,116],.22),gr(o,5.4,0,-4.8,.45,4.3,.45,[184,190,186]);let s={x:5.4,y:4.3,z:-4.5},c=t*2.1;for(let e=0;e<3;e+=1){let t=c+e*Math.PI*2/3,n={x:s.x+Math.cos(t)*2.2,y:s.y+Math.sin(t)*2.2,z:s.z+.15},r={x:s.x+Math.cos(t+.26)*.42,y:s.y+Math.sin(t+.26)*.42,z:s.z+.06};o.push({a:s,b:r,c:n,baseColor:[236,228,208],emissive:.22})}let l=[{pos:{x:Math.cos(t*.45)*6.4,y:3.4+Math.sin(t*1.4)*.3,z:Math.sin(t*.45)*6.4},color:[236,174,72]},{pos:{x:Math.cos(t*.45+1.57)*6.4,y:3.6+Math.cos(t*1.2)*.3,z:Math.sin(t*.45+1.57)*6.4},color:[96,182,212]},{pos:{x:Math.cos(t*.45+3.14)*6.4,y:3.3+Math.sin(t*1.5+1)*.3,z:Math.sin(t*.45+3.14)*6.4},color:[138,192,112]},{pos:{x:Math.cos(t*.45+4.71)*6.4,y:3.7+Math.cos(t*1.3+2)*.3,z:Math.sin(t*.45+4.71)*6.4},color:[224,118,92]}];for(let e=0;e<l.length;e+=1){let n=l[e];vr(o,n.pos.x,n.pos.y,n.pos.z,.4,.62,t*1.5+e,n.color)}let u=t*.16+n.x*.25,d=-.44+n.y*.06,f=pr({x:.55,y:.85,z:-.4}),p=Math.cos(d),m=Math.sin(d),h=e=>{let t=hr(e,u),n=t.y-8.4,r=t.z+20.5;return{x:t.x,y:n*p-r*m,z:n*m+r*p}},g=e=>({sx:i+e.x*780/e.z,sy:370-e.y*780/e.z}),_=[];for(let e of o){let t=h(e.a),n=h(e.b),r=h(e.c);if(t.z<2.2||n.z<2.2||r.z<2.2)continue;let i=g(t),a=g(n),o=g(r),s=pr(fr(dr(e.b,e.a),dr(e.c,e.a))),c=Math.max(.22,Math.abs(mr(s,f))*.85+.25),l=e.emissive??0,u=Math.min(1.28,c+l),d=Math.min(255,Math.round(e.baseColor[0]*u)),p=Math.min(255,Math.round(e.baseColor[1]*u)),m=Math.min(255,Math.round(e.baseColor[2]*u));_.push({ax:i.sx,ay:i.sy,bx:a.sx,by:a.sy,cx:o.sx,cy:o.sy,depth:(t.z+n.z+r.z)/3,fill:`rgb(${d}, ${p}, ${m})`,stroke:`rgba(${Math.min(255,d+24)}, ${Math.min(255,p+24)}, ${Math.min(255,m+24)}, 0.42)`})}_.sort((e,t)=>t.depth-e.depth);for(let t of _)e.beginPath(),e.moveTo(t.ax,t.ay),e.lineTo(t.bx,t.by),e.lineTo(t.cx,t.cy),e.closePath(),e.fillStyle=t.fill,e.fill(),e.strokeStyle=t.stroke,e.lineWidth=.7,e.stroke();let v=g(h({x:0,y:4.5,z:0}));for(let n=0;n<l.length;n+=1){let r=l[n],i=h(r.pos);if(i.z<2.2)continue;let a=g(i),[o,s,c]=r.color;e.save(),e.strokeStyle=`rgba(${o}, ${s}, ${c}, 0.55)`,e.lineWidth=2,e.beginPath(),e.moveTo(v.sx,v.sy),e.lineTo(a.sx,a.sy),e.stroke();let u=(t*.75+n*.25)%1,d=v.sx+(a.sx-v.sx)*u,f=v.sy+(a.sy-v.sy)*u;e.fillStyle=`rgb(${o}, ${s}, ${c})`,e.beginPath(),e.arc(d,f,3.6,0,Math.PI*2),e.fill(),e.restore()}}function Cr(e,t,n,r,i,a){e.beginPath(),e.roundRect(t,n,r,i,a)}function wr(e,t,n){let r=e.createLinearGradient(0,0,0,Yt);t>=2?(r.addColorStop(0,`#1c201b`),r.addColorStop(1,`#161915`)):(r.addColorStop(0,`#272d22`),r.addColorStop(1,`#1f241b`)),e.fillStyle=r,e.fillRect(0,0,Jt,Yt),e.fillStyle=`rgba(82, 95, 62, 0.2)`;for(let t=90;t<1500;t+=180)for(let n=80;n<Yt;n+=160)e.beginPath(),e.ellipse(t+n*7%45,n,64,34,.25,0,Math.PI*2),e.fill();e.fillStyle=`#4d463a`,e.beginPath(),e.moveTo(1560,0),e.bezierCurveTo(1525,380,1605,820,1545,Yt),e.lineTo(Jt,Yt),e.lineTo(Jt,0),e.closePath(),e.fill();let i=e.createLinearGradient(1565,0,Jt,0);i.addColorStop(0,`#24495c`),i.addColorStop(.5,`#2f5f75`),i.addColorStop(1,`#224354`),e.fillStyle=i,e.beginPath(),e.moveTo(1585,0),e.bezierCurveTo(1550,380,1630,820,1570,Yt),e.lineTo(Jt,Yt),e.lineTo(Jt,0),e.closePath(),e.fill(),e.strokeStyle=`rgba(182, 224, 240, 0.2)`,e.lineWidth=2;for(let t=0;t<10;t+=1){let r=1615+t%3*58,i=(t*130+n*42)%(Yt+80)-40;e.beginPath(),e.moveTo(r,i),e.lineTo(r-4,i+34),e.stroke()}e.lineCap=`round`,e.lineJoin=`round`;for(let t of rn){e.strokeStyle=`#3a352c`,e.lineWidth=54,e.beginPath(),e.moveTo(t[0].x,t[0].y);for(let n=1;n<t.length;n+=1)e.lineTo(t[n].x,t[n].y);e.stroke(),e.strokeStyle=`#4b4438`,e.lineWidth=40,e.stroke()}for(let t of on)e.fillStyle=`rgba(62, 95, 112, 0.42)`,e.beginPath(),e.ellipse(t.x,t.y,t.rx,t.ry,0,0,Math.PI*2),e.fill()}function Tr(e,t,n){for(let t of an)e.fillStyle=`rgba(0,0,0,0.34)`,e.beginPath(),e.ellipse(t.x+6,t.y+10,t.r*.95,t.r*.65,0,0,Math.PI*2),e.fill(),e.fillStyle=t.kind===`birch`?`#cfc8ba`:`#4a3829`,e.fillRect(t.x-3,t.y,6,12),e.fillStyle=t.kind===`birch`?`#456339`:`#263f26`,e.beginPath(),e.arc(t.x,t.y-2,t.r,0,Math.PI*2),e.fill(),e.fillStyle=t.kind===`birch`?`#5a7c48`:`#355432`,e.beginPath(),e.arc(t.x-5,t.y-6,t.r*.66,0,Math.PI*2),e.fill();for(let r of sn){if(t){let t=e.createRadialGradient(r.x,r.y,4,r.x,r.y,72+Math.sin(n*2)*3);t.addColorStop(0,`rgba(244, 188, 86, 0.36)`),t.addColorStop(1,`rgba(244, 188, 86, 0)`),e.fillStyle=t,e.beginPath(),e.arc(r.x,r.y,74,0,Math.PI*2),e.fill()}e.fillStyle=`#4d483e`,e.beginPath(),e.arc(r.x,r.y,5,0,Math.PI*2),e.fill(),e.fillStyle=t?`#ffd170`:`#3a3731`,e.beginPath(),e.arc(r.x,r.y,3,0,Math.PI*2),e.fill()}}function Er(e,t){let n=0,r=[];for(let t=0;t<e.length-1;t+=1){let i=Math.hypot(e[t+1].x-e[t].x,e[t+1].y-e[t].y);r.push(i),n+=i}let i=t*n;for(let t=0;t<r.length;t+=1){let n=r[t];if(i<=n||t===r.length-1){let r=n>0?i/n:0;return{x:e[t].x+(e[t+1].x-e[t].x)*r,y:e[t].y+(e[t+1].y-e[t].y)*r}}i-=n}return e[0]}function Dr(e,t,n){let{state:r,switches:i,batteryMode:a,allocation:o,overloaded:s}=t;for(let t of nn){let c=t.kind===`branch`&&r.assets.branchDamaged,l=t.kind===`residential`&&!i.residential||t.kind===`pump`&&!i.pump||t.kind===`workshop`&&!i.workshop||t.kind===`branch`&&(!i.branch||!i.residential||r.assets.branchDamaged);if(e.save(),e.lineCap=`round`,e.lineJoin=`round`,c){e.strokeStyle=`#d96245`,e.lineWidth=4,e.setLineDash([8,7]),e.beginPath(),e.moveTo(t.points[0].x,t.points[0].y);for(let n=1;n<t.points.length;n+=1)e.lineTo(t.points[n].x,t.points[n].y);e.stroke(),e.restore();continue}e.strokeStyle=`#14120f`,e.lineWidth=8,e.beginPath(),e.moveTo(t.points[0].x,t.points[0].y);for(let n=1;n<t.points.length;n+=1)e.lineTo(t.points[n].x,t.points[n].y);e.stroke();let u=s?`#e06d44`:`#d99d3b`,d=`#ffe8a3`;if(l?u=`#555046`:t.kind===`battery`&&(u=a===`charge`?`#81a862`:a===`discharge`?`#e69a3c`:`#787264`,d=a===`charge`?`#d9f0be`:`#ffe6ad`),e.strokeStyle=u,e.lineWidth=4,l&&e.setLineDash([5,6]),e.stroke(),e.restore(),!l&&(t.kind!==`battery`||a!==`reserve`)){let r=t.kind===`residential`?.25+o.residential*.08:t.kind===`pump`?.25+o.pump*.08:t.kind===`workshop`?.25+o.workshop*.08:.42,i=t.kind===`battery`&&a===`charge`;for(let a=0;a<3;a+=1){let o=(n*r+a/3)%1;i&&(o=1-o);let s=Er(t.points,o);e.fillStyle=d,e.beginPath(),e.arc(s.x,s.y,4,0,Math.PI*2),e.fill()}}}}function Or(e,t,n){for(let r of en){let i=r.id===`branch`&&t.state.assets.branchDamaged,a=!i&&t.switches[r.id],o=n.hoveredPoleId===r.id;e.fillStyle=`#24211b`,e.strokeStyle=o?`#f5c25b`:i?`#d96245`:a?`#84ab67`:`#706a5d`,e.lineWidth=o?3.2:2,e.beginPath(),e.arc(r.x,r.y,17,0,Math.PI*2),e.fill(),e.stroke(),e.strokeStyle=i?`#ff9885`:a?`#f5d78e`:`#a89e8c`,e.lineWidth=3,e.beginPath(),e.moveTo(r.x-6,r.y+4),e.lineTo(r.x+(a?7:-2),r.y-(a?6:8)),e.stroke();let s=i?`ОБРЫВ`:a?`ВКЛ`:`ВЫКЛ`;e.fillStyle=`rgba(23, 22, 19, 0.92)`,Cr(e,r.x-21,r.y+19,42,15,4),e.fill(),e.fillStyle=i?`#ffc2b5`:a?`#e3f2d5`:`#c4baaa`,e.font=`bold 9px monospace`,e.textAlign=`center`,e.fillText(s,r.x,r.y+30)}}function kr(e,t,n,r){let{state:i,switches:a,batteryMode:o,craftProgress:s,allocation:c,overloaded:l,dieselLoad:u}=n,d=t.x-t.w/2,f=t.y-t.h/2,p=t.station!==null&&r.hoveredZoneId===t.id;e.fillStyle=`rgba(18, 16, 12, 0.48)`,Cr(e,d-6,f-4,t.w+14,t.h+16,12),e.fill();let m=`#635a4a`,h=`#353129`,_=``,v=`#e8dfc8`;if(t.id===`diesel`){let e=r.faultZones.diesel;i.assets.dieselDamaged||e===`fire`||e===`broken`?(m=`#e85438`,h=`#4a221c`,_=i.assets.dieselDamaged?`ВЗОРВАН`:`ПЕРЕГРЕВ!`,v=`#ffb8a6`):(m=i.fuel>.01?`#88ab6e`:`#d96245`,h=`#40392e`,_=i.fuel>.01?`x=${u.toFixed(2)} · 01 Ломаные`:`НЕТ ТОПЛИВА`)}else if(t.id===`solar`)m=`#6990a3`,h=`#2b3338`,_=`+${(n.solarEnergy??g(i)).toFixed(2)}${i.assets.inverterUpgraded?` инв+`:``}`;else if(t.id===`battery`)i.assets.batteryDamaged||r.faultZones.battery?(m=`#e85438`,h=`#47241d`,_=`ПРОБОЙ БАТАРЕИ`,v=`#ffb8a6`):(m=o===`charge`?`#84ab67`:o===`discharge`?`#e2a743`:`#6e6858`,h=`#323029`,_=`${i.batteryCharge.toFixed(2)}/${i.batteryCapacity.toFixed(1)}`);else if(t.id===`canteen`)m=`#6b6254`,h=`#473729`,_=`Жилая зона`,v=`#c8bea8`;else if(t.id===`substation`){let e=l||r.blackout||i.assets.substationDamaged||!!r.faultZones.substation;m=e?`#e86343`:`#d99d3b`,h=e?`#45241e`:`#38342b`,_=r.blackout?`БЛЭКАУТ!`:r.faultZones.substation===`fire`?`ТРАНСФОРМАТОР ГОРИТ!`:i.assets.substationDamaged?`ШИНА ПОВРЕЖДЕНА`:l?`ПЕРЕГРУЗКА!`:`02 ККТ · Подстанция`,e&&(v=`#ffb8a6`)}else if(t.id===`residential`){let e=c.residential,t=a.residential&&!r.blackout,n=i.assets.residentialDamaged;m=n?`#e85438`:t?e<3?`#d99d3b`:`#84ab67`:`#635e54`,h=n?`#45241e`:t?`#3a4031`:`#2b2823`,_=r.blackout?`ОБЕСТОЧЕНО`:n?`ТРАНСФОРМ. СГОРЕЛ`:t?`Свет ${e.toFixed(2)} кВт`:`Отключён`,v=n||!t?`#ffbeb0`:e<3?`#f5cf87`:`#d5ebc4`}else if(t.id===`pump`){let e=a.pump&&!i.assets.pumpDamaged&&!r.blackout;i.assets.pumpDamaged||r.faultZones.pump===`broken`?(m=`#e85438`,h=`#45241e`,_=`НАСОС СГОРЕЛ`,v=`#ffb8a6`):(m=e?`#5e93a8`:`#635e54`,h=`#2a373d`,_=e?`Вода ${i.water.toFixed(2)}`:`Насос остановлен`)}else if(t.id===`workshop`){let e=a.workshop&&!i.assets.workshopDamaged&&!r.blackout;i.assets.workshopDamaged||r.faultZones.workshop?(m=`#e85438`,h=`#45241e`,_=`СТАНОК СЛОМАН`,v=`#ffb8a6`):(m=e?s===null?`#d99d3b`:`#84ab67`:`#635e54`,h=`#3b3229`,_=e?s===null?`03 Симплекс`:`План задан · 03`:`Остановлена`)}else if(t.id===`blocks`){let e=i.assets.branchDamaged,t=r.faultZones.blocks===`short`,n=!e&&!r.blackout&&a.branch&&a.residential&&c.residential>=3;m=t||e?`#d45c43`:n?`#84ab67`:`#d99d3b`,h=t||e?`#422722`:n?`#3a4031`:`#3d3323`,_=t?`КОРОТКОЕ ЗАМЫКАНИЕ`:e?`ОБРЫВ ЛИНИИ`:r.blackout?`БЛЭКАУТ`:n?`Свет есть!`:`Рубильник выкл`,v=t||e||r.blackout?`#ffbeb0`:n?`#d5ebc4`:`#f5cf87`}else t.id===`depot`&&(m=i.cable>=1&&i.parts>=.5?`#84ab67`:`#786e5c`,h=`#383229`,_=`04 Беллман · К:${i.cable.toFixed(1)} Д:${i.parts.toFixed(1)}`);if(e.fillStyle=`#1f1c17`,Cr(e,d,f+6,t.w,t.h,8),e.fill(),e.fillStyle=h,e.strokeStyle=p?`#ffd67e`:m,e.lineWidth=p?3.5:2.2,Cr(e,d,f,t.w,t.h-6,8),e.fill(),e.stroke(),t.id===`diesel`)e.fillStyle=`#5c4d3c`,e.fillRect(d+14,f+14,70,50),e.fillStyle=`#a84434`,e.beginPath(),e.arc(d+30,f+76,8,0,Math.PI*2),e.arc(d+48,f+76,8,0,Math.PI*2),e.fill(),e.save(),e.translate(d+128,f+40),e.rotate(r.time*(1.5+u*6)),e.strokeStyle=`#e2a743`,e.lineWidth=3.5,e.beginPath(),e.arc(0,0,18,0,Math.PI*2),e.moveTo(-18,0),e.lineTo(18,0),e.moveTo(0,-18),e.lineTo(0,18),e.stroke(),e.restore();else if(t.id===`solar`)for(let t=0;t<2;t+=1)for(let n=0;n<3;n+=1)e.fillStyle=`#2d5166`,e.strokeStyle=`#85b2c9`,e.lineWidth=1.2,e.fillRect(d+18+n*50,f+14+t*32,42,24),e.strokeRect(d+18+n*50,f+14+t*32,42,24);else if(t.id===`battery`){let t=Math.max(0,Math.min(1,i.batteryCharge/i.batteryCapacity));e.fillStyle=`#191814`,e.fillRect(d+22,f+22,120,34),e.fillStyle=o===`charge`?`#84ab67`:`#e2a743`,e.fillRect(d+25,f+25,114*t,28),e.strokeStyle=`#786e5c`,e.strokeRect(d+22,f+22,120,34)}else if(t.id===`canteen`)e.fillStyle=`#8a5c3b`,e.fillRect(d+18,f+18,40,26),e.fillRect(d+108,f+18,40,26),e.fillStyle=`#4d453a`,e.beginPath(),e.arc(d+83,f+31,15,0,Math.PI*2),e.fill(),e.fillStyle=`#e3843b`,e.beginPath(),e.arc(d+83,f+31,9,0,Math.PI*2),e.fill();else if(t.id===`substation`)for(let t=0;t<3;t+=1)e.fillStyle=`#4a4337`,e.beginPath(),e.arc(d+42+t*45,f+46,17,0,Math.PI*2),e.fill(),e.strokeStyle=l?`#ff7755`:`#e2a743`,e.lineWidth=2.2,e.stroke();else if(t.id===`residential`||t.id===`blocks`){let n=!r.blackout&&(t.id===`residential`?a.residential&&c.residential>=2.5:!i.assets.branchDamaged&&a.branch&&a.residential);for(let t=0;t<2;t+=1){let r=d+18+t*80,i=f+14;e.fillStyle=n?`#8a4b38`:`#403a34`,Cr(e,r,i,68,52,5),e.fill(),e.fillStyle=n?`#ffd578`:`#1c1a17`,e.fillRect(r+12,i+32,16,14),e.fillRect(r+40,i+32,16,14)}}else if(t.id===`pump`){let t=Math.max(0,Math.min(1,i.water/5));e.fillStyle=`#192024`,e.beginPath(),e.arc(d+52,f+44,24,0,Math.PI*2),e.fill(),e.fillStyle=`#4d8ea8`,e.beginPath(),e.arc(d+52,f+44,21*t,0,Math.PI*2),e.fill(),e.save(),e.translate(d+120,f+44),e.rotate(a.pump?r.time*4.5:0),e.strokeStyle=`#8bc3d9`,e.lineWidth=3.5,e.beginPath(),e.moveTo(-16,0),e.lineTo(16,0),e.moveTo(0,-16),e.lineTo(0,16),e.stroke(),e.restore()}else t.id===`workshop`?(e.fillStyle=`#5c4a38`,e.fillRect(d+22,f+20,82,38),e.fillStyle=`#d99d3b`,e.beginPath(),e.arc(d+138,f+39,17,0,Math.PI*2),e.fill(),e.fillStyle=`#2b241c`,e.beginPath(),e.arc(d+138,f+39,7,0,Math.PI*2),e.fill(),s!==null&&(e.fillStyle=`#191713`,e.fillRect(d+22,f-14,t.w-44,8),e.fillStyle=`#e2a743`,e.fillRect(d+22,f-14,(t.w-44)*Math.min(1,s),8))):t.id===`depot`&&(e.fillStyle=`#85663f`,e.fillRect(d+20,f+18,36,32),e.fillRect(d+64,f+22,36,28),e.fillStyle=`#5f705b`,e.fillRect(d+108,f+18,42,32));e.fillStyle=`rgba(22, 20, 16, 0.88)`,Cr(e,t.x-t.w/2+6,f+t.h-36,t.w-12,30,5),e.fill(),e.fillStyle=`#f4eee2`,e.font=`bold 12px sans-serif`,e.textAlign=`center`,e.fillText(t.title,t.x,f+t.h-21),e.fillStyle=v,e.font=`bold 10px monospace`,e.fillText(_,t.x,f+t.h-9)}function Ar(e,t,n){let{x:r,y:i,facing:a,walkCycle:o,color:s,hatColor:c,hairColor:l,name:u,carryItem:d,happiness:f,alive:p}=t;if(!p){e.save(),e.fillStyle=`rgba(0,0,0,0.45)`,e.beginPath(),e.ellipse(r,i+6,18,8,0,0,Math.PI*2),e.fill(),e.fillStyle=`#5a544d`,Cr(e,r-14,i-3,24,12,5),e.fill(),e.fillStyle=`#c9b59d`,e.beginPath(),e.arc(r-14,i+3,5.5,0,Math.PI*2),e.fill(),e.strokeStyle=`#e85438`,e.lineWidth=2.4,e.beginPath(),e.moveTo(r-5,i-16),e.lineTo(r+5,i-6),e.moveTo(r+5,i-16),e.lineTo(r-5,i-6),e.stroke(),e.fillStyle=`#ffcabf`,e.font=`bold 10px sans-serif`,e.textAlign=`center`,e.fillText(`✝ ${u}`,r,i-22),e.restore();return}let m=Math.abs(Math.sin(o))*2.5,h=Math.sin(o)*5,g=Math.cos(o)*4;e.fillStyle=`rgba(0,0,0,0.42)`,e.beginPath(),e.ellipse(r,i+16,13,6,0,0,Math.PI*2),e.fill(),n&&(e.strokeStyle=`rgba(226, 167, 67, 0.9)`,e.lineWidth=2,e.beginPath(),e.ellipse(r,i+16,18,8,0,0,Math.PI*2),e.stroke()),e.fillStyle=`#1b1814`,e.beginPath(),e.arc(r-4.5+h*.45,i+13,3.8,0,Math.PI*2),e.arc(r+4.5-h*.45,i+13,3.8,0,Math.PI*2),e.fill(),e.fillStyle=s,Cr(e,r-9,i-5-m,18,16,6),e.fill(),e.fillStyle=s,e.beginPath(),e.arc(r-10,i+1-m+g*.4,3.5,0,Math.PI*2),e.arc(r+10,i+1-m-g*.4,3.5,0,Math.PI*2),e.fill(),d===`crate`?(e.fillStyle=`#b08448`,e.fillRect(r+8,i-4-m,10,10)):d===`bucket`?(e.fillStyle=`#5ea4bf`,e.beginPath(),e.arc(r+11,i+3-m,4.5,0,Math.PI*2),e.fill()):d===`wrench`&&(e.strokeStyle=`#d5d0c4`,e.lineWidth=2.5,e.beginPath(),e.moveTo(r+9,i+2-m),e.lineTo(r+16,i-4-m),e.stroke()),e.fillStyle=`#ecd0b0`,e.beginPath(),e.arc(r,i-10-m,6.8,0,Math.PI*2),e.fill(),e.fillStyle=l,e.beginPath(),e.arc(r-Math.cos(a)*2,i-12-m,5.8,0,Math.PI*2),e.fill(),e.fillStyle=c,e.beginPath(),e.ellipse(r+Math.cos(a)*1.5,i-14-m,7.6,5.2,0,0,Math.PI*2),e.fill();let _=f>=70?` 😊`:f<45?` ⚠`:``;e.fillStyle=`rgba(244, 236, 222, 0.92)`,e.font=`10px sans-serif`,e.textAlign=`center`,e.fillText(u+_,r,i-24-m)}function jr(e,t){if(!t.bubbleText)return;e.font=`11px sans-serif`;let n=e.measureText(t.bubbleText).width+14,r=t.x-n/2,i=t.y-54;e.fillStyle=`rgba(27, 25, 21, 0.94)`,e.strokeStyle=`#7a6d56`,e.lineWidth=1.2,Cr(e,r,i,n,20,6),e.fill(),e.stroke(),e.fillStyle=`#f4eee2`,e.textAlign=`center`,e.fillText(t.bubbleText,t.x,i+13.5)}function Mr(e,t){for(let n of t.callouts)e.globalAlpha=Math.max(0,1-n.life/n.maxLife),e.fillStyle=n.color,e.font=`bold 13px sans-serif`,e.textAlign=`center`,e.fillText(n.text,n.x,n.y);e.globalAlpha=1}function Nr(e,t){let{assets:n}=t.state;return e.id===`repair`?!n.branchDamaged:e.id===`inverter`?n.inverterUpgraded:e.id===`battery`?n.batteryExpanded:e.id===`greenhouse`?n.greenhouseBuilt:n.purifierBuilt}function Pr(e,t,n){for(let r of tn){let i=Nr(r,t),a=!i&&t.placedUpgrade===r.id,o=!i&&t.placingUpgrade===r.id,s=n.hoveredSlotId===r.id,c=r.x-r.w/2,l=r.y-r.h/2;if(i||a){e.save(),e.lineCap=`round`,e.strokeStyle=`#14120f`,e.lineWidth=7,e.beginPath(),e.moveTo(r.cablePoints[0].x,r.cablePoints[0].y);for(let t=1;t<r.cablePoints.length;t+=1)e.lineTo(r.cablePoints[t].x,r.cablePoints[t].y);e.stroke(),e.strokeStyle=i?`#84ab67`:`#e2a743`,e.lineWidth=3.5,e.stroke(),e.restore();let t=Er(r.cablePoints,n.time*.65%1);if(e.fillStyle=i?`#d9f0be`:`#ffe8a3`,e.beginPath(),e.arc(t.x,t.y,3.5,0,Math.PI*2),e.fill(),e.fillStyle=i?`#263322`:`#382f1f`,e.strokeStyle=i?`#84ab67`:`#e2a743`,e.lineWidth=2.4,Cr(e,c,l,r.w,r.h,7),e.fill(),e.stroke(),r.id===`inverter`)for(let t=0;t<3;t+=1)e.fillStyle=`#33617a`,e.strokeStyle=`#95c8e0`,e.lineWidth=1.2,e.fillRect(c+14+t*36,l+10,28,22),e.strokeRect(c+14+t*36,l+10,28,22);else if(r.id===`battery`)for(let t=0;t<4;t+=1)e.fillStyle=i?`#7ca85f`:`#d99d3b`,e.fillRect(c+16+t*26,l+12,18,20);else if(r.id===`greenhouse`){e.fillStyle=i?`#2e5734`:`#3a452b`,e.strokeStyle=`#95d18c`,e.lineWidth=1.5,Cr(e,c+14,l+8,r.w-28,28,4),e.fill(),e.stroke(),e.fillStyle=`#8fd47e`;for(let t=0;t<3;t+=1)e.fillRect(c+24+t*32,l+16,18,12)}else if(r.id===`purifier`){e.fillStyle=`#264e66`,e.strokeStyle=`#8bc5e0`,e.lineWidth=1.6;for(let t=0;t<2;t+=1)e.beginPath(),e.arc(c+42+t*50,l+22,13,0,Math.PI*2),e.fill(),e.stroke()}else e.strokeStyle=`#d9c298`,e.lineWidth=2.4,e.beginPath(),e.moveTo(r.x-24,l+32),e.lineTo(r.x,l+10),e.lineTo(r.x+24,l+32),e.moveTo(r.x-16,l+22),e.lineTo(r.x+16,l+22),e.stroke();e.fillStyle=`rgba(20, 19, 16, 0.9)`,Cr(e,c+5,l+r.h-24,r.w-10,20,4),e.fill(),e.fillStyle=i?`#d5ebc4`:`#fae0aa`,e.font=`bold 9px monospace`,e.textAlign=`center`,e.fillText(i?`✓ ${r.shortLabel}`:`✓ Смена 2: ${r.shortLabel}`,r.x,l+r.h-11)}else e.save(),o&&(e.fillStyle=`rgba(226, 167, 67, ${.14+(.55+.45*Math.sin(n.time*7))*.14})`,Cr(e,c-6,l-6,r.w+12,r.h+12,10),e.fill()),e.fillStyle=o?`rgba(48, 38, 20, 0.88)`:`rgba(28, 26, 22, 0.72)`,e.strokeStyle=o?`#ffd266`:s?`#d9b46c`:`#6b6252`,e.lineWidth=o?2.8:1.6,e.setLineDash(o?[7,4]:[5,5]),Cr(e,c,l,r.w,r.h,7),e.fill(),e.stroke(),e.restore(),e.fillStyle=o?`#ffe39c`:`#a69c88`,e.font=`bold 10px sans-serif`,e.textAlign=`center`,e.fillText(o?`📍 КЛИК: ПОСТАВИТЬ`:`Стройплощадка`,r.x,r.y-3),e.font=`bold 9px monospace`,e.fillStyle=o?`#fff1c7`:`#877e6d`,e.fillText(r.shortLabel,r.x,r.y+13)}}function Fr(e,t,n){let r=W-162-14,i=162/Jt,a=108/Yt;e.save(),e.fillStyle=`rgba(20, 19, 16, 0.88)`,e.strokeStyle=`#4d4639`,e.lineWidth=1.5,Cr(e,r,568,162,108,7),e.fill(),e.stroke(),e.fillStyle=`#264e62`,e.fillRect(r+1570*i,570,225*i,104);for(let t of $t)e.fillStyle=t.id===`blocks`&&n.state.assets.branchDamaged?`#d45c43`:t.station===null?`#5e5648`:`#8a7e68`,e.fillRect(r+(t.x-t.w/2)*i,568+(t.y-t.h/2)*a,t.w*i,t.h*a);for(let t of tn){let o=Nr(t,n),s=!o&&n.placedUpgrade===t.id,c=!o&&n.placingUpgrade===t.id;e.fillStyle=o?`#84ab67`:s||c?`#e2a743`:`#4b4539`,e.fillRect(r+(t.x-t.w/2)*i,568+(t.y-t.h/2)*a,t.w*i,t.h*a)}for(let n of t.npcs)e.fillStyle=`#a3c987`,e.beginPath(),e.arc(r+n.x*i,568+n.y*a,2,0,Math.PI*2),e.fill();let o=Math.max(0,t.camera.x),s=Math.max(0,t.camera.y),c=Math.min(Jt-o,W/t.camera.zoom),l=Math.min(Yt-s,740/t.camera.zoom);e.strokeStyle=`rgba(244, 238, 226, 0.65)`,e.lineWidth=1.2,e.strokeRect(r+o*i,568+s*a,c*i,l*a),e.restore()}function Ir(e,t,n){let r=p(Math.min(n.state.completedShifts,1)),{allocation:i,switches:a}=n,o=!t.blackout&&a.residential&&i.residential>=2.5;e.save(),e.clearRect(0,0,W,740),e.fillStyle=`#141310`,e.fillRect(0,0,W,740);let s=t.screenShake>0?(Math.random()-.5)*t.screenShake:0,c=t.screenShake>0?(Math.random()-.5)*t.screenShake:0;e.scale(t.camera.zoom,t.camera.zoom),e.translate(-t.camera.x+s,-t.camera.y+c),wr(e,r.shiftNumber,t.time),Dr(e,n,t.time),Tr(e,o,t.time),Pr(e,n,t),Or(e,n,t);for(let r of $t)kr(e,r,n,t);let l=[...t.npcs].sort((e,t)=>e.y-t.y);for(let n of l)Ar(e,n,t.selectedNpcId===n.id),jr(e,n);for(let n of t.particles)e.globalAlpha=Math.max(0,1-n.life/n.maxLife),e.fillStyle=n.color,n.kind===`rain`?(e.strokeStyle=n.color,e.lineWidth=1.4,e.beginPath(),e.moveTo(n.x,n.y),e.lineTo(n.x-4,n.y+12),e.stroke()):n.kind===`ripple`?(e.strokeStyle=n.color,e.lineWidth=1.5,e.beginPath(),e.moveTo(n.x-6,n.y),e.lineTo(n.x+6,n.y),e.stroke()):(e.beginPath(),e.arc(n.x,n.y,n.size,0,Math.PI*2),e.fill());e.globalAlpha=1,Mr(e,t),e.restore(),e.fillStyle=`rgba(10, 14, 18, ${t.blackout?.42:r.shiftNumber>=2?.2:.08})`,e.fillRect(0,0,W,740),t.lightningAlpha>.01&&(e.fillStyle=`rgba(228, 240, 255, ${t.lightningAlpha})`,e.fillRect(0,0,W,740)),Fr(e,t,n)}function Lr(e,t=null,n=null,r=null){let i=R(e),a=$e(e)??0,o=g(e.state,i),s=e.batteryDelta>.01?`charge`:e.batteryDelta<-.01?`discharge`:`reserve`,c=et(e),l=e.allocation?{...e.allocation}:{residential:0,pump:0,workshop:0},u=l.residential+l.pump+l.workshop;return{state:e.state,switches:e.switches,dieselLoad:a,solarEnergy:o,batteryMode:s,pressureLambda:1,allocation:l,overloaded:u>c+.01,craftProgress:t,placingUpgrade:n,placedUpgrade:r}}var Rr=document.querySelector(`#app`);if(!Rr)throw Error(`Не найден корневой элемент #app.`);Rr.innerHTML=`
  <div class="game-viewport">
    <canvas id="village-canvas" width="${W}" height="740" aria-label="Последняя линия 2D"></canvas>
    <div id="hud-layer"></div>
    <div id="overlay-layer"></div>
  </div>
`;var zr=document.querySelector(`#village-canvas`),Br=zr.getContext(`2d`),Vr=document.querySelector(`#hud-layer`),Hr=document.querySelector(`#overlay-layer`),Ur=null;try{Ur=At(window.localStorage)}catch{}var Y=Ur??nt(),X=un(),Z=`start`,Q=null,Wr=!1,Gr=0,Kr=!1,qr=0,Jr={...On},Yr=1,Xr=0,Zr=null,Qr=null,$r=null,ei=!1,ti=0,ni=``,ri=``,ii={x:0,y:0},ai={},oi={keys:new Set};function si(){return Y.productionPlan===null?null:Xr}function ci(e=Y.activeStation){ai[e]=Y.lastFeedback}function li(){if(Z===`simulating`&&$r){let e=$r,t=Math.min(1,e.elapsed/e.duration),n=e.prepared.result.nextState??Y.state,r=(e,n)=>e+(n-e)*t,i=e.prepared.decisions;return{state:{...Y.state,fuel:r(Y.state.fuel,n.fuel),water:r(Y.state.water,n.water),batteryCharge:r(Y.state.batteryCharge,n.batteryCharge),comfort:Math.round(r(Y.state.comfort,n.comfort)),assets:{...Y.state.assets,dieselDamaged:e.dieselDamaged,batteryDamaged:e.batteryDamaged,pumpDamaged:e.pumpDamaged,workshopDamaged:e.workshopDamaged,residentialDamaged:e.residentialDamaged,substationDamaged:e.substationDamaged,switches:{...i.switches,branch:!e.branchShorted&&i.switches.branch}}},switches:{...i.switches,branch:!e.branchShorted&&i.switches.branch},dieselLoad:i.dieselLoad,solarEnergy:e.prepared.result.solarEnergy,batteryMode:i.batteryDelta>.01?`charge`:i.batteryDelta<-.01?`discharge`:`reserve`,pressureLambda:1,allocation:i.energy,overloaded:i.energy.residential+i.energy.pump+i.energy.workshop>e.prepared.result.energyBudget+.01,craftProgress:i.production.cable+i.production.parts>0?t:null,placingUpgrade:null,placedUpgrade:Qr}}return Lr(Y,si(),Zr,Qr)}function ui(){return $r?Math.min(1,$r.elapsed/$r.duration):0}function di(e){e!==ni&&(ni=e,Vr.innerHTML=e)}function fi(e){e!==ri&&(ri=e,Hr.innerHTML=e)}function $(){let e=li();Ni=0,di(lr(Y,X,e,Z,Yr,ui())),fi(ur(Y,X,Z,Q,ai,Qr,Wr,Gr,Kr,qr,!!document.fullscreenElement,Jr,Ur?.state.completedShifts??null))}function pi(e,t){let n=$t.find(t=>t.id===e.zoneId),r=e.zoneId===`blocks`?en.find(e=>e.id===`branch`):null,i=n?.x??r?.x??800,a=n?.y??r?.y??550;if(e.severity===`fatal`?(qt(),_n(X,i,a,`explosion`),X.faultZones[e.zoneId]=`fire`,vn(X,i,a-48,e.title,`#ff9985`)):e.severity===`accident`?(e.title.includes(`КЗ`)||e.title.includes(`Пробой`)?(Gt(),_n(X,r?.x??i,r?.y??a,`short`),X.faultZones[e.zoneId]=`short`):(qt(),_n(X,i,a,`fire`),X.faultZones[e.zoneId]=e.zoneId===`pump`||e.zoneId===`workshop`?`broken`:`fire`),vn(X,i,a-42,e.title,`#ffbe80`)):e.severity===`warn`?(Gt(),X.faultZones[e.zoneId]=`overheat`,vn(X,i,a-36,e.title,`#f5cf87`)):(Kt(),vn(X,i,a-36,e.title,`#d5ebc4`)),e.title.includes(`трансформатор`)||e.title.includes(`Перегрузка линии`)){X.faultZones.substation=`fire`;let e=$t.find(e=>e.id===`substation`);e&&_n(X,e.x,e.y,`fire`)}if(e.zoneId===`diesel`&&(e.severity===`fatal`||e.title.includes(`взрыв`))&&(t.dieselDamaged=!0),e.zoneId===`battery`&&e.severity===`accident`&&(t.batteryDamaged=!0),e.zoneId===`pump`&&e.title.includes(`Перегрузка`)&&(t.pumpDamaged=!0),e.zoneId===`residential`&&e.title.includes(`Перегрузка`)&&(t.residentialDamaged=!0),e.zoneId===`substation`&&e.title.includes(`БЛЭКАУТ`)&&(t.substationDamaged=!0),e.zoneId===`workshop`&&e.severity!==`info`&&(t.workshopDamaged=!0),e.zoneId===`blocks`&&e.title.includes(`КЗ`)&&(t.branchShorted=!0),(e.title.includes(`БЛЭКАУТ`)||e.title.includes(`ОБЕСТОЧИВАНИЕ`))&&(X.blackout=!0),e.residentId){let t=X.npcs.find(t=>t.id===e.residentId);if(t&&t.alive){t.alive=!1,t.causeOfDeath=e.detail,_n(X,t.x,t.y,`explosion`);let n=X.npcs.find(e=>e.alive&&e.id!==t.id);n&&(n.bubbleText=`${t.name} погиб(ла)!!`,n.bubbleTimer=3.5)}}}function mi(){let e=R(Y);if(Z!==`playing`||C(Y.state,e).kind!==`ongoing`)return;if(Ce(e)&&!Y.waveState.surgeChecked&&Pi()){$();return}let t=Et(Y);Q=null,Zr=null,X.faultZones={},X.blackout=!1,Yr===0&&(Yr=1),$r={prepared:t,elapsed:0,duration:5.5,finishWait:0,firedIndices:new Set,dieselDamaged:Y.state.assets.dieselDamaged,batteryDamaged:Y.state.assets.batteryDamaged,pumpDamaged:Y.state.assets.pumpDamaged,workshopDamaged:Y.state.assets.workshopDamaged,residentialDamaged:Y.state.assets.residentialDamaged,substationDamaged:Y.state.assets.substationDamaged,branchShorted:!1},Z=`simulating`,fn(X,!0),$()}function hi(){if(!$r)return;let e=$r;e.prepared.result.timeline.forEach((t,n)=>{e.firedIndices.has(n)||(e.firedIndices.add(n),pi(t,e))});for(let t of e.prepared.result.casualtiesInShift){let e=X.npcs.find(e=>e.id===t.id);e&&e.alive&&(e.alive=!1,e.causeOfDeath=t.cause)}Y=Ot(Y,e.prepared),gi(),$r=null,ai={},Zr=null,Qr=null,Q=null,Xr=0,Z=`result`,$()}function gi(){Ur=C(Y.state,R(Y)).kind===`ongoing`?Y:null;try{jt(window.localStorage,Ur)}catch{}}function _i(e){Z!==`simulating`&&(Y=it(Y,e),Q=e,oi.keys.clear(),$())}function vi(){(Q!==null||Wr||Kr)&&(Q=null,Wr=!1,Kr=!1,$())}function yi(e){Y=ot(Y,e),e===`branch`&&Y.state.assets.branchDamaged&&Y.switches.branch?(Gt(),vn(X,1175,215,`⚠ Б1–Б2: рубильник замкнут на обрыв`,`#ffcabf`)):U(Y.switches[e]),$()}var bi=!1;function xi(){bi||(bi=!0,Wt(),Z===`start`&&Ut(`none`))}function Si(e,t){let n=zr.getBoundingClientRect(),r=Math.min(n.width/W,n.height/740),i=W*r,a=740*r,o=(n.width-i)/2,s=(n.height-a)/2;return{sx:(e-n.left-o)/i*W,sy:(t-n.top-s)/a*740}}function Ci(e,t){let n=null;for(let r of tn)if(e>=r.x-r.w/2&&e<=r.x+r.w/2&&t>=r.y-r.h/2&&t<=r.y+r.h/2){n=r.id;break}let r=null;if(!n){for(let n of en)if(Math.hypot(e-n.x,t-n.y)<=24){r=n.id;break}}let i=null;if(!n&&!r){for(let n of $t)if(n.station!==null&&e>=n.x-n.w/2&&e<=n.x+n.w/2&&t>=n.y-n.h/2&&t<=n.y+n.h/2){i=n.id;break}}X.hoveredSlotId=n,X.hoveredPoleId=r,X.hoveredZoneId=i;let a=X.npcs.some(n=>Math.hypot(e-n.x,t-n.y)<=26);zr.style.cursor=n||r||i||a?`pointer`:`grab`}function wi(e,t){if(Z===`playing`&&Q===null){for(let n of tn)if(e>=n.x-n.w/2&&e<=n.x+n.w/2&&t>=n.y-n.h/2&&t<=n.y+n.h/2){if(Zr!==null){n.id===Zr?(Qr=Zr,Zr=null,Kt(),vn(X,n.x,n.y-36,`✓ Построено: ${n.shortLabel} (Смена ${Y.state.completedShifts+2})`,`#d6ecc8`),$()):(Gt(),vn(X,n.x,n.y-28,`Эта площадка для «${n.shortLabel}» — выберите подсвеченный слот`,`#ffcabf`));return}_i(`dp`);return}if(Zr===`repair`&&Math.hypot(e-1175,t-220)<=64){let e=tn.find(e=>e.id===`repair`);Qr=`repair`,Zr=null,Kt(),vn(X,e.x,e.y-36,`✓ Опора Б1–Б2 установлена!`,`#d6ecc8`),$()}else{for(let n of X.npcs)if(Math.hypot(e-n.x,t-n.y)<=26){X.selectedNpcId=X.selectedNpcId===n.id?null:n.id,X.selectedNpcId&&(n.bubbleText=n.rumor,n.bubbleTimer=4),$();return}for(let n of en)if(Math.hypot(e-n.x,t-n.y)<=26){yi(n.id);return}for(let n of $t)if(n.station!==null&&e>=n.x-n.w/2&&e<=n.x+n.w/2&&t>=n.y-n.h/2&&t<=n.y+n.h/2){_i(n.station);return}X.selectedNpcId!==null&&(X.selectedNpcId=null,$())}}}var Ti=!1,Ei=!1,Di=0,Oi=0,ki=0,Ai=0;zr.addEventListener(`pointerdown`,e=>{xi(),e.button===0&&Z===`playing`&&Q===null&&(Ti=!0,Ei=!1,ki=e.clientX,Ai=e.clientY,Di=e.clientX,Oi=e.clientY,zr.setPointerCapture(e.pointerId))}),zr.addEventListener(`pointermove`,e=>{if(Z!==`playing`||Q!==null)return;if(Ti){let t=zr.getBoundingClientRect(),n=Math.min(t.width/W,t.height/740),r=(e.clientX-Di)/n,i=(e.clientY-Oi)/n;Di=e.clientX,Oi=e.clientY,Math.hypot(e.clientX-ki,e.clientY-Ai)>6&&(Ei=!0),Ei&&(pn(X,-r,-i),zr.style.cursor=`grabbing`);return}let{sx:t,sy:n}=Si(e.clientX,e.clientY),{x:r,y:i}=hn(X,t,n);Ci(r,i)}),zr.addEventListener(`pointerup`,e=>{if(!Ti)return;Ti=!1,zr.hasPointerCapture(e.pointerId)&&zr.releasePointerCapture(e.pointerId);let{sx:t,sy:n}=Si(e.clientX,e.clientY),{x:r,y:i}=hn(X,t,n);Ci(r,i),Ei||wi(r,i)}),zr.addEventListener(`pointercancel`,()=>{Ti=!1,Ei=!1}),zr.addEventListener(`wheel`,e=>{if(Z!==`playing`||Q!==null)return;e.preventDefault();let{sx:t,sy:n}=Si(e.clientX,e.clientY),r=e.deltaY<0?1.12:1/1.12,i=X.camera.overview;mn(X,t,n,r),i!==X.camera.overview&&$()},{passive:!1}),window.addEventListener(`keydown`,e=>{xi();let t=document.activeElement?.tagName;if(t!==`INPUT`&&t!==`SELECT`){if(Kr){if(e.key===`ArrowRight`||e.key===` `){e.preventDefault(),qr=Math.min(10,qr+1),U(!0),$();return}if(e.key===`ArrowLeft`){e.preventDefault(),qr=Math.max(0,qr-1),U(!0),$();return}if(e.key.toLowerCase()===`f`||e.key.toLowerCase()===`а`){e.preventDefault(),document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.();return}if(e.key===`Escape`){e.preventDefault(),Kr=!1,$();return}}e.key===`Escape`&&(Q!==null||Wr)?(e.preventDefault(),vi()):oi.keys.add(e.code)}}),window.addEventListener(`keyup`,e=>{oi.keys.delete(e.code)}),window.addEventListener(`blur`,()=>{oi.keys.clear(),Ti=!1}),Rr.addEventListener(`submit`,e=>{let t=e.target;if(!(t instanceof HTMLFormElement))return;let n=t.dataset.stationForm;if(!n)return;e.preventDefault();let r=new FormData(t);n===`diesel-params`?Y=ct(Y,String(r.get(`lower`)??``),String(r.get(`upper`)??``),String(r.get(`lipschitz`)??``),String(r.get(`epsilon`)??``)):n===`diesel-sample`?Y=lt(Y,String(r.get(`x`)??``),String(r.get(`value`)??``)):n===`diesel-suboptimal`?Y=ut(Y,String(r.get(`x`)??``)):n===`battery-delta`?Y=dt(Y,String(r.get(`deltaB`)??``)):n===`lagrange-direct`?Y=pt(Y,r):n===`lagrange-step`?Y=ft(Y,r):n===`simplex-setup`?Y=gt(Y,r):n===`simplex-pivot`?Y=_t(Y,r):n===`simplex-direct`?Y=vt(Y,r):n===`dp-setup`?Y=yt(Y,r):n===`dp-row`&&(Y=bt(Y,r)),U(!0),ci(),$()});var ji=!1;Rr.addEventListener(`pointerdown`,e=>{xi(),e.target instanceof Element&&(Vr.contains(e.target)||Hr.contains(e.target))&&(ei=!0,Ni=0),ji=e.target instanceof Element&&e.target.matches(`[data-close-modal]`)}),window.addEventListener(`pointerup`,()=>{ei&&(ti=performance.now()),ei=!1}),window.addEventListener(`pointercancel`,()=>{ei&&(ti=performance.now()),ei=!1}),Rr.addEventListener(`click`,e=>{if(!(e.target instanceof Element))return;if(e.target.matches(`[data-close-modal]`)){(ji||e.target.closest(`button[data-close-modal]`))&&vi(),ji=!1;return}if(ji=!1,e.target.closest(`[data-close-villager]`)){X.selectedNpcId=null,$();return}if(e.target.closest(`[data-open-presentation]`)){xi(),Kr=!0,qr=0,Jr={...On},U(!0),$();return}let t=e.target.closest(`[data-pres-preset]`)?.dataset.presPreset;if(t){t===`optimal`?Jr={...On}:t===`line-burn`?Jr={dieselX:.48,batteryDelta:0,branchSwitchOn:!1,resPower:1.8,pumpPower:4.8,workPower:.4}:t===`blackout`?Jr={dieselX:.48,batteryDelta:0,branchSwitchOn:!1,resPower:4.5,pumpPower:3.8,workPower:2.5}:t===`short-circuit`&&(Jr={dieselX:.48,batteryDelta:0,branchSwitchOn:!0,resPower:3.1,pumpPower:2.3,workPower:1.7}),U(!0),$();return}if(e.target.closest(`[data-pres-prev]`)){qr=Math.max(0,qr-1),U(!0),$();return}if(e.target.closest(`[data-pres-next]`)){qr=Math.min(10,qr+1),U(!0),$();return}let n=e.target.closest(`[data-pres-dot]`)?.dataset.presDot;if(n!==void 0){qr=Math.max(0,Math.min(10,Number(n)||0)),U(!0),$();return}if(e.target.closest(`[data-pres-fullscreen]`)){document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.();return}if(e.target.closest(`[data-pres-close]`)){Kr=!1,document.fullscreenElement&&document.exitFullscreen?.(),U(!1),$();return}if(e.target.closest(`[data-pres-play]`)){xi(),Kr=!1,document.fullscreenElement&&document.exitFullscreen?.(),Z=`playing`,Ut(`calm`),$();return}if(e.target.closest(`[data-open-tutorial]`)){xi(),Wr=!0,Gr=0,U(!0),$();return}let r=e.target.closest(`[data-tutorial-step]`)?.dataset.tutorialStep;if(r!==void 0){Gr=Number(r)||0,U(!0),$();return}if(e.target.closest(`[data-tutorial-prev]`)){Gr=Math.max(0,Gr-1),U(!0),$();return}if(e.target.closest(`[data-tutorial-next]`)){Gr=Math.min(4,Gr+1),U(!0),$();return}if(e.target.closest(`[data-tutorial-close]`)){Wr=!1,U(!1),$();return}if(e.target.closest(`[data-tutorial-start]`)){xi(),Wr=!1,Z=`playing`,Ut(`calm`),$();return}let i=e.target.closest(`[data-time-speed]`)?.dataset.timeSpeed;if(i!==void 0){Yr=Number(i),U(Yr!==0),$();return}if(e.target.closest(`[data-toggle-overview]`)){fn(X,!X.camera.overview),$();return}if(e.target.closest(`[data-toggle-mute]`)){Ht(),$();return}let a=(e,t)=>{$r=null,Y=t,X=un(),ai={},Zr=null,Qr=null,Q=null,Wr=!1,Kr=!1,Z=e,Yr=1,Xr=0,Ut(e===`start`?`none`:`calm`),$()};if(e.target.closest(`[data-resume-game]`)&&Ur){xi(),a(`playing`,Ur);return}if(e.target.closest(`[data-start-game]`)){xi(),a(`playing`,nt()),gi();return}if(e.target.closest(`[data-back-to-menu]`)){a(`start`,Ur??Y);return}if(e.target.closest(`[data-restart-game]`)){a(`playing`,nt()),gi();return}if(e.target.closest(`[data-trigger-surge]`)){Pi(),$();return}if(e.target.closest(`[data-launch-shift]`)){mi();return}if(e.target.closest(`[data-skip-simulation]`)){hi();return}let o=e.target.closest(`[data-start-placement]`)?.dataset.startPlacement;if(o){let e=o;Zr=e,Q=null;let t=tn.find(t=>t.id===e);t&&(dn(X,t.x,t.y),vn(X,t.x,t.y-42,`📍 Кликните сюда: ${t.shortLabel}`,`#ffe39c`)),U(!0),$();return}if(e.target.closest(`[data-cancel-placement]`)){Zr=null,$();return}if(e.target.closest(`[data-open-report]`)){Q=null,Z=`result`,$();return}if(e.target.closest(`[data-screen]`)?.dataset.screen===`shift`){Z=`playing`,Q=null,X.faultZones={},X.blackout=!1,X.shiftClock=0,fn(X,!1),$();return}let s=e.target.closest(`[data-open-station]`)?.dataset.openStation;if(s){_i(s);return}let c=e.target.closest(`[data-game-action]`)?.dataset.gameAction;if(c){if(c===`reset-station`)Y=at(Y),Y.activeStation===`dp`&&(Zr=null,Qr=null),ci();else if(c===`skip-dp`)Y=xt(Y),ci(`dp`);else if(c===`restart-mission`){a(`playing`,nt()),gi();return}$();return}let l=e.target.closest(`[data-repair-asset]`)?.dataset.repairAsset;if(l){Y=st(Y,l),U(!0),ci(),$();return}let u=e.target.closest(`[data-toggle-switch]`)?.dataset.toggleSwitch;if(u){yi(u),ci(`lagrange`),$();return}let d=e.target.closest(`[data-select-recovery]`)?.dataset.selectRecovery;d&&(Y=St(Y,d),Qr!==Y.recoveryAction&&(Qr=null),Zr=null,U(!0),ci(`dp`),$())}),Rr.addEventListener(`input`,e=>{let t=e.target;if(!(t instanceof HTMLInputElement))return;let n=t.dataset.presDemoInput;if(!n||n===`branchSwitchOn`)return;Jr={...Jr,[n]:Number(t.value)};let r=document.getElementById({dieselX:`demo-val-x`,batteryDelta:`demo-val-b`,resPower:`demo-val-res`,pumpPower:`demo-val-pump`,workPower:`demo-val-work`}[n]);r&&(r.textContent=Number(t.value).toFixed(2).replace(`.`,`,`));let i=document.getElementById(`pres-demo-live`);i&&(i.innerHTML=zn(Jr))}),Rr.addEventListener(`change`,e=>{let t=e.target;if(!(t instanceof HTMLInputElement)||!t.matches(`[data-pres-demo-branch]`))return;Jr={...Jr,branchSwitchOn:t.checked};let n=t.parentElement?.querySelector(`span`);n&&(n.textContent=`Рубильник оборванной линии Б1–Б2 (${t.checked?`ВКЛ ⚠`:`ВЫКЛ`})`);let r=document.getElementById(`pres-demo-live`);r&&(r.innerHTML=zn(Jr))});var Mi=performance.now(),Ni=0;function Pi(){let e=rt(Y);Y=e.session;let t=e.session.waveState.surgeEvent;if(!e.triggered||!t)return!1;Y=e.session;let n=$t.find(e=>e.id===t.zoneId),r=n?.x??645,i=n?.y??575;return Gt(),X.lightningAlpha=.28,_n(X,r,i,`short`),vn(X,r,i-46,`⚡ ${t.title}`,`#ffcf73`),!0}window.addEventListener(`pointermove`,e=>{if(Z!==`start`)return;let t=(e.clientX/Math.max(1,window.innerWidth)-.5)*2,n=(e.clientY/Math.max(1,window.innerHeight)-.5)*2;ii.x=t,ii.y=n});function Fi(e){let t=(e-Mi)/1e3;if(Mi=e,Z===`playing`&&Q===null&&Yr>0&&!Y.waveState.surgeChecked&&Ce(R(Y))&&X.shiftClock>=8&&(Pi(),$()),Z===`simulating`&&$r&&Yr>0){let e=$r;e.elapsed+=t*Yr;let n=Math.min(1,e.elapsed/e.duration);e.prepared.result.timeline.forEach((t,r)=>{n>=t.progress&&!e.firedIndices.has(r)&&(e.firedIndices.add(r),pi(t,e))}),n>=1&&(e.finishWait+=t*Yr,e.finishWait>=.85&&hi())}Z===`playing`&&Q===null&&Yr>0&&Y.productionPlan!==null&&(Xr=(Xr+t*Yr*.25)%1);let n=li(),r=Z===`playing`||Z===`simulating`,i=Q!==null||Wr||Kr;Cn(X,n,t,oi,i,r,Yr),Z===`start`&&!Kr?Sr(Br,e/1e3,ii):Z!==`start`&&Ir(Br,X,n),Ni+=t;let a=Z===`simulating`?.15:.45,o=!ei&&e-ti>150;Ni>=a&&!i&&r&&o&&(Ni=0,di(lr(Y,X,n,Z,Yr,ui()))),requestAnimationFrame(Fi)}$(),requestAnimationFrame(Fi);