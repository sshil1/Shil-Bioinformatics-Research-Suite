options(digits=16)
print(R.version.string)
for(pkg in c("ape","vegan","rrBLUP"))print(paste(pkg,packageVersion(pkg)))
out=function(x,file)write.table(x,file,sep=",",col.names=FALSE,row.names=FALSE,quote=FALSE)
load("cattle.RData")
x=cattle$geno
stopifnot(all(dim(x)==c(500,7250)),all(is.na(x)|x%in%c("AA","AB","BB")))
g=matrix(match(x,c("AA","AB","BB"))-1,nrow(x))
write.table(g,"cow.tsv",sep="\t",quote=FALSE,row.names=FALSE,na=".")
g=g[,colSums(is.na(g))==0]
g=g[,colMeans(g)>0 & colMeans(g)<2,drop=FALSE]
print(dim(g))
out(cbind(seq_len(nrow(g)),g),"grm.csv")
out(rrBLUP::A.mat(g-1),"grm.ref")
load("microbov.rda")
a=attr(microbov,"tab");loc=attr(microbov,"loc.fac")
write.table(a,"micro.tsv",sep="\t",quote=FALSE,row.names=FALSE,na=".")
stopifnot(nrow(a)==704,length(unique(loc))==30)
for(i in seq_along(unique(loc))){
 z=a[,loc==unique(loc)[i],drop=FALSE]
 z=z[complete.cases(z),,drop=FALSE]
 stopifnot(all(rowSums(z)==2))
 v=t(apply(z,1,function(x)rep(seq_along(x),x)))
 out(cbind(seq_len(nrow(v)),v),paste0("str",i,".csv"))
 out(matrix(c(mean(v[,1]!=v[,2]),vegan::diversity(colSums(z),index="simpson")),1),paste0("str",i,".ref"))
}
dna=ape::read.nexus.data("goat.nex")
seqs=do.call(rbind,dna)
stopifnot(all(dim(seqs)==c(22,1179)))
keep=apply(seqs,2,function(x)all(tolower(x)%in%c("a","c","g","t")))
hap=apply(seqs[,keep,drop=FALSE],1,paste,collapse="")
counts=as.numeric(table(hap))
print(c(retained=sum(keep),haplotypes=length(counts)))
out(matrix(c("Goat",counts),1),"community.csv")
out(matrix(c(vegan::diversity(counts),exp(vegan::diversity(counts)),length(counts),sum(counts)),1),"community.ref")
x=matrix(c(1,2,3,0,2,5,0,0,4,1,8,3),nrow=3)
out(cbind(1:3,x),"beta.csv")
out(as.matrix(vegan::vegdist(x/rowSums(x),method="bray")),"beta.ref")
