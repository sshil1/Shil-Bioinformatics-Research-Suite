const lossControl=document.querySelector('#loss')
function showEnrolment(){
 const loss=Number(lossControl.value),n=Math.ceil(1700/(100-loss))
 document.querySelector('#pct').textContent=loss+'%'
 document.querySelector('#estimate').textContent=n+' per arm · '+(2*n)+' animals in total'
}
lossControl.addEventListener('input',showEnrolment)
showEnrolment()
document.querySelectorAll('#cite button').forEach(button=>{
 button.onclick=async()=>{
 const p=button.closest('article').querySelector('.cite')
 try{await navigator.clipboard.writeText(p.textContent);button.textContent='Copied'}
 catch{window.getSelection().selectAllChildren(p);button.textContent='Select Copy'}
 setTimeout(()=>button.textContent='Copy citation',2400)
 }
})

;(()=>{
const root=document.querySelector('#workbenches'),q=root.querySelector('input'),topic=root.querySelector('select'),rows=[...root.querySelectorAll('li')],more=root.querySelector('#more'),status=root.querySelector('[role=status]')
let limit=8
const norm=x=>x.toLowerCase().replace(/₂/g,'2').replace(/[^a-z0-9]+/g,'')
function show(){
 let n=0
 const keys=q.value.trim().split(/\s+/).map(norm)
 for(const row of rows){
 const match=(!topic.value||topic.value===row.dataset.group)&&keys.every(k=>norm(row.textContent).includes(k))
 row.hidden=!match||++n>limit
 }
 status.textContent=n?'Showing '+Math.min(n,limit)+' of '+n+' resources':'No matches. Try another term or reset the filters.'
 more.hidden=n<=limit
}
function reset(){limit=8;show()}
q.oninput=topic.onchange=reset
root.querySelector('button').onclick=()=>{q.value=topic.value='';reset();q.focus()}
more.onclick=()=>{limit+=12;show()}
show()
})()
