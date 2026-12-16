'use strict'
function assess(input,mode,h,k){
 const fail=(ok,msg)=>{if(!ok)throw Error(msg)}
 fail(['family','cohort','external'].includes(mode),'Choose a validation design.')
 fail(h>=.001&&h<=.999,'Supply heritability from 0.001 to 0.999.')
 fail(input.trim()&&input.length<=12000000,'Provide up to 12 million characters.')
 const lines=input.trim().split(/\r?\n/),seen=new Set(),groups=new Map()
 fail(lines.length>=4&&lines.length<=500,'Use 4–500 animals.')
 let m
 const rows=lines.map((line,i)=>{
  const [id,g,v,...xs]=line.split(/[,\t]/).map(x=>x.trim())
  if(!i)m=xs.length
  fail(m>=1&&m<=10000&&m===xs.length,'Use a consistent 1–10,000 markers per row.')
  fail(id&&!seen.has(id)&&g&&!/^(na|unknown|null|\.)$/i.test(g)&&!/[\x00-\x1f]/.test(id+g),'Missing or duplicate ID, or missing group at row '+(i+1))
  seen.add(id)
  if(mode==='family')fail(g!=='0','Replace unknown family codes with verified groups.')
  if(mode==='cohort')fail(/^\d{4}$/.test(g),'Use a four-digit year for each cohort.')
  if(mode==='external')fail(['TRAIN','TEST'].includes(g),'Label each record TRAIN or TEST.')
  fail(/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(v)&&Math.abs(+v)<=1e12,'Check observed phenotype on row '+(i+1))
  fail(xs.every(x=>['0','1','2','.'].includes(x)),'Use 0, 1, 2 or . for missing SNPs on row '+(i+1))
  groups.set(g,(groups.get(g)||0)+1)
  return {id,g,y:+v,x:Int8Array.from(xs,s=>s==='.'?-1:+s)}
 })
 fail(groups.size>=2,'Supply at least two distinct groups.')
 const fold=new Map()
 if(mode==='family'){
  fail(Number.isInteger(k)&&k>=2&&k<=10&&k<=groups.size,'Use 2–10 folds, at most the number of families.')
  const sizes=Array(k).fill(0)
  for(const [g,n] of [...groups].sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1))){
   const j=sizes.indexOf(Math.min(...sizes));sizes[j]+=n;fold.set(g,j+1)
  }
 }else{fold.set(mode==='external'?'TEST':[...groups.keys()].sort().at(-1),1);k=1}
 const results=[],folds=[]
 for(let f=1;f<=k;f++){
  const a=rows.filter(r=>fold.get(r.g)!==f),b=rows.filter(r=>fold.get(r.g)===f),n=a.length
  fail(n>=2&&b.length,'Insufficient training or test observations.')
  const means=new Float64Array(m)
  let used=0,den=0
  for(let j=0;j<m;j++){
   let t=0,s=0
   for(const r of a)if(r.x[j]>=0){t++;s+=r.x[j]}
   if(!t||s===0||s===2*t){means[j]=-1;continue}
   used++;means[j]=s/t;den+=means[j]*(1-means[j]/2)
  }
  fail(used>0,'No segregating training markers in fold '+f)
  const z=[...a,...b].map(r=>Float64Array.from(r.x,(v,j)=>v<0||means[j]<0?0:v-means[j]))
  function kernel(i,j){let s=0;const x=z[i],y=z[j];for(let l=0;l<m;l++)s+=x[l]*y[l];return s/den}
  const L=a.map(()=>new Float64Array(n))
  for(let i=0;i<n;i++)for(let j=0;j<=i;j++){
   let v=kernel(i,j)+(i===j?(1-h)/h:0)
   for(let q=0;q<j;q++)v-=L[i][q]*L[j][q]
   L[i][j]=i===j?Math.sqrt(v):v/L[j][j]
  }
  function solve(y){
   for(let i=0;i<n;i++){for(let j=0;j<i;j++)y[i]-=L[i][j]*y[j];y[i]/=L[i][i]}
   for(let i=n-1;i>=0;i--){for(let j=i+1;j<n;j++)y[i]-=L[j][i]*y[j];y[i]/=L[i][i]}
   return y
  }
  const total=x=>x.reduce((u,v)=>u+v,0),w=solve(a.map(r=>r.y)),u=solve(a.map(()=>1)),mu=total(w)/total(u),base=total(a.map(r=>r.y))/n
  const part=b.map(({id,g,y},i)=>{
   let pred=mu
   for(let j=0;j<n;j++)pred+=kernel(n+i,j)*(w[j]-mu*u[j])
   fail(Number.isFinite(pred),'Numerically unstable fit.')
   return {id,g,fold:f,y,pred,error:pred-y,base}
  })
  results.push(...part);folds.push({fold:f,train:n,markers:used,...scores(part)})
 }
 return {mode,h,k,m,n:rows.length,groups:groups.size,folds,results,overall:scores(results)}
}
function scores(rows){
 const n=rows.length,avg=fn=>rows.reduce((s,r)=>s+fn(r),0)/n
 const y=avg(r=>r.y),p=avg(r=>r.pred),v=avg(r=>(r.pred-p)**2),s=avg(r=>(r.y-y)**2),c=avg(r=>(r.pred-p)*(r.y-y))
 const slope=v>1e-26*Math.max(1,p*p)?c/v:null
 return {n,r:slope!==null&&s>0?c/Math.sqrt(v*s):null,bias:avg(r=>r.error),rmse:Math.sqrt(avg(r=>r.error**2)),mae:avg(r=>Math.abs(r.error)),slope,intercept:slope===null?null:y-slope*p,baseline:Math.sqrt(avg(r=>(r.y-r.base)**2))}
}
if(typeof module!=='undefined')module.exports=assess
