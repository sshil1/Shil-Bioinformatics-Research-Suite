function advancedPlot(k,rows){
 const title=escapeXML(el('title').value.slice(0,52))
 let svg='<svg xmlns="http://www.w3.org/2000/svg" width="740" height="570" viewBox="0 0 740 570" style="height:auto" role="img" font-family="Arial,sans-serif" fill="#16374a"><title>'+title+'</title><rect width="740" height="570" fill="white"/><text x="24" y="28" font-size="15" font-weight="bold">'+title+'</text>'
 const label=(x,y,s)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="14">'+escapeXML(s)+'</text>'
 if(k==='volcano'){
 const limit=Math.max(1.5,...rows.map(r=>Math.abs(r[1])))*1.06,top=Math.max(2,...rows.map(r=>r[4]))*1.06,X=x=>380+x/limit*300,Y=y=>485-395*y/top
 for(let i=0;i<=4;i++)svg+=label(80+i*150,510,fmt((i/2-1)*limit))+label(40,490-395*i/4,fmt(top*i/4))
 svg+='<path stroke="#566f80" fill="none" d="M80 90V485H680"/><path stroke="#809eae" stroke-dasharray="5 4" d="M80 '+Y(-Math.log10(.05))+'H680 M'+X(-1)+' 90V485 M'+X(1)+' 90V485"/>'+label(380,544,'log₂ fold change')+label(116,64,'−log₁₀ adjusted P')
 for(const [i,s] of ['Down','Outside filter','Up'].entries())svg+='<circle cx="'+(310+i*135)+'" cy="59" r="6" fill="'+['#1768ab','#8297a1','#b34521'][i]+'"/>'+label(365+i*135,64,s)
 for(const [id,x,p,s,y] of rows)svg+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="'+(rows.length>500?2.6:5)+'" opacity=".76" fill="'+({Up:'#b34521',Down:'#1768ab'}[s]||'#8297a1')+'"><title>'+escapeXML(id)+' · '+fmt(x)+' · '+fmt(p)+'</title></circle>'
 txt('scope',rows.filter(r=>r[3]==='Up').length+' up and '+rows.filter(r=>r[3]==='Down').length+' down among '+rows.length+' genes. Dashed lines mark |log₂ FC| = 1 and adjusted P = 0.05.')
 }else{
 const n=Math.min(24,rows.length),w=430/n,L=Math.max(1,...rows.map(a=>Math.max(...a.slice(1).map(Math.abs))))
 for(let i=0;i<n;i++){
 const name=rows[i][0].slice(0,12)
 svg+=label(98,83+w*(i+.5),name)+label(183+w*(i+.5),64,i+1)
 for(let j=0;j<n;j++){
 let v=rows[i][j+1],x=183+j*w,y=78+i*w
 svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+w+'" fill="'+(v<0?'#ce612d':'#048780')+'" opacity="'+(.06+.94*Math.abs(v)/L)+'" stroke="white"><title>'+escapeXML(rows[i][0]+' × '+rows[j][0])+' · '+fmt(v)+'</title></rect>'
 if(n<=9)svg+=label(x+w/2,y+w/2+5,v.toFixed(2))
 }}
 svg+=label(376,541,'Column numbers follow row order · colour intensity scales to '+fmt(L))
 txt('scope','First '+n+' of '+rows.length+' IDs. Teal indicates positive values and orange indicates negative values. The CSV contains the full matrix.')
 }
 el('chart').innerHTML=svg+'</svg>'
}
