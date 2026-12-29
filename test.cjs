const assert=require('node:assert/strict')
const script=require('fs').readFileSync('app/src/main/assets/index.html','utf8').split('<script>')[1]
const {generate,dispatch,tick,blocked,fits}=Function(script.split('const route')[0]+';return {generate,dispatch,tick,blocked,fits}')()
function settle(p){
 const gates=p.cols.map((_,i)=>.5+((p.cols.length-1)/2-i)*.05)
 for(let i=0;i<200;i++){
   tick(p,.05,gates)
   if(!p.cols.some(c=>c.timer||p.traffic.some(v=>fits(p,c,v.n))))return
 }
 throw Error('not settled')
}
function solve(p,seen=new Set()){
 if(p.cleared===p.total)return []
 if(blocked(p))return null
 const key=JSON.stringify([p.cols,p.lanes,p.traffic.map(v=>v.n)])
 if(seen.has(key))return null
 seen.add(key)
 for(let i=0;i<3;i++){
   const q=structuredClone(p)
   if(!dispatch(q,i))continue
   settle(q)
   const path=solve(q,seen)
   if(path)return [i,...path]
 }
 return null
}
for(let s=1;s<=30;s++){
 const path=solve(generate(s))
 assert.ok(path,'stage '+s)
 if(s===1)console.log(path.join(''))
}
const p=generate(1)
for(const i of [0,0,1])dispatch(p,i)
settle(p)
assert.equal(p.cleared,1)
assert.equal(p.cols[0].h,2)
