const assess=require('../dist/validation.js')
const a=JSON.parse(require('fs').readFileSync(0,'utf8'))
console.log(JSON.stringify(assess(a.input,a.mode,a.h,a.k)))
