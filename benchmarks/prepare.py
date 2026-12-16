import os
os.makedirs("livest",exist_ok=True)
from collections import Counter
import numpy as np,pandas as pd
from scipy.stats import entropy
x=pd.read_csv('cow.tsv',sep='\t',na_values='.').dropna(axis=1)
x=x.loc[:,(x.mean()>0)&(x.mean()<2)]
print(x.shape)
x.index+=1
x.to_csv('livest/grm.csv',header=False)
y=x.values;p=y.mean(0)/2
np.savetxt('livest/grm.ref',(y-2*p)@(y-2*p).T/(2*p@(1-p)),delimiter=',')
x=pd.read_csv('micro.tsv',sep='\t',na_values='.')
print(x.shape)
total=0
for i,n in enumerate(dict.fromkeys(c.split('.')[0] for c in x),1):
 a=x[[c for c in x if c.startswith(n+'.')]].dropna().values.astype(int)
 assert (a.sum(1)==2).all()
 v=np.array([np.repeat(np.arange(1,len(t)+1),t) for t in a]);total+=len(v)
 f=a.sum(0)/a.sum()
 np.savetxt(f'livest/str{i}.csv',np.column_stack([np.arange(1,len(v)+1),v]),delimiter=',',fmt='%d')
 np.savetxt(f'livest/str{i}.ref',[[np.mean(v[:,0]!=v[:,1]),1-f@f]],delimiter=',')
print(i,total)
seqs=[s.split()[1].upper() for s in open('goat.nex') if s.strip().startswith('BBG_')]
c=np.array([list(s) for s in seqs]);c=c[:,np.isin(c,list("ACGT")).all(0)]
f=list(Counter(map(tuple,c)).values())
print(c.shape,f,entropy(f),np.exp(entropy(f)))
open('livest/community.csv','w').write('Goat,'+','.join(map(str,f)))
np.savetxt('livest/community.ref',[[entropy(f),np.exp(entropy(f)),len(f),sum(f)]],delimiter=',')
from scipy.spatial.distance import pdist,squareform
d=np.array([1,2,3,0,2,5,0,0,4,1,8,3]).reshape(3,4,order='F')
np.savetxt('livest/beta.csv',np.column_stack([[1,2,3],d]),delimiter=',',fmt='%d')
np.savetxt('livest/beta.ref',squareform(pdist(d/d.sum(1)[:,None],'braycurtis')),delimiter=',')
