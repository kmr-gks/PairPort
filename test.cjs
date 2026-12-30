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
for(let s=1;s<=36;s++){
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
for(let s=31;s<=36;s++){
 const game=generate(s)
 const solution=solve(game)
 assert.equal(solution.length,game.lanes.flat().length)
}
const jam=generate(33)
dispatch(jam,0)
dispatch(jam,1)
assert.ok(blocked(jam))
const challenge=generate(36)
assert.equal(challenge.cap,3)
assert.ok(challenge.fog)
assert.ok(!fits(challenge,challenge.cols[1],0))
dispatch(challenge,1)
dispatch(challenge,0)
dispatch(challenge,0)
settle(challenge)
dispatch(challenge,2)
settle(challenge)
assert.equal(challenge.cleared,1)
assert.equal(challenge.cols[1].h,4)
dispatch(challenge,2)
settle(challenge)
assert.equal(challenge.cols[3].ice,false)
assert.equal(challenge.cols[3].h,3)

// Replay one solution per mixed stage, allowing circulating cars to settle.
const paths=[
 '012012',
 '210100211',
 '012010110120112',
 '100101200200112201200022',
 '02110222121110001121012010020000',
 '22121022021100110021011120122202',
 '1212012011102012112110012122112012',
 '01102012011122002221202222020200',
 '01220200120122202002022000011012',
 '1211020122101021120010010212221102',
 '21200001000000121022122220120221',
 '1112101210002102002210200222212121',
 '001122','001122','000111122','000110112222','001001110001012222221122',
 '0021','0102','001221200',
 '201','0010010220100220','0112002110002110002210','022000002001112002210',
 ]
for(const [i,path] of paths.entries()){
 const p=generate(37+i)
 for(const key of path){
   assert.ok(dispatch(p,Number(key)), 'mixed '+(i+1))
   settle(p)
 }
 assert.equal(p.cleared,p.total)
 assert.equal(p.traffic.length,0)
 assert.equal(p.lanes.flat().length,0)
 assert.ok(p.cols.every(c=>c.h===0&&!c.layers.length))
}
const layer=generate(37)
dispatch(layer,0)
settle(layer)
assert.equal(layer.cols[0].n,2)
assert.equal(layer.cols[0].h,2)
assert.equal(layer.cleared,1)
const trap=generate(48)
dispatch(trap,0)
dispatch(trap,0)
settle(trap)
assert.ok(blocked(trap))

const doors=generate(50)
assert.ok(!fits(doors,doors.cols[1],1))
dispatch(doors,0)
settle(doors)
assert.equal(doors.traffic.length,1)
dispatch(doors,0)
settle(doors)
assert.equal(doors.cleared,2)
assert.equal(doors.cols[1].door,null)
assert.equal(doors.cols[2].door,4)
const expansion=generate(51)
assert.equal(expansion.cap,2)
for(const key of '000111122'){
 assert.ok(dispatch(expansion,Number(key)))
 settle(expansion)
 assert.equal(expansion.cap,Math.min(5,2+expansion.cleared))
}

const left=generate(54),right=generate(54)
assert.ok(dispatch(left,0))
assert.ok(dispatch(right,1))
assert.deepEqual(left,right)
assert.deepEqual(left.traffic.map(v=>v.lane),[1,0])
assert.ok(left.traffic[0].d-left.traffic[1].d>=.054)
assert.equal(dispatch(left,1),false) // partner still behind
assert.ok(dispatch(left,2))
settle(left)
assert.ok(dispatch(left,2))
const limited=generate(55)
assert.ok(dispatch(limited,0))
const before=structuredClone(limited)
assert.equal(dispatch(limited,1),false)
assert.deepEqual(limited,before)

for(const lane of [0,1,2]){
 const triple=generate(57)
 triple.cap=2
 const snapshot=structuredClone(triple)
 assert.equal(dispatch(triple,lane),false)
 assert.deepEqual(triple,snapshot)
 triple.cap=3
 assert.ok(dispatch(triple,lane))
 assert.deepEqual(triple.traffic.map(v=>v.lane),[2,1,0])
 assert.deepEqual(triple.links,[[1,0,0]])
}
const waiting=generate(57)
waiting.links=[[0,0,0],[1,0,1]]
assert.equal(dispatch(waiting,0),false)
assert.equal(dispatch(waiting,1),false)
assert.ok(dispatch(waiting,2))
settle(waiting)
assert.ok(dispatch(waiting,0))
assert.equal(waiting.traffic.length,3)
