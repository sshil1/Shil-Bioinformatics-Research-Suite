const fs=require('fs'),p=require('path'),read=x=>fs.readFileSync(x,'utf8').trim()
const compute=Function(['methods','genetics'].map(s=>read(p.join(__dirname,'../dist',s+'.js'))).join('\n')+'\nreturn compute')()
for(const k of ['grm','strstats','community','beta']){
 let max=0,count=0
 for(const f of k==='strstats'?Array.from({length:30},(_,i)=>'str'+(i+1)):[k]){
 const v=compute(k,read(f+'.csv')).map(r=>k==='strstats'?r.slice(2,4):r.slice(1)),ref=read(f+'.ref').split(/\r?\n/).map(s=>s.split(',').map(Number))
 if(v.length!==ref.length)throw Error(f)
 v.forEach((r,i)=>{if(r.length!==ref[i].length)throw Error(f);r.forEach((x,j)=>{count++;max=Math.max(max,Math.abs(x-ref[i][j]))})})
 }
 console.log(k,count,max)
 if(!(max<=1e-8))throw Error(k)
}
