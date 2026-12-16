importScripts('validation.js')
onmessage=({data})=>{try{postMessage(assess(...data))}catch(e){postMessage({error:e.message})}}
