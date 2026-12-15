const c=document.querySelector('canvas'),g=c.getContext('2d')
g.scale(2,2)
let seed=412,random=()=>((seed=seed*16807%2147483647)/2147483647)
function dot(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function line(x,y,u,v,color,w){g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
let points=Array.from({length:95},()=>[random()*750,random()*510])
for(let [x,y] of points){for(let [u,v] of points)if(Math.hypot(x-u,y-v)<96)line(x,y,u,v,'#63c6d922',.6);dot(x,y,random()*2,'#65d3ea88')}
g.translate(407,251);g.rotate(-.49)
let atoms=[]
for(let i=-240;i<240;i++){
 let t=i*2.45,phase=t/71+.35
 for(let j=0;j<2;j++){
 let a=phase+Math.PI*j, y=102*Math.cos(a),z=Math.sin(a)
 for(let n=0;n<11;n++)atoms.push([t+16*(random()-.5),y+(random()-.5)*24,z+random()*.19,j,random()*2+.5])
 if(i%7===0){for(let k=0;k<20;k++)atoms.push([t,y*k/20,z*k/20,j,1.75])}
 }
}
atoms.sort((a,b)=>a[2]-b[2])
for(let [x,y,z,j,r] of atoms){
 let v=(z+1)/2
 dot(x,y,r*(.7+.5*v),'hsla('+(j?176:207)+',90%,'+(26+v*51)+'%,'+(.4+.53*v)+')')
 if(v>.77&&r>2.2)dot(x,y,6,'#90fffb12')
}
