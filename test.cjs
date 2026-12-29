const fs = require('fs')
const assert = require('node:assert/strict')
const script = fs.readFileSync('src/main/assets/index.html','utf8').split('<script>')[1]
const {generate,move} = Function(script.split('const route')[0]+';return {generate,move}')()
function solve(p,limit,seen=new Set()){
 if(!p.rows.flat().length)return []
 if(p.waiting.length>limit)return null
 const key=JSON.stringify(p)
 if(seen.has(key))return null
 seen.add(key)
 for(const [lane,cars] of p.lanes.entries()){
   if(!cars.length)continue
   const next=structuredClone(p),events=[]
   move(next,lane,events)
   const animated=structuredClone(p)
   animated.waiting.push(animated.lanes[lane].shift())
   for(const {slot,row,n} of events){
     assert.equal(animated.rows[row].shift(),n)
     assert.equal(animated.waiting.splice(slot,1)[0],n)
   }
   assert.deepEqual(animated,next)
   const path=solve(next,limit,seen)
   if(path)return [lane,...path]
 }
 return null
}
for(let s=1;s<=30;s++){
 const path=solve(generate(s),2)
 assert.ok(path,'unsolvable stage '+s)
 if(s>=9)assert.equal(solve(generate(s),1),null)
 if(s===1||s===9)console.log(s,path.join(''))
}
