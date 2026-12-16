'use strict'
importScripts('methods.js','genetics.js')
onmessage=({data:{method,input}})=>{
 try{
  const result=compute(method,input)
  postMessage({result,header:lab[method][5]})
 }catch(e){postMessage({error:e.message})}
}
