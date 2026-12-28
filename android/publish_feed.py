"""Build the content feed from packaged Android assets with matching audio IDs."""
from pathlib import Path
import sys
src=Path(sys.argv[1])
html=(src/'index.html').read_text()
assert "let storageKey = 'englishbek-v1';" in html
# MainActivity.show changes const to let and inserts the installed scripts
# immediately before the final render();. Run initialization only once.
html=html.replace("let storageKey = 'englishbek-v1';","const storageKey = 'englishbek-v1';",1)
pos=html.rindex('render();',0,html.rindex('})();'))
html=html[:pos]+"""if(!window.EB){
render();
}else{
 render()
}
if(!localStorage.getItem('eb-feed-2.1.0')){
 notify('Testlar yangilandi · Test yechish → B1');
 localStorage.setItem('eb-feed-2.1.0','1');
}
"""+html[pos+len('render();'):]
html=html.replace("function checkUpdate(btn){","""let refreshTimer;
function checkUpdate(btn){
  clearTimeout(refreshTimer);
  refreshTimer=setTimeout(()=>updateDone('Javob kechikdi. Internetni tekshirib, qayta urinib ko‘ring.'),95000);""")
html=html.replace("function updateDone(message){","""function updateDone(message){
  clearTimeout(refreshTimer);
  if(message==='Ilova va darslar yangilangan.'||message==='Darslar yangilangan.'||message==='Yangilanishlar yo‘q.')message='Testlar 2.1.0 · Oxirgi nusxa o‘rnatilgan.';""")
html=html.replace("<span>Yangilash</span>","<span>Yangilash</span> · 2.1.0")
html=html.replace("['course','cloud','app']", "['dictionary','course','cloud','app']")
assert html.rstrip().endswith('</html>')
for marker in ['/* englishbek-mobile-v1 */','englishbek://refresh','englishbek-v1','const levels = [','const lessons = [','const standaloneAudio =','const $ = (id)','installLevelTests']:
 assert marker in html,marker
Path(sys.argv[2]).write_text(html)
