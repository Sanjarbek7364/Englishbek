from pathlib import Path
import sys
d=Path(sys.argv[1])
html=Path(sys.argv[2]).read_text()
pos=html.rindex("const storageKey = 'englishbek-v1';")
start=html.rindex('render();',0,html.rindex('})();'))
assert pos < start
html=html[:pos]+html[pos:start].replace('const storageKey =','let storageKey =')+'\n'+'\n'.join((d/n).read_text() for n in ['cloud.js','profile.js','entry.js'])+'\n'+html[start:]
(d/'index.html').write_text(html)
