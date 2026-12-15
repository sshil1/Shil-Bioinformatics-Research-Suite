'use strict'
const sum=a=>a.reduce((s,x)=>s+x,0)
function check(ok,msg){if(!ok)throw Error(msg)}
function numbers(a,integer=false){
 const v=a.map(Number)
 check(a.every((x,i)=>/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(x)&&Number.isFinite(v[i])&&Math.abs(v[i])<=1e12&&(!integer||Number.isSafeInteger(v[i])&&v[i]>=0)),integer?'Expected nonnegative whole numbers.':'Check numeric fields. Maximum magnitude is 10¹².')
 return v
}
const lab={
 breeding:['Selection response','Breeding','Trait, population mean, selected parent mean, narrow-sense heritability','Milk_kg,3200,3600,0.3\nWeight_kg,24,27,0.4\nFleece_kg,3,3.6,0.25','The breeder’s equation estimates response as heritability × selection differential. The selected mean represents both parental contributions. Use a common environment and the same trait units within each row. These estimates are not individual genomic breeding values.', ['Trait','Response','Differential','Expected mean'],a=>{
 const [m,s,h]=numbers(a);check(h>=0&&h<=1,'Heritability must be between 0 and 1.');return [(s-m)*h,s-m,m+(s-m)*h]}],
 diversity:['Population diversity','Genetics','Population followed by counts of each allele at one locus. Use at least two columns of counts.','North,42,18,10,0\nSouth,24,26,12,8\nWest,50,8,7,5','Expected heterozygosity is one minus the sum of squared allele frequencies. Effective allele number is the reciprocal of that sum. Counts represent observed gene copies. No small-sample correction is applied.', ['Group','Expected H','Effective alleles','Gene copies'],a=>{
 const v=numbers(a,true),n=sum(v);check(n>0,'Supply at least one gene copy.');const q=sum(v.map(x=>(x/n)**2));return [1-q,1/q,n]}],
 str:['STR trio compatibility','Genetics','Locus, offspring allele 1, allele 2, dam allele 1, allele 2, sire allele 1, allele 2. Use binned allele labels.','Locus_A,114,120,114,116,118,120\nLocus_B,138,140,138,142,144,146\nLocus_C,151,151,151,153,149,151','A score of 1 means one offspring allele can come from each parent in either order. A score of 0 flags an inconsistency. Check allele bins, missing data, null alleles and scoring errors before interpretation. Compatibility alone cannot establish parentage.', ['Locus','Compatible','Review'],a=>{
 check(a.every(x=>!/^(-|0|\.|NA|N\/A|null|unknown|-9)$/i.test(x)),'Use complete allele calls.');const [x,y]=a,m=a.slice(2,4),f=a.slice(4),ok=m.includes(x)&&f.includes(y)||m.includes(y)&&f.includes(x);return [+ok,ok?'Consistent':'Check calls']}],
 assembly:['Assembly continuity','Sequencing','Assembly label followed by positive contig lengths in bp. Each assembly may have a different number of contigs.','Draft_A,9000,5000,4000,2000,1000\nDraft_B,14500,4200,2200,100\nDraft_C,6000,5000,4000,3000,2000,1000','Contigs are sorted from longest to shortest. Nx gives the length at which the cumulative span reaches x% of the assembly. L50 counts contigs through N50. Continuity cannot measure sequence accuracy or completeness.', ['Assembly','N50 (bp)','L50','N90 (bp)','Span (bp)'],a=>{
 let v=numbers(a,true).sort((x,y)=>y-x),n=sum(v);check(v.at(-1)>0&&Number.isSafeInteger(n),'Use positive lengths with total span below 2⁵³.');let s=0,i=0;while(s<n/2)s+=v[i++];let j=i;while(s<n*.9)s+=v[j++];return [v[i-1],i,v[j-1],n]}],
 expression:['RNA-seq result review','Expression','Gene ID, log2 fold change, adjusted P value. Supply complete rows from a fitted model.','Gene_A,2.4,0.001\nGene_B,-1.8,0.02\nGene_C,0.6,0.03\nGene_D,-1.2,0.3','Rows pass when adjusted P ≤ 0.05 and absolute log₂ fold change ≥ 1. Direction follows the supplied contrast. This summary uses precomputed adjusted values and does not fit a model.', ['Gene','Log₂ FC','Adjusted P','Selection'],a=>{
 let [fc,p]=numbers(a);check(p>=0&&p<=1,'Adjusted P must be between 0 and 1.');return [fc,p,p<=.05&&Math.abs(fc)>=1?(fc>0?'Up':'Down'):'Outside filter']}],
 community:['Community diversity','Microbiome','Sample followed by taxon counts in the same order for every sample.','Rumen_A,25,20,10,5,0\nRumen_B,12,12,12,12,12\nRumen_C,45,5,5,3,2','Shannon entropy uses natural logarithms of positive proportions. Effective richness is exp(H). Observed richness counts positive taxa. Compare samples at comparable depth and taxonomic resolution.', ['Sample','Shannon H','Effective richness','Observed richness','Reads'],a=>{
 let v=numbers(a,true).filter(Boolean),n=sum(v);check(n>0,'Sample has zero reads.');let H=sum(v.map(x=>-x/n*Math.log(x/n)));return [H,Math.exp(H),v.length,n]}],
 figure:['Figure studio','Visualisation','Label, numeric value. Use comparable units across rows.','Group_A,12.1\nGroup_B,19.4\nGroup_C,15.8','Values are plotted as supplied on a linear scale that includes zero. Use descriptive labels and specify units in the figure title. This plot does not estimate uncertainty.', ['Label','Value'],a=>numbers(a)]
}
function basicCompute(k,text){
 check(Object.hasOwn(lab,k),'Unknown method.')
 check(text.trim()&&text.length<=2000000,'Enter data up to two million characters.')
 const lines=text.trim().split(/\r?\n/),seen=new Set()
 check(lines.length<=10000,'Maximum 10,000 rows.')
 let width={breeding:3,str:6,expression:2,figure:1}[k]
 return lines.map((s,i)=>{
 try{
 const [name,...a]=s.split(/[,\t]/).map(x=>x.trim())
 check(name&&name.length<=80&&!seen.has(name)&&!/[\x00-\x1F]/.test(name),'Use unique labels of up to 80 characters.');seen.add(name)
 if(k!=='assembly')width??=a.length
 check((k==='assembly'||width===a.length)&&a.length>=(['diversity','community'].includes(k)?2:1),'Check the number of columns.')
 return [name,...lab[k][6](a)]
 }catch(e){throw Error('Row '+(i+1)+' — '+e.message)}
 })
}
