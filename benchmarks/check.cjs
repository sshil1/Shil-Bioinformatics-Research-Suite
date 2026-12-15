const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const source=['methods','genetics'].map(s=>fs.readFileSync(path.join(__dirname,'../dist',s+'.js'),'utf8')).join('\n')
const {compute,lab}=Function(source+'\nreturn {compute,lab}')()
for(const [key,m] of Object.entries(lab)){
 const a=compute(key,m[3])
 assert(a.length&&a.every(row=>row.length===m[5].length))
 assert.throws(()=>compute(key,m[3]+'\n'+m[3]))
}
for(const [k,x] of [['grm','A,1,0\nB,3,1'],['grm','A,0\nB,0'],['gblup','A,.,0.3,0\nB,.,0.3,2'],['pedigree','A,B,0\nB,0,0'],['gst','A,1,0\nB,2,0'],['parent','L,1,2,3,4,1,2,0.2,0.3'],['beta','A,0,0\nB,0,1'],['strstats','A,.,123'],['volcano','Gene,2,-1']])assert.throws(()=>compute(k,x))
assert.equal(compute('pedigree',lab.pedigree[3]).at(-1)[1],.25)
assert.equal(compute('volcano','G,1,0.05')[0][3],'Up')
console.log('15 demos, duplicate rows, invalid inputs and boundary checks passed')
