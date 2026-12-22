const assert=require('node:assert/strict'),fs=require('node:fs')
const code=fs.readFileSync('game.js','utf8')
const check=new Function('s','start','plan',code.slice(code.indexOf('function chapter()'),code.indexOf('function chapter()')+code.slice(code.indexOf('function chapter()')).indexOf('}')+1)+'\n'+code.slice(code.indexOf('function canEnterIsland('),code.indexOf('function passage()'))+'\nreturn travel')
let count=0
for(let chapter=0;chapter<6;chapter++)for(const restored of [false,true])for(const i of [0,1,2,3,4,5,6,-1,1.5,'1',null]){
 let entered=[]
 check({chapter,eco:{restored},clock:0},(_,j)=>entered.push(j),()=>{})(i)
 assert.deepEqual(entered,i===chapter||restored&&chapter<5&&i===chapter+1?[i]:[])
 count++
}
console.log(count,'transitions OK')
