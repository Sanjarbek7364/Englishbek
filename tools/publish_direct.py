"""Run from repo root with Android build-tools on PATH. Commit version.json and updates/<version>/ together."""
from pathlib import Path
import json,re,hashlib,subprocess,sys
apk=Path(sys.argv[1])
info=subprocess.check_output(['aapt','dump','badging',str(apk)],text=True)
cert=subprocess.check_output(['apksigner','verify','--print-certs',str(apk)],text=True)
if 'certificate SHA-256 digest: 360a08860f2aeeac77e83797ac75ca203c8822d7e0c15e9dad199acace067315' not in cert:raise ValueError('Wrong certificate')
m=re.search(r"package: name='uz\.englishbek\.app\.words' versionCode='(\d+)' versionName='(\d+\.\d+\.\d+)'",info)
if not m or 'REQUEST_INSTALL_PACKAGES' not in info or 'application-debuggable' in info:raise ValueError('Expected signed direct release')
code,name=m.groups()
manifest=Path('version.json')
if int(code)<=json.loads(manifest.read_text())['versionCode']:raise ValueError('Increase versionCode')
data=apk.read_bytes()
if not 0<len(data)<=100*1024**2:raise ValueError('APK size')
folder=Path('updates')/name
folder.mkdir(parents=True,exist_ok=False)
parts=[]
# Limit sequential HTTP round trips on Android while keeping retries bounded.
step=4_500_000
for i in range(0,len(data),step):
 p=folder/f'part-{len(parts):03}.bin'
 p.write_bytes(data[i:i+step])
 parts.append(p.as_posix())
manifest.write_text(json.dumps(dict(versionCode=int(code),versionName=name,packageName='uz.englishbek.app.words',size=len(data),sha256=hashlib.sha256(data).hexdigest(),parts=parts),indent=2)+'\n')
print('git add version.json',folder)
