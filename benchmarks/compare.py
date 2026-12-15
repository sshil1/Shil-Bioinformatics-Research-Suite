"""Run from any directory with Node.js, NumPy, SciPy and scikit-learn."""
from pathlib import Path
import numpy as np, scipy, sklearn, subprocess, json, itertools
from scipy.spatial.distance import pdist,squareform
from scipy.stats import entropy
from sklearn.kernel_ridge import KernelRidge
from sklearn.preprocessing import normalize
here=Path(__file__).resolve().parent
js='\n'.join((here.parent/'dist'/n).read_text() for n in ('methods.js','genetics.js'))
def run(k,data):
    s='\n'.join(','.join(map(str,row)) for row in data)
    script=js+'\nconsole.log(JSON.stringify(compute('+json.dumps(k)+','+json.dumps(s)+')))'
    return json.loads(subprocess.check_output(['node'],input=script,text=True))
stats={}
def test(k,a,b):
    a,b=np.asarray(a,float),np.asarray(b,float)
    assert a.shape==b.shape and np.isfinite(a).all() and np.isfinite(b).all()
    e=float(abs(a-b).max())
    assert e<=1e-8,(k,e)
    n,m=stats.get(k,(0,0))
    stats[k]=(n+a.size,max(m,e))
rng=np.random.default_rng(20261215)
for n,m in [(7,18),(19,47),(40,128)]:
    X=rng.binomial(2,rng.uniform(.05,.95,m),(n,m))
    X[:,0]=2
    p=X.mean(axis=0)/2
    G=(X-2*p)@(X-2*p).T/(2*p@(1-p))
    test('grm',[a[1:] for a in run('grm',[[i,*x] for i,x in enumerate(X)])],G)
    y=rng.normal(35,8,n)
    t=np.arange(n-3)
    for h in (.15,.4,.8):
        K=G[np.ix_(t,t)]
        alpha=(1-h)/h
        M=np.linalg.inv(K+alpha*np.eye(len(t)))
        mu=M.sum(axis=0)@y[t]/M.sum()
        fit=KernelRidge(alpha=alpha,kernel='precomputed').fit(K,y[t]-mu)
        gebv=fit.predict(G[:,t])
        rows=run('gblup',[[i,y[i] if i in t else '.',h,*x] for i,x in enumerate(X)])
        test('gblup',[a[1:4] for a in rows],np.column_stack([gebv,gebv+mu,np.full(n,mu)]))
    C=rng.integers(0,80,size=(n,m))
    D=normalize(C,norm='l1')
    raw=[[i,*x] for i,x in enumerate(C)]
    test('beta',[a[1:] for a in run('beta',raw)],squareform(pdist(D,'braycurtis')))
    test('community',[a[1] for a in run('community',raw)],entropy(C,axis=1))
    hs=np.mean(1-(D**2).sum(axis=1));ht=1-D.mean(axis=0)@D.mean(axis=0)
    test('gst',run('gst',raw)[0][1:],[(ht-hs)/ht,hs,ht])
    # Independent path propagation of founder and Mendelian sampling variances
    B=np.eye(n);V=np.ones(n);ped=[]
    for i in range(n):
        s,d=rng.choice(i,2,replace=False) if i>=3 else (-1,-1)
        if i==3:d=-1
        ped.append([i+1,s+1,d+1])
        for j in (s,d):
            if j>=0:
                B[i]+=B[j]/2
                V[i]-=np.sum(B[j]**2*V)/4
    A=(B*V)@B.T
    test('pedigree',[a[1:] for a in run('pedigree',ped)],np.column_stack([A.diagonal()-1,A]))
    S=rng.integers(106,110,(n,2))
    f=np.unique(S,return_counts=True)[1]/(2*n)
    he=1-f@f;ho=np.mean(S[:,0]!=S[:,1])
    pic=he-2*sum((x*y)**2 for x,y in itertools.combinations(f,2))
    test('strstats',run('strstats',[[i,*x] for i,x in enumerate(S)])[0][1:],[pic,ho,he,1-ho/he,len(f)])
    fc=rng.normal(size=n);q=rng.uniform(.00001,.1,n)
    out=run('volcano',[[i,x,z] for i,(x,z) in enumerate(zip(fc,q))])
    test('volcano',[[r[4],r[3]!='Outside filter'] for r in out],np.column_stack([-np.log10(q),(q<=.05)&(abs(fc)>=1)]))
# Exhaustive two-allele ordered parents, unordered compatible offspring
freq={111:.3,113:.7}
gen=list(itertools.combinations_with_replacement(freq,2))
data=[];ref=[]
for dam,sire,kid in itertools.product(gen,repeat=3):
    def prob(pair):
        return sum(tuple(sorted(ab))==kid for ab in itertools.product(dam,pair))/4
    den=sum(freq[x]*freq[y]*prob((x,y)) for x,y in itertools.product(freq,repeat=2))
    if den:
        ref.append([prob(sire)/den,prob(sire),den])
        data.append([len(data),*kid,*dam,*sire,*map(freq.get,kid)])
test('parent',[[r[1],r[3],r[4]] for r in run('parent',data)[:-1]],ref)
test('parent',[run('parent',[['A',114,116,114,118,116,118,.25,.2],['B',120,120,120,122,120,120,.1,.1]])[-1][1]],[25])
print('Node',subprocess.check_output(['node','-v'],text=True).strip(),'NumPy',np.__version__,'SciPy',scipy.__version__,'scikit-learn',sklearn.__version__)
for k,(n,e) in stats.items():print(k,n,'%.4g'%e)
print('Total',sum(n for n,e in stats.values()))
