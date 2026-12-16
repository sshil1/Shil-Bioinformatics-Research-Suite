const fs=require('fs'), path=require('path'), os=require('os')
function load(dir){return Function(['methods','genetics'].map(n=>fs.readFileSync(path.join(dir,n+'.js'),'utf8')).join('\n')+'\nreturn compute')()}
const old=load(process.argv[2]),now=load(path.join(__dirname,'../dist'))
console.log(process.version,os.platform(),os.arch(),os.cpus()[0].model)
function fixture(n,m){let seed=128;return Array.from({length:n},(_,i)=>'B'+i+','+Array.from({length:m},()=>((seed=(seed*16807)%2147483647)%3)).join(',')).join('\n')}
function run(fn,x){let t=performance.now(),y=fn('grm',x);return [Math.round(performance.now()-t),y]}
const x=fixture(200,2000),a=[],b=[]
run(old,x);run(now,x)
let delta=0
for(let i=0;i<7;i++){
 let pairs=i%2?[run(now,x),run(old,x)].reverse():[run(old,x),run(now,x)]
 a.push(pairs[0][0]);b.push(pairs[1][0])
 pairs[0][1].forEach((r,j)=>r.slice(1).forEach((v,k)=>delta=Math.max(delta,Math.abs(v-pairs[1][1][j][k+1]))))
}
let med=x=>x.slice().sort((a,b)=>a-b)[3]
console.log('GRM 200 x 2000 ms, one warm-up per version, alternating order')
console.log('2.1',a.join(' '),'median',med(a))
console.log('2.2',b.join(' '),'median',med(b),'max delta',delta)
if(!(delta<1e-8)) throw Error('mismatch')
const [t,y]=run(now,fixture(500,10000))
if(y.length!==500||y.some(r=>r.length!==501||!r.slice(1).every(Number.isFinite)))throw Error('invalid matrix')
console.log('2.2 GRM 500 x 10000 ms',t,'process peak RSS KiB',process.resourceUsage().maxRSS)
