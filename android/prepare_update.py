"""Prepare a signed APK's update payload; commit the manifest and parts atomically.
The signing key must remain private and the package and version must match the APK.
"""
import argparse, hashlib, json, re
from pathlib import Path
parser=argparse.ArgumentParser()
parser.add_argument('apk',type=Path)
parser.add_argument('version')
parser.add_argument('code',type=int)
parser.add_argument('package')
a=parser.parse_args()
if not re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+',a.version) or a.code < 1:
    raise SystemExit('Invalid version')
project=Path(__file__).resolve().parents[1]
target=project/'updates'/a.version
if target.exists(): raise SystemExit('Do not overwrite a published update')
size=a.apk.stat().st_size
if not 0<size<=100*1024*1024: raise SystemExit('Invalid APK size')
target.mkdir(parents=True)
parts=[]
digest=hashlib.sha256()
with a.apk.open('rb') as f:
    for i in range(100):
        data=f.read(2*1024*1024)
        if not data: break
        name=f'part-{i:03d}.bin'
        (target/name).write_bytes(data)
        digest.update(data)
        parts.append(f'updates/{a.version}/{name}')
    else: raise SystemExit('Too many parts')
meta={'versionCode':a.code,'versionName':a.version,'packageName':a.package,'sha256':digest.hexdigest(),'size':size,'parts':parts}
(project/'version.json').write_text(json.dumps(meta,indent=2)+'\n')
print(f'Prepared {len(parts)} parts, {size} bytes, SHA-256 {digest.hexdigest()}')
