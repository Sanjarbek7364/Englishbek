"""Prepare a signed direct APK for an atomic update-channel publication.

Run from the repository root with Android build-tools on PATH. Commit
version.json and all new updates/<wire-version>/ parts in one commit.
"""
from pathlib import Path
import hashlib
import json
import re
import subprocess
import sys
import zipfile

PACKAGE = 'uz.englishbek.app.words'
SIGNER = '360a08860f2aeeac77e83797ac75ca203c8822d7e0c15e9dad199acace067315'
STEP = 4_500_000


def release_metadata(apk, root=Path('.')):
    info = subprocess.check_output(['aapt', 'dump', 'badging', str(apk)], text=True)
    cert = subprocess.check_output(['apksigner', 'verify', '--print-certs', str(apk)], text=True)
    signers = re.findall(r'(?m)^Signer #\d+ certificate SHA-256 digest: ([0-9a-fA-F]{64})\s*$', cert)
    if [s.lower() for s in signers] != [SIGNER]:
        raise ValueError('Wrong certificate')
    m = re.search(r"package: name='uz\.englishbek\.app\.words' versionCode='(\d+)' versionName='(\d+(?:\.\d+\.\d+)?)'", info)
    if not m or 'REQUEST_INSTALL_PACKAGES' not in info or 'application-debuggable' in info:
        raise ValueError('Expected signed direct release')
    code, name = int(m[1]), m[2]
    manifest = root / 'version.json'
    if code <= json.loads(manifest.read_text())['versionCode']:
        raise ValueError('Increase versionCode')
    # Installed legacy clients require a dotted versionName and matching part paths.
    # For integer releases, the APK's real versionName stays e.g. "41".
    numeric = name.isdecimal()
    if numeric and name != str(code):
        raise ValueError('Integer versionName must equal versionCode')
    wire = f'{name}.0.0' if numeric else name

    data = apk.read_bytes()
    if not 0 < len(data) <= 100 * 1024**2:
        raise ValueError('APK size')
    if numeric and code >= 41:
        # Prevent a stale source build from silently dropping the Murphy course.
        required = {'assets/index.html', 'assets/murphy/data.js', 'assets/murphy/section.js'}
        required.update(f'assets/murphy/audio-{i:02}.js' for i in range(1, 21))
        with zipfile.ZipFile(apk) as archive:
            if not required.issubset(archive.namelist()):
                raise ValueError('Missing R. Murphy course or offline audio')
            if not all(archive.getinfo(p).file_size > 0 for p in required):
                raise ValueError('Incomplete R. Murphy course or offline audio')
            if b'murphy/section.js' not in archive.read('assets/index.html'):
                raise ValueError('Missing R. Murphy integration')

    folder = root / 'updates' / wire
    folder.mkdir(parents=True, exist_ok=False)
    parts = []
    for i in range(0, len(data), STEP):
        p = folder / f'part-{len(parts):03}.bin'
        p.write_bytes(data[i:i+STEP])
        parts.append(p.relative_to(root).as_posix())
    metadata = dict(versionCode=code, versionName=wire, packageName=PACKAGE,
                    size=len(data), sha256=hashlib.sha256(data).hexdigest(), parts=parts)
    if numeric:
        metadata['displayName'] = name
    manifest.write_text(json.dumps(metadata, indent=2)+'\n')
    print('git add version.json', folder.relative_to(root))
    return metadata


if __name__ == '__main__':
    release_metadata(Path(sys.argv[1]))
