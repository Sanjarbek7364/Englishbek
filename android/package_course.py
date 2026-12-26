"""Prepare WebView assets without loading every recording during launch."""
import base64
import hashlib
import json
from pathlib import Path
import sys
import shutil

source = Path(__file__).parent / 'src/main/assets'
out = Path(sys.argv[1])
audio = out / 'tracks'
audio.mkdir(parents=True, exist_ok=True)
for old in audio.glob('*.mp3'):
    old.unlink()
raw = (source / 'index.html').read_bytes()
(out / 'baseline.bin').write_bytes(hashlib.sha256(raw).digest())
marker = '<script type="application/json" id="offline-audio">'
page, tail = raw.decode().split(marker)
payload, end = tail.split('</script>', 1)
tracks = {}
for i, (key, value) in enumerate(json.loads(payload).items()):
    prefix, encoded = value.split(',', 1)
    if prefix != 'data:audio/mpeg;base64':
        raise ValueError(prefix)
    (audio / f'{i}.mp3').write_bytes(base64.b64decode(encoded, validate=True))
    tracks[key] = f'file:///android_asset/tracks/{i}.mp3'
pos = page.rindex('render();', 0, page.rindex('})();'))
scripts = []
for name in ['cloud.js', 'profile.js', 'entry.js']:
    data = (source / name).read_bytes()
    (out / name).write_bytes(data)
    scripts.append(data.decode())
page = page[:pos].replace("const storageKey = 'englishbek-v1';", "let storageKey = 'englishbek-v1';") + '\n'.join(scripts) + '\n' + page[pos:]
(out / 'index.html').write_text(page + marker + json.dumps(tracks) + '</script>' + end, encoding='utf-8')

entry = out / 'index.html'
html = entry.read_text()
start = html.index('const lessons = ')
end = html.index(';\nlet audioBank', start)
lessons = json.loads(html[start+len('const lessons = '):end])
summary = [{**{key:x[key] for key in ['id','level','title','number'] if key in x},'quiz':{'length':len(x['quiz'])}} for x in lessons]
(out/'lessons.js').write_text('window.fullCourse='+html[start+len('const lessons = '):end]+';')
html = html[:start]+'const lessons = '+json.dumps(summary,ensure_ascii=False,separators=(',',':'))+html[end:]
start=html.index('const vocabulary=')
end=html.index(';',html.index('\n };',start))
(out/'dictionary.js').write_text('window.ebDictionary='+html[start+len('const vocabulary='):end]+';')
html=html[:start]+'const vocabulary=window.ebDictionary'+html[end:]
html=html.replace('function render() {', '''const loadedFiles = new Map();
function loadSection(name) {
 if(!loadedFiles.has(name)) {
  loadedFiles.set(name,new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src='./'+name+'.js';
   script.onerror=()=>{loadedFiles.delete(name); reject(new Error(name))};
   script.onload=()=>{
    if(name==='lessons'){
     window.fullCourse.forEach((item,i)=>Object.assign(lessons[i],item));
     window.fullCourse=null;
    }
    resolve();
   };
   document.head.appendChild(script);
  }));
 }
 return loadedFiles.get(name);
}
let renderSequence=0;
async function render() {
 const sequence=++renderSequence;
 const route=getRoute();
 const tasks=[];
 if(['dars','sozlar','xatolar'].includes(route[0]) || (route[0]==='kurs' && route[1])) tasks.push(loadSection('lessons'));
 if(['lugat','oktagon','xatolar'].includes(route[0])) tasks.push(loadSection('dictionary'));
 if(tasks.length){
  try{await Promise.all(tasks)}catch(e){
   if(sequence===renderSequence)notify('Bo‘lim ochilmadi. Qayta urinib ko‘ring.');
   return;
  }
  if(sequence!==renderSequence)return;
 }
''')
import re
img=re.search(r'\.pack \.banner\{[^\n]*?url\(data:image/(\w+);base64,([A-Za-z0-9+/=]+)\)',html)
if img:
    name='banner.'+img[1]
    (out/name).write_bytes(base64.b64decode(img[2]))
    html=html.replace(img[0],img[0].split('url(')[0]+'url(./'+name+')')
entry.write_text(html)

# Copy the shared offline exam, including its questions and original narration.
shutil.copytree(Path(__file__).resolve().parents[1] / 'exam', out / 'exam', dirs_exist_ok=True)
