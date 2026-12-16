'use strict'
const markers='A,0,1,0,2,1,0\nB,2,0,1,0,1,2\nC,1,1,2,0,0,2\nD,0,2,0,2,2,1\nE,2,1,2,1,0,0'
const markerHint='Animal ID then complete 0/1/2 autosomal alternate allele dosages. Keep marker order fixed. Limit 500 animals and 10,000 markers.'
const gnote='VanRaden method 1 uses sample allele frequencies across all animals. The denominator is twice the sum of p(1−p). Monomorphic markers contribute zero. Values are relative to this sample.'
const extended={
 gst:['Population differentiation','Genetics','One population per row. Enter its name then allele counts for one shared locus in fixed order.','East,12,18,10\nWest,24,8,8\nNorth,6,20,4','Nei’s descriptive GST uses equally weighted population frequencies. HS is mean within-population expected heterozygosity and HT is the diversity of mean frequencies. No finite-sample correction.',['Locus','GST','HS','HT'],r=>{
 check(r.length>=2&&r[0].length>=3,'Use at least two groups and two allele columns.')
 const f=r.map(([, ...a])=>{let v=numbers(a,true),n=sum(v);check(n>0,'Each population needs observations.');return v.map(x=>x/n)})
 const H=v=>1-sum(v.map(x=>x*x)),hs=sum(f.map(H))/f.length,ht=H(f[0].map((_,i)=>sum(f.map(v=>v[i]))/f.length))
 check(ht>0,'GST is undefined at a fixed locus.');return [['Shared locus',(ht-hs)/ht,hs,ht]]
 }],
 grm:['Genomic relationship matrix','Breeding',markerHint,markers,gnote,[],r=>matrix('grm',r,genomic(r))],
 gblup:['Genomic prediction · GBLUP','Breeding','ID, phenotype (dot for unobserved), heritability (same value in every row), then dosages. '+markerHint.slice(15).replace('complete','Complete'),markers.split('\n').map((s,i)=>s.replace(',',','+[18,12,14,21,'.'][i]+',0.4,')).join('\n'),gnote+' An intercept-only GBLUP estimates the mean by GLS and solves with λ = (1−h²)/h². Supply pre-adjusted phenotypes and an external heritability. Use held-out animals for validation. Predictions are exploratory.',['Animal','GEBV','Mean + GEBV','Intercept','Role'],predict],
 pedigree:['Pedigree and inbreeding','Breeding','ID, sire ID, dam ID. Use 0 for unknown parents. List parents before progeny. Up to 1,000 animals.','A,0,0\nB,0,0\nC,A,B\nD,A,B\nE,C,D','Tabular additive relationship matrix with unrelated, non-inbred founders. Inbreeding F equals half the parental relationship. Unknown parents contribute zero relatedness. The last columns contain the full A matrix.',[],pedigree],
 strstats:['Microsatellite diversity','Genetics','One locus per analysis. Enter animal ID and two binned allele labels. Exclude missing genotypes.','A,114,116\nB,116,116\nC,114,118\nD,116,118','Allele frequencies use all called copies. Ho is the heterozygote fraction. He uses 1 − Σp². PIC subtracts the pairwise ambiguity term 2Σᵢ<ⱼ pᵢ²pⱼ². F is the descriptive deficit 1 − Ho/He.',['Locus','PIC','Ho','He','F','Alleles'],r=>{
 let counts=new Map(),h=0
 for(const [,a,b] of r){check(b&&validAlleles([a,b]),'Provide two complete alleles.');h+=a!==b;for(const x of [a,b])counts.set(x,(counts.get(x)||0)+1)}
 const q=[...counts.values()].map(n=>(n/(2*r.length))**2),he=1-sum(q),ho=h/r.length
 return [['Locus',he-sum(q)**2+sum(q.map(x=>x*x)),ho,he,he?1-ho/he:'Undefined',q.length]]
 }],
 parent:['STR parentage likelihood','Genetics','Locus, offspring pair, dam pair, candidate sire pair, then reference frequencies for the offspring’s first and second alleles. Use independent autosomal loci.','A,114,116,114,118,116,118,0.25,0.2\nB,120,120,120,122,120,120,0.1,0.1','Likelihood ratio for the observed offspring given the dam and candidate versus the same dam and a random unrelated sire. Assumes valid population frequencies, random mating, Mendelian segregation, independent loci, no mutation or error. Combined log10 LR is a sum. No assignment threshold or posterior probability is implied.',['Locus','LR','Log10 LR','Candidate probability','Random probability'],trio],
 volcano:['RNA-seq volcano plot','Expression','Gene, log2 fold change, adjusted P. Use a fitted contrast. Up to 10,000 complete rows.','G1,-2.8,0.00004\nG2,-1.1,0.02\nG3,-0.55,0.003\nG4,0.1,0.85\nG5,0.6,0.32\nG6,1.2,0.03\nG7,2,0.0002\nG8,2.6,0.000001\nG9,-1.6,0.15',lab.expression[4]+' Vertical axis uses −log10 adjusted P with a display floor of 1e−300. Hover over a point to see its gene.', ['Gene','Log₂ FC','Adjusted P','Selection','−log10 P adj.'],r=>basicCompute('expression',r.map(x=>x.join(',')).join('\n')).map(a=>[...a,-Math.log10(Math.max(1e-300,a[2]))])],
 beta:['Microbiome beta diversity','Microbiome','Sample ID then taxon counts in matching order. Up to 200 samples and 2,000 taxa.','R1,10,12,8,0\nR2,15,5,10,0\nR3,0,0,20,10\nR4,0,2,8,20','Each sample is converted to proportions. Bray–Curtis dissimilarity is half the L1 distance between those profiles. No rarefaction or inferential testing is performed.',[],r=>{
 check(r.length>=2&&r.length<=200&&r[0].length<=2001,'Use 2–200 samples and at most 2,000 taxa.')
 const f=r.map(([, ...a])=>{let v=numbers(a,true),n=sum(v);check(n>0,'Remove empty samples.');return v.map(x=>x/n)})
 return matrix('beta',r,f.map(a=>f.map(b=>sum(a.map((x,i)=>Math.abs(x-b[i])))/2)))
 }]
}
Object.assign(lab,extended)
function compute(k,text){
 if(!Object.hasOwn(extended,k))return basicCompute(k,text)
 check(text.trim()&&text.length<=12000000,'Supply up to twelve million characters.')
 const seen=new Set(),r=text.trim().split(/\r?\n/).map(s=>s.split(/[,\t]/).map(v=>v.trim()))
 check(r.length<=10000,'Use at most 10,000 rows.')
 const width=({strstats:3,volcano:3,parent:9,pedigree:3})[k]||r[0].length
 for(const [i,a] of r.entries()){
 check(a.length===width&&width>=2&&a.every(v=>v&&v.length<=80&&!/[\x00-\x1f]/.test(v))&&!seen.has(a[0]),'Row '+(i+1)+' — use unique IDs, complete values up to 80 characters and consistent columns.')
 seen.add(a[0])
 }
 return lab[k][6](r)
}
function matrix(k,r,m){lab[k][5]=['ID',...r.map(a=>a[0])];return m.map((v,i)=>[r[i][0],...v])}
const dot=(a,b)=>sum(a.map((x,i)=>x*b[i]))
function genomic(r){
 check(r.length>=2&&r.length<=500&&r[0].length<=10001,'Use 2–500 animals and at most 10,000 SNPs.')
 const n=r.length,l=r[0].length-1,m=new Float64Array(l)
 const z=r.map(row=>{
 const a=new Float64Array(l)
 for(let j=0;j<l;j++){
 const v=row[j+1];check(v==='0'||v==='1'||v==='2','Dosages must be 0, 1 or 2.')
 a[j]=Number(v);m[j]+=a[j]
 }
 return a
 })
 let s=0
 for(let j=0;j<l;j++){m[j]/=n;s+=m[j]*(1-m[j]/2)}
 check(s>0,'At least one SNP must segregate.')
 for(const a of z)for(let j=0;j<l;j++)a[j]-=m[j]
 const out=Array.from({length:n},()=>Array(n))
 for(let i=0;i<n;i++)for(let j=0;j<=i;j++){
 const a=z[i],b=z[j];let value=0
 for(let t=0;t<l;t++)value+=a[t]*b[t]
 out[i][j]=out[j][i]=value/s
 }
 return out
}
function predict(r){
 check(r[0].length>=4,'Include phenotype, heritability and SNPs.')
 const h=numbers([r[0][2]])[0],ix=r.map((a,i)=>i).filter(i=>r[i][1]!=='.')
 check(ix.length>=2&&h>=.001&&h<=.999&&r.every(a=>numbers([a[2]])[0]===h),'Use at least two phenotypes and one common heritability from 0.001 to 0.999.')
 const y=numbers(ix.map(i=>r[i][1])),g=genomic(r.map(([id,p,h,...a])=>[id,...a]))
 const v=ix.map((i,t)=>[...ix.map(j=>g[i][j]+(i===j?(1-h)/h:0)),1,y[t]])
 for(let i=0;i<v.length;i++){
 const d=v[i][i];check(d>1e-12,'Ill-conditioned system.')
 v[i]=v[i].map(x=>x/d)
 for(let j=0;j<v.length;j++)if(i!==j){const f=v[j][i];for(let l=i;l<v[j].length;l++)v[j][l]-=f*v[i][l]}
 }
 const mu=sum(v.map(a=>a.at(-1)))/sum(v.map(a=>a.at(-2))),u=v.map(a=>a.at(-1)-mu*a.at(-2))
 return r.map(([id,y],i)=>{const b=dot(ix.map(j=>g[i][j]),u);return [id,b,mu+b,mu,y==='.'?'Prediction':'Training']})
}
function pedigree(r){
 check(r.length<=1000,'Limit 1,000 animals.')
 const ids=new Map(),a=r.map(()=>r.map(()=>0))
 r.forEach(([id,s,d],i)=>{
 check(id!=='0'&&(s==='0'||ids.has(s))&&(d==='0'||ids.has(d))&&(s!==d||s==='0'),'Check the parent order or IDs for '+id+'.')
 const p=ids.get(s),q=ids.get(d)
 for(let j=0;j<i;j++)a[i][j]=a[j][i]=((a[p]?.[j]||0)+(a[q]?.[j]||0))/2
 a[i][i]=1+(a[p]?.[q]||0)/2;ids.set(id,i)
 })
 lab.pedigree[5]=['ID','F',...ids.keys()];return a.map((v,i)=>[r[i][0],v[i]-1,...v])
}
const validAlleles=a=>a.every(x=>!/^(-|0|\.|NA|N\/A|null|unknown|-9)$/i.test(x))
function trio(r){
 let total=0
 const rows=r.map(([id,x,y,m,n,a,b,p,q])=>{
 const [px,py]=numbers([p,q])
 check(validAlleles([x,y,m,n,a,b])&&px>0&&py>0&&px<=1&&py<=1&&(x===y?px===py:px+py<=1+1e-12),'Check alleles and reference frequencies at '+id+'.')
 const t=(x,a,b)=>((x===a)+(x===b))/2,P=(u,v)=>t(x,m,n)*v+(x===y?0:t(y,m,n)*u)
 const num=P(t(x,a,b),t(y,a,b)),den=P(px,py)
 check(den>0,'Dam incompatible or invalid frequencies at '+id+'.')
 const lr=num/den;check(Number.isFinite(lr),'Frequency too small.');total+=Math.log10(lr)
 return [id,lr,lr?Math.log10(lr):'−∞',num,den]
 })
 return [...rows,['Combined',total>308?'Overflow':total< -323&&isFinite(total)?'Underflow':10**total,isFinite(total)?total:'−∞','—','—']]
}
