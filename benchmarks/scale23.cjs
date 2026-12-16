const assess=require('../dist/validation.js'),os=require('os')
let seed=1741
function rand(){return (seed=seed*16807%2147483647)/2147483647}
console.log(os.cpus()[0].model,os.platform(),process.version)
for(const [n,m] of [[100,1000],[250,2000],[500,10000]]){
 const input=Array.from({length:n},(_,i)=>[i+1,1+Math.floor(i/5),rand(),...Array.from({length:m},()=>Math.floor(3*rand()))].join(',')).join('\n')
 const ms=[]
 for(let t=0;t<3;t++){
  let start=performance.now(),a=assess(input,'family',.30,5)
  ms.push(Math.round(performance.now()-start))
  if(a.results.length!==n||!Number.isFinite(a.overall.rmse))throw Error()
 }
 console.log(n,m,ms,'median ms',ms.sort((a,b)=>a-b)[1],'cumulative RSS KiB',process.resourceUsage().maxRSS)
}
