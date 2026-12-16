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
for n in z.namelist():
    if n.lower().endswith('.txt'):
        with z.open(n) as f:
            print(n,z.getinfo(n).file_size,[(len(s),s[:86]) for s in [f.readline(),f.readline()]])
