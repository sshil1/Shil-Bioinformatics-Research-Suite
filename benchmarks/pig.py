"""Cleveland et al., 2012, G3. Public pig data. No raw data are republished."""
from pathlib import Path
import urllib.request as web,zipfile,io,hashlib,os
target=Path('FileS1.zip')
if not target.exists():
    url='https://www.ebi.ac.uk/europepmc/webservices/rest/PMC3337471/supplementaryFiles'
    with web.urlopen(url,timeout=150) as resp,zipfile.ZipFile(io.BytesIO(resp.read())) as outer:
        print('Supplement inventory',outer.namelist()[:20])
        name=next(x for x in outer.namelist() if x.lower().endswith('.zip'))
        target.write_bytes(outer.read(name))
print('Supplement sha256',hashlib.sha256(target.read_bytes()).hexdigest())
z=zipfile.ZipFile(target)
for n in z.namelist():
    if n.lower().endswith('.txt'):
        with z.open(n) as f:
            print(n,z.getinfo(n).file_size,[(len(s),s[:86]) for s in [f.readline(),f.readline()]])
