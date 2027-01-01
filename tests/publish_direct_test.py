"""Unit tests for update metadata; APK signing commands are mocked."""
import hashlib
import importlib.util
import json
from pathlib import Path
import re
import tempfile
import unittest
from unittest.mock import patch
import zipfile

spec = importlib.util.spec_from_file_location('publish_direct', Path(__file__).resolve().parents[1] / 'tools/publish_direct.py')
publisher = importlib.util.module_from_spec(spec)
spec.loader.exec_module(publisher)


class PublisherTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.manifest = self.root / 'version.json'
        self.manifest.write_text('{"versionCode": 25, "versionName": "2.3.1"}')
        self.apk = self.root / 'candidate.apk'
        with zipfile.ZipFile(self.apk, 'w') as z:
            z.writestr('assets/index.html', 'murphy/section.js')
            z.writestr('assets/murphy/data.js', 'course fixture')
            z.writestr('assets/murphy/section.js', 'section fixture')
            for i in range(1, 21):
                z.writestr(f'assets/murphy/audio-{i:02}.js', 'audio fixture')

    def publish(self, name='41', code=41, signer=publisher.SIGNER, extra=''):
        info = f"package: name='{publisher.PACKAGE}' versionCode='{code}' versionName='{name}'\nuses-permission: name='android.permission.REQUEST_INSTALL_PACKAGES'\n{extra}"
        cert = f'Signer #1 certificate SHA-256 digest: {signer}\n'
        with patch.object(publisher.subprocess, 'check_output', side_effect=[info, cert]):
            return publisher.release_metadata(self.apk, self.root)

    def test_numeric_legacy_compatible(self):
        m = self.publish()
        self.assertEqual(m['versionCode'], 41)
        self.assertEqual(m['displayName'], '41')
        self.assertEqual(m['versionName'], '41.0.0')
        self.assertTrue(re.fullmatch(r'[0-9]+[.][0-9]+[.][0-9]+', m['versionName']))
        self.assertEqual(json.loads(self.manifest.read_text()), m)
        for i, path in enumerate(m['parts']):
            self.assertEqual(path, f"updates/{m['versionName']}/part-{i:03}.bin")
        reconstructed = b''.join((self.root / p).read_bytes() for p in m['parts'])
        self.assertEqual(reconstructed, self.apk.read_bytes())
        self.assertEqual(m['sha256'], hashlib.sha256(reconstructed).hexdigest())

    def test_old_format(self):
        m = self.publish(name='2.3.2', code=26)
        self.assertNotIn('displayName', m)
        self.assertEqual(m['versionName'], '2.3.2')

    def test_invalid_candidates_leave_manifest_unchanged(self):
        original = self.manifest.read_bytes()
        for args in [dict(signer='0'*64), dict(code=40), dict(code=25,name='25'),
                     dict(extra='application-debuggable')]:
            with self.subTest(args=args), self.assertRaises(ValueError):
                self.publish(**args)
            self.assertEqual(self.manifest.read_bytes(), original)
        with zipfile.ZipFile(self.apk, 'w') as z:
            z.writestr('assets/index.html', 'no course')
        with self.assertRaisesRegex(ValueError, 'Missing R. Murphy'):
            self.publish()
        self.assertEqual(self.manifest.read_bytes(), original)
        self.assertFalse((self.root/'updates').exists())


if __name__ == '__main__':
    unittest.main()
