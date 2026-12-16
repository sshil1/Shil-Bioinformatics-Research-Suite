'use strict'
const $=id=>document.getElementById(id),put=(id,x)=>$(id).textContent=x,fmt=x=>x==null?'—':Number(x.toPrecision(5)).toString()
let worker,runData,serial=0
const hints={family:'Use one family label per animal. No label crosses folds.',cohort:'Use four-digit birth years. The latest year is held out.',external:'Mark each row TRAIN or TEST. The model uses only TRAIN outcomes.'}
function reset(){
 serial++;worker?.terminate();worker=null;runData=null
 $('out').hidden=true;put('notice','')
 const mode=$('mode').value
 $('foldlabel').hidden=mode!=='family'
 put('help','Rows without headers — ID, '+({family:'family',cohort:'year',external:'split'})[mode]+', observed trait, SNP1, SNP2, … '+hints[mode])
}
function example(mode){
 return Array.from({length:24},(_,i)=>{
 const g=Math.floor(i/4),a=Array.from({length:12},(_,j)=>Math.floor(Math.abs(Math.sin(i*17+j*7+1))*301)%3)
 return ['P'+(i+1),mode==='family'?'F'+(g+1):mode==='cohort'?2019+g:g<4?'TRAIN':'TEST',(12+.8*a[0]-.55*a[3]+Math.sin(i)).toFixed(3),...a].join(',')
 }).join('\n')
}
function demo(){reset();$('data').value=example($('mode').value);$('k').value=3;$('h').value=.3;put('notice','Synthetic example loaded.')}
for(const id of ['h','k','data'])$(id).oninput=reset
$('mode').onchange=()=>{const same=Object.keys(hints).some(m=>example(m)===$('data').value);if(same)demo();else reset()}
$('demo').onclick=demo;$('clear').onclick=()=>{reset();$('data').value=''}
$('load').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 e.target.value='';reset();const seq=serial
 if(f.size>12000000)return put('notice','Input exceeds 12 MB.')
 try{const txt=await f.text();if(seq===serial)$('data').value=txt}catch{if(seq===serial)put('notice','Cannot read file.')}
}
function figure(a){
 const all=a.results.flatMap(r=>[r.y,r.pred]),min=Math.min(...all),range=Math.max(...all)-min||1
 const X=x=>82+405*(x-min)/range,Y=y=>441-405*(y-min)/range
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 530" role="img" aria-label="Observed versus predicted traits. Dashed line denotes equality." font-family="Arial" fill="#143549" font-size="14"><rect width="580" height="530" fill="white"/><text x="82" y="19">Suite 2.3 · Held-out observations · n = '+a.overall.n+'</text>'
 for(let i=0;i<=4;i++){
  const v=min+range*i/4,x=X(v),y=Y(v)
  svg+='<path stroke="#d8e5eb" d="M82 '+y+'H487 M'+x+' 36V441"/><text x="72" text-anchor="end" y="'+(y+4)+'">'+fmt(v)+'</text><text x="'+x+'" text-anchor="middle" y="465">'+fmt(v)+'</text>'
 }
 svg+='<path stroke="#496679" stroke-dasharray="6 5" d="M82 441L487 36"/><text x="284" y="495" text-anchor="middle">Predicted phenotype</text><text transform="translate(16 240) rotate(-90)" text-anchor="middle">Observed phenotype</text>'
 for(const r of a.results)svg+='<circle cx="'+X(r.pred)+'" cy="'+Y(r.y)+'" r="4" fill="#00776c" opacity=".70"><title>Fold '+r.fold+' · '+fmt(r.pred)+' predicted, '+fmt(r.y)+' observed</title></circle>'
 return svg+'<text x="82" y="519">Dashed line = exact agreement</text></svg>'
}
function display(a,input){
 if(a.error)return put('notice',a.error)
 const demo=input.trim()===example(a.mode),m=a.overall
 put('notice','');put('label',demo?'SYNTHETIC EXAMPLE':'USER-SUPPLIED DATA')
 $('metrics').innerHTML=Object.entries({'Test animals':m.n,'Pearson r':m.r,'RMSE':m.rmse,'Mean baseline RMSE':m.baseline,'Bias':m.bias,'MAE':m.mae,'Slope':m.slope,'Intercept':m.intercept}).map(([key,v])=>'<article>'+key+'<b class="val">'+fmt(v)+'</b></article>').join('')
 put('interpret',m.baseline>0?'RMSE was '+fmt(Math.abs(1-m.rmse/m.baseline)*100)+'% '+(m.rmse<=m.baseline?'lower':'higher')+' than the fold-specific training-mean baseline.':'The reference mean has zero error. Relative change is undefined.')
 $('folds').innerHTML='<tr>'+['Fold','Train','Test','SNPs','r','RMSE','Baseline','Bias','Slope'].map(v=>'<th>'+v+'</th>').join('')+'</tr>'+a.folds.map(r=>'<tr>'+['fold','train','n','markers','r','rmse','baseline','bias','slope'].map(k=>'<td>'+fmt(r[k])+'</td>').join('')+'</tr>').join('')
 $('plot').innerHTML=figure(a)
 const methods='Shil Bioinformatics Research Suite 2.3 · '+(demo?'Synthetic data':'User-supplied data')+' · '+a.n+' animals and '+a.m+' SNPs. '+hints[a.mode]+' '+a.k+' split(s). Intercept-only GBLUP with fixed h² = '+a.h+' used a sample-centred VanRaden matrix. Missing dosages were replaced by training means. Unobserved and fixed markers were excluded within each training set. Pooled metrics use each held-out observation once.\n\nInterpret correlations as predictive ability for observed phenotypes. Genetic accuracy, pedigree independence and performance in other populations require separate evidence.'
 put('methods',methods);runData={version:'2.3',input,methods,...a};$('out').hidden=false
}
$('run').onclick=()=>{
 reset();const seq=serial,args=[$('data').value,$('mode').value,+$('h').value,+$('k').value]
 put('notice','Fitting training sets locally. Edit the input to cancel.')
 try{
 if(location.protocol==='file:'||!window.Worker)return display(assess(...args),args[0])
 worker=new Worker('cv-worker.js')
 worker.onmessage=e=>{if(seq===serial){worker.terminate();worker=null;display(e.data,args[0])}}
 worker.onerror=()=>{if(seq===serial){reset();put('notice','Worker failed. Reload and try a smaller panel.')}}
 worker.postMessage(args)
 }catch(e){put('notice',e.message)}
}
function save(ext,type,data){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download='Suite-2.3-'+runData.mode+'.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('print').onclick=()=>window.print()
$('csv').onclick=()=>save('csv','text/csv',['ID,Group,Fold,Observed,Predicted,Prediction_minus_observed,Training_mean',...runData.results.map(r=>Object.values(r).map(x=>typeof x==='number'?x:'"'+x.replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(','))].join('\r\n'))
$('json').onclick=()=>save('json','application/json',JSON.stringify(runData))
$('svg').onclick=()=>save('svg','image/svg+xml',figure(runData))
demo()
