const fs=require('fs')
eval(fs.readFileSync('src/main/assets/index.html','utf8').split('<script>')[1].split('let saved')[0]+ `
function solve(p){
 if(!p.rows.flat().length)return true
 if(p.waiting.length===3)return false
 return p.lanes.some((r,i)=>{
 if(!r.length)return false
 const copy=structuredClone(p)
 move(copy,i)
 return solve(copy)
 })
}
for(let s=1;s<=30;s++)if(!solve(generate(s)))throw Error('failed '+s)
`)
