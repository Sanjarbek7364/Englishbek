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
from advanced import generate
assert len(lessons)==277 and max(x['id'] for x in lessons)==281
lessons.extend(generate())
lessons.sort(key=lambda x:x['level'])
summary = [{**{key:x[key] for key in ['id','level','title','number'] if key in x},'quiz':{'length':len(x['quiz'])}} for x in lessons]
(out/'lessons.js').write_text('window.fullCourse='+json.dumps(lessons,ensure_ascii=False,separators=(',',':'))+';')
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
 if(['dars','sozlar','xatolar','lugat'].includes(route[0]) || (route[0]==='kurs' && route[1])) tasks.push(loadSection('lessons'));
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
def upgrade(html):
    def swap(start,end,replacement):
        nonlocal html
        a=html.index(start)
        b=html.index(end,a+len(start))
        html=html[:a]+replacement+html[b:]
    swap('function streak() {','const passMark',"""function streak(){return window.EB?.uid()?state.serverStreak||0:0}
""")
    swap("if (button.dataset.action === 'exchange') {","if (getRoute()[0] !== 'dars'","""if (button.dataset.action === 'exchange') {
      const id=EB.uid();
      if(!id)return notify('Almashtirish uchun hisobga kiring.');
      button.disabled=true;
      EB.rpc('eb_exchange').then(r=>{
        if(id!==EB.uid())return;
        state.tokens=r.tokens;state.gems=r.gems;save();render();notify('1 olmos qo‘shildi.');
      }).catch(()=>{button.disabled=false;notify('Almashtirish amalga oshmadi.')});
      return;
    }
    """)
    html=html.replace("quiz.reward = 2 * Math.max(0, quiz.score - previous);","quiz.reward = 0;")
    html=html.replace("state.tokens += quiz.reward;","""if(quiz.score>=passMark(lesson))window.coach.complete();
    if(EB.uid()){
      state.outbox={...state.outbox};
      const prior=state.outbox[lesson.id];
      if(!prior||prior.score<quiz.score)state.outbox[lesson.id]={score:quiz.score,a:quiz.answers.slice()};
    }""")
    html=html.replace("scores.delete(word.key);","window.coach?.word(word.english,answer,correct);scores.delete(word.key);")
    html=html.replace("player = audio;","player = audio;audio.onended=()=>window.coach.listen();")
    html=html.replace("speech.lang = 'en-US';","speech.onend=()=>window.coach.listen();speech.lang = 'en-US';")
    html=html.replace("const previous = state.days[today] || 0;","""const previous = state.days[today] || 0;
  if(EB.uid()){
   const who=EB.uid();
   EB.rpc('eb_study',{p_seconds:5}).then(r=>{
    if(EB.uid()!==who)return;
    state.serverStreak=r.streak;state.days[r.day]=r.seconds;save();
    if(previous<300&&r.seconds>=300){header('dars');notify('Bugungi maqsad bajarildi!')}
   }).catch(()=>{});
   return;
  }""")
    html=html.replace("Yangi token olish uchun eng yaxshi natijangizni yaxshilang.","Tokenlar hisobga kirganda serverda tekshiriladi.")
    return html


def release_assets(page):
    # Legacy demo chat never renders a message form. Supabase uses cloud.js.
    page=page[:page.index("async function api(method = 'GET'")]+page[page.index('function notifications()'):]
    page=page[:page.index("  if (event.target.id === 'chat-form'")]+page[page.index("});\n\nwindow.addEventListener('hashchange'"):]
    page=re.sub(r"^.*(?:chatReady|chatSendPending).*$","",page,flags=re.M)
    assert "./api/" not in page
    if len(sys.argv)>2 and sys.argv[2]=='play':
        page=page.replace('window.checkUpdate=checkUpdate;window.updateDone=updateDone;','')
        page=re.sub(r'<button id="refresh"[^>]*>.*?</button>', '',page)
        page=page[:page.index('function checkUpdate(btn)')]+page[page.index('function course(code)'):]
        assert 'englishbek://refresh' not in page
    elif len(sys.argv)>2 and sys.argv[2]=='direct':
        public=Path(__file__).parent/'content-public.der'
        if public.is_file():shutil.copyfile(public,out/'content-public.der')
        else:(out/'content-public.der').unlink(missing_ok=True)
    return page
corrections=json.loads((Path(__file__).parent/'corrections.json').read_text())
def correct(m):
    return json.dumps([m[1],corrections[m[1]]],ensure_ascii=False,separators=(',',':')) if m[1] in corrections else m[0]
dictionary=out/'dictionary.js'
dictionary.write_text(re.sub(r'\["([^"]+)","[^"]*"\]',correct,dictionary.read_text()))
page=release_assets(upgrade(html))
page=page.replace('function stopAudio() {','function stopAudio() { window.LessonVoice?.stop();')
page=page.replace('const src = trackSource(button.dataset.track);', '''const advanced=Number(button.dataset.track.split('-')[0])>=282;
  if(advanced && window.LessonVoice){window.LessonVoice.speak(button.dataset.english);return;}
  const src = advanced ? null : trackSource(button.dataset.track);''')
page=page.replace('speech.rate = 0.88;', 'speech.rate = advanced ? .86 : .88; if(advanced){speech.volume=.72;speech.pitch=1.01;}')
assert 'window.LessonVoice.speak' in page
if len(sys.argv)>2 and sys.argv[2]=='direct':
    page=page.replace("location.href='englishbek://refresh';",'''clearTimeout(window.ebRefreshTimer);
  window.ebRefreshTimer=setTimeout(()=>updateDone('Javob kechikdi. Qayta urinib ko‘ring.'),48000);
  if(window.EnglishbekUpdates)window.EnglishbekUpdates.check();
  else location.href='englishbek://refresh';''').replace('function updateDone(message){','function updateDone(message){clearTimeout(window.ebRefreshTimer);')
    assert 'window.EnglishbekUpdates.check()' in page
start=page.index(' let dictionaryIndex;')
end=page.index(' const sozlamalar=()=>',start)
page=page[:start]+Path(__file__).with_name('level_dictionary.js').read_text()+page[end:]
entry.write_text(page.replace('9 107 ta so‘z va ibora','A1 – C2 · So‘zlar va tarjimalar'))

# Copy the shared offline exam, including its questions and original narration.
shutil.copytree(Path(__file__).resolve().parents[1] / 'exam', out / 'exam', dirs_exist_ok=True)

# Shared R. Murphy assets: keep the course and pronunciation packs available offline.
murphy_source = Path(__file__).resolve().parents[1] / 'murphy'
murphy_output = out / 'murphy'
murphy_output.mkdir(exist_ok=True)
for item in sorted(murphy_source.glob('*.js')):
    shutil.copy2(item, murphy_output / item.name)
murphy_specs = json.loads((murphy_output / 'data.js').read_text(encoding='utf8').split('=', 1)[1].strip().rstrip(';'))
assert len(list(murphy_output.glob('audio-*.js'))) == len(murphy_specs)
