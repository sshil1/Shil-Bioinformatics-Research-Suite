'use strict'
const el=id=>document.getElementById(id),txt=(id,v)=>el(id).textContent=v,version='Shil Bioinformatics Research Suite 2.3'
let k,rows,raw,example,ticket=0
for(const [id,[name]] of Object.entries(lab))el('method').add(new Option(name,id))
const escapeXML=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const fmt=n=>typeof n==='number'?String(+n.toPrecision(6)):n
function plot(){
 if(!rows)return
 if(['grm','beta','volcano'].includes(k))return advancedPlot(k,rows)
 const data=rows.filter(r=>typeof r[1]==="number").slice(0,30),v=data.map(r=>r[1]),lo=Math.min(0,...v),hi=Math.max(0,...v),x=n=>195+410*(n-lo)/(hi-lo||1),z=x(0),h=100+data.length*32
 const title=escapeXML(el('title').value.slice(0,52))
 el('chart').innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="740" height="'+h+'" viewBox="0 0 740 '+h+'" style="height:auto" role="img" font-family="Arial,sans-serif" fill="#123247"><title>'+title+'</title><rect width="100%" height="100%" fill="white"/><text x="12" y="26" font-weight="bold" font-size="14">'+title+'</text><text x="12" y="52" font-size="14">'+escapeXML(lab[k][5][1])+'</text><path d="M'+z+' 62V'+(h-30)+'" stroke="#8eaab7"/>'+data.map(([label,n],i)=>{
 const y=70+i*32
 return '<g font-size="14"><text x="12" y="'+(y+14)+'">'+escapeXML(label.length>19?label.slice(0,17)+'…':label)+'</text><rect x="'+Math.min(z,x(n))+'" y="'+y+'" width="'+Math.abs(z-x(n))+'" height="19" fill="'+(n<0?'#ac5937':'#007c77')+'"/><text x="616" y="'+(y+14)+'">'+fmt(n)+'</text></g>'
 }).join('')+'</svg>'
 txt('scope','First '+data.length+' numeric values in input order. Long labels are abbreviated. The CSV includes all rows.')
}
let active
function invalidate(){active?.terminate();active=null;ticket++;rows=null;el('output').hidden=true;txt('error','');txt('status','Run the analysis to update results.')}
function run(saved){
 invalidate()
 try{
 raw=el('raw').value
 if(['grm','gblup','pedigree'].includes(k)&&window.Worker&&location.protocol!=='file:'){
  const seq=ticket
  txt('status','Calculating locally… Edit the input to cancel.')
  const job=active=new Worker('matrix-worker.js')
  job.onmessage=({data})=>{
   if(ticket!==seq)return
   job.terminate();active=null
   if(data.error){txt('error',data.error);txt('status','Check the input.');return}
   lab[k][5]=data.header
   display(data.result,saved)
  }
  job.onerror=()=>{if(ticket===seq){invalidate();txt('error','Worker failed. Reload the page or use the offline distribution.')}}
  job.postMessage({method:k,input:raw})
 }else display(compute(k,raw),saved)
 }catch(e){txt('error',e.message);txt('status','Unable to calculate.')}
}
function display(a,saved){
 try{
 txt('status','Checking results…')
 if(saved)check(a.length===saved.results.length&&a.every((r,i)=>r.length===saved.results[i].length&&r.every((v,j)=>{const t=saved.results[i][j];return v===t||(typeof v==='number'&&typeof t==='number'&&Math.abs(v-t)<=1e-10*Math.max(1,Math.abs(v))) })),'Saved results differ from this calculation.')
 rows=a;example=raw.trim()===lab[k][3].trim()
 const t=el('table');t.replaceChildren()
 for(const [i,r] of [lab[k][5],...a.slice(0,100)].entries()){
 let tr=t.insertRow();for(const x of r.slice(0,16)){let cell=document.createElement(i?'td':'th');cell.textContent=fmt(x);tr.append(cell)}
 }
 txt('status',(saved?'Replay matched. ':'')+(example?'Synthetic example · ':'')+a.length+' rows analysed.'+(a.length>100?' Showing the first 100 rows.':'')+(lab[k][5].length>16?' First 16 columns shown. Export CSV for the full matrix.':''))
 el('output').hidden=false;plot()
 }catch(e){txt('error',e.message);txt('status','No verified result.')}
}
function init(id){
 el('cvlink').hidden=id!=='gblup'
 k=Object.hasOwn(lab,id)?id:'breeding';el('method').value=k
 const [name,,hint,data,method]=lab[k];txt('heading',name);txt('notes',method);txt('hint',hint+' Use unquoted comma- or tab-separated rows without a header. Use unique labels.');el('raw').value=data;el('title').value=name;run()
}
function download(ext,data,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download='Shil-2.3-'+k+'.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
el('method').onchange=e=>{history.replaceState(null,'','#'+e.target.value);init(e.target.value)}
window.onhashchange=()=>init(location.hash.slice(1))
el('raw').oninput=invalidate;el('title').oninput=plot
el('demo').onclick=()=>init(k);el('clear').onclick=()=>{el('raw').value='';invalidate()};el('run').onclick=()=>run()
for(const id of ['upload','replay'])el(id).onchange=async e=>{
 const f=e.target.files[0];if(!f)return;e.target.value='';invalidate();let seq=ticket
 try{
 check(f.size<=(id==='upload'?12000000:64000000),'Maximum input 12 MB or saved run 64 MB.');let data=await f.text();if(seq!==ticket)return
 if(id==='upload'){el('raw').value=data;run();return}
 const saved=JSON.parse(data)
 check((saved.version===version||saved.version===version.slice(0,-1)+'2'||saved.version===version.slice(0,-1)+'1'||saved.version===version.slice(0,-1)+'0'&&!Object.hasOwn(extended,saved.method))&&Object.hasOwn(lab,saved.method)&&typeof saved.input==='string'&&Array.isArray(saved.results),'Select a valid Suite 2.3 run.')
 history.replaceState(null,'','#'+saved.method);init(saved.method);el('raw').value=saved.input;el('title').value=String(saved.title||lab[k][0]).slice(0,52);run(saved)
 }catch(err){txt('error',err.message)}
}
el('save').onclick=()=>download('json',JSON.stringify({version,method:k,input:raw,results:rows,title:el('title').value,example}),'application/json')
el('csv').onclick=()=>download('csv',[lab[k][5],...rows].map(r=>r.map(x=>typeof x==='number'?x:'"'+String(x).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n'),'text/csv')
el('svg').onclick=()=>download('svg',el('chart').firstChild.outerHTML,'image/svg+xml')
el('report').onclick=()=>download('txt',[version,location.href,lab[k][0],example?'Synthetic demonstration':'User-supplied input',rows.length+' rows',lab[k][4],'',...[lab[k][5],...rows].map(r=>r.join('\t'))].join('\n'),'text/plain')
init(location.hash.slice(1))

el('verify').onclick=()=>{
 const tests=[['breeding','X,100,120,.25',[5,20,105]],['diversity','X,2,2',[.5,2,4]],['str','X,1,2,2,3,1,4',[1,'Consistent']],['str','X,1,1,2,3,1,4',[0,'Check calls']],['assembly','X,1,2,3,4',[3,2,2,10]],['expression','X,-1,0.05',[-1,.05,'Down']],['community','X,2,2',[Math.log(2),2,2,4]],['figure','X,-4',[-4]]]
 let pass=0
 const lines=tests.map(([key,input,expected])=>{
 let actual
 try{actual=compute(key,input)[0].slice(1)}catch(e){actual=[e.message]}
 const ok=actual.every((x,i)=>typeof x==='number'?Math.abs(x-expected[i])<1e-10:x===expected[i])&&actual.length===expected.length
 if(ok)pass++
 return (ok?'PASS':'FAIL')+' · '+lab[key][0]+'\nInput  '+input+'\nExpected  '+expected.join(', ')+'\nObserved  '+actual.join(', ')
 })
 txt('log',pass+' of 8 passed\n\n'+lines.join('\n\n'))
}
if(location.hash==='#checks'){el('checks').open=true;el('checks').scrollIntoView()}
