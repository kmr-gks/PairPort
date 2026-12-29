const assert=require('node:assert/strict')
const script=require('fs').readFileSync('app/src/main/assets/index.html','utf8').split('<script>\n(function(){')[1]
// API 24 WebView rejects optional catch bindings before it can draw the board.
assert.doesNotMatch(script, /\bcatch\s*\{/)
const {generate,dispatch,tick,blocked,fits,route}=Function(script.split('let stage,state')[0]+';return {generate,dispatch,tick,blocked,fits,route}')()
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
for(const [i,[x,y]] of [[50,92],[92,50],[50,8],[8,50],[50,92]].entries()){
 const pos=route.point(i/4)
 assert.ok(Math.hypot(pos.x-x,pos.y-y)<1e-6)
}
// A burst of taps must preserve dispatch order and spacing before merging.
const burst=generate(1)
const pending=burst.lanes[0].slice(0,5)
for(const n of pending)assert.ok(dispatch(burst,0))
assert.deepEqual(burst.traffic.map(v=>v.n),pending)
assert.equal(dispatch(burst,1),false)
for(let i=1;i<burst.traffic.length;i++){
 assert.ok(burst.traffic[i-1].d-burst.traffic[i].d>=.054)
}
