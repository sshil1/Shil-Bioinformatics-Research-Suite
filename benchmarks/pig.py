"""Cleveland et al., 2012, G3. Public pig data. No raw data are republished."""
from pathlib import Path
import urllib.request as web,zipfile,io,hashlib,os
target=Path('FileS1.zip')
if not target.exists():
    import xml.etree.ElementTree as ET
    base='https://pmc-oa-opendata.s3.amazonaws.com/'
    keys=[e.text for e in ET.fromstring(web.urlopen(base+'?list-type=2&prefix=PMC3337471.').read()).findall('.//{*}Key')]
    print('Supplement inventory',keys[:25])
    name=next(x for x in keys if x.lower().endswith('.zip'))
    with web.urlopen(base+name,timeout=180) as resp:
        target.write_bytes(resp.read())
print('Supplement sha256',hashlib.sha256(target.read_bytes()).hexdigest())
z=zipfile.ZipFile(target)
if hashlib.sha256(target.read_bytes()).hexdigest()!='371ba8d7b9543d5475f556bd6346fdffe20acf28294a1dfacb6ebab21459b318':
    raise ValueError('Unexpected input archive')
import csv,json,numpy as np,subprocess,time
def records(name):
    return csv.DictReader(io.TextIOWrapper(z.open('FileS1/'+name+'.txt'),encoding='utf-8-sig'))
sire={r['ID']:r['SIRE'] for r in records('pedigree') if r['SIRE'] not in ('','0','.')}
ph={r['ID']:float(r['t3']) for r in records('phenotypes') if r['t3'] not in ('','.','NA') and r['ID'] in sire}
geno={}
with z.open('FileS1/genotypes.txt') as g:
    width=len(g.readline().rstrip().split(b','))-1
    idx=np.linspace(0,width-1,2000,dtype=int)
    for line in g:
        key,data=line.rstrip().split(b',',1)
        if key.decode() in ph:
            vals=data.split(b',')
            assert len(vals)==width
            geno[key.decode()]=[int(v) if v in (0,1,2) else -1 for v in (float(vals[j]) if vals[j] not in (b'.',b'NA',b'') else -1 for j in idx)]
ids=sorted(geno,key=lambda i:hashlib.sha256(('Shil23:'+i).encode()).digest())[:500]
x=np.array([geno[i] for i in ids],float)
y=np.array([ph[i] for i in ids])
groups=np.array([sire[i] for i in ids])
print('panel eligible, width, n, families, masked cells',len(geno),width,len(ids),len(set(groups)),int((x<0).sum()))
assert len(ids)==500 and len(set(groups))>=5 and np.isfinite(y).all()
lines=[','.join([i,sire[i],str(ph[i])]+[str(j) if j>=0 else '.' for j in geno[i]]) for i in ids]
start=time.perf_counter()
payload=json.dumps(dict(input='\n'.join(lines),mode='family',h=.30,k=5))
a=json.loads(subprocess.check_output(['node','benchmarks/cv.cjs'],input=payload,text=True))
print('time_ms including Node startup',round(1000*(time.perf_counter()-start)))
lookup={r['id']:r for r in a['results']}
f=np.array([lookup[i]['fold'] for i in ids])
pred=np.array([lookup[i]['pred'] for i in ids])
assert all(len(set(f[groups==g]))==1 for g in set(groups))
yp=np.zeros(len(y))
for j in range(1,6):
    tr=f!=j
    xx=np.where(x<0,np.nan,x)
    means=np.nanmean(xx[tr],axis=0)
    ok=(means>0)&(means<2)
    zc=np.nan_to_num(xx[:,ok]-means[ok])
    p=means[ok]/2
    G=zc@zc.T/(2*p@(1-p))
    V=G[tr][:,tr]+np.eye(tr.sum())*(.7/.3)
    b=np.linalg.solve(V,np.column_stack([y[tr],np.ones(tr.sum())]))
    mu=b[:,0].sum()/b[:,1].sum()
    yp[~tr]=mu+G[~tr][:,tr]@(b[:,0]-mu*b[:,1])
    print('fold metrics',a['folds'][j-1])
print('pig metrics',a['overall'])
print('max delta',abs(yp-pred).max())
np.testing.assert_allclose(yp,pred,atol=1e-8,rtol=0)
print('observed baseline and model RMSE',np.sqrt(np.mean((y-np.array([y[f!=j].mean() for j in f]))**2)),np.sqrt(np.mean((yp-y)**2)))
