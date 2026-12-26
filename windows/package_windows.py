"""Build the standalone Englishbek Windows package with offline assets."""
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import zipfile

here = Path(__file__).resolve().parent
with tempfile.TemporaryDirectory() as temp:
    folder = Path(temp) / "Englishbek"
    subprocess.run([sys.executable, str(here.parent / "android" / "package_course.py"), str(folder)], check=True)
    index = folder / "index.html"
    page = index.read_text(encoding="utf-8")
    page = page.replace("location.href='englishbek://refresh';", "location.reload();")
    page = page.replace("file:///android_asset/tracks/", "./tracks/")
    index.write_text(page, encoding="utf-8")
    for name in ("Englishbek.html", "OQING.txt"):
        shutil.copy2(here / name, folder / name)
    dist = here / "dist"
    dist.mkdir(exist_ok=True)
    with zipfile.ZipFile(dist / "Englishbek-Windows-1.6.0.zip", "w", zipfile.ZIP_DEFLATED, compresslevel=6) as archive:
        for path in sorted(folder.rglob("*")):
            if path.is_file():
                archive.write(path, path.relative_to(folder.parent))
    print(dist / "Englishbek-Windows-1.6.0.zip")
