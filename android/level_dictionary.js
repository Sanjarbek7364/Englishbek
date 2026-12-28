 let dictionaryIndex=[],dictionaryLevels;
 const normalizeQuery=text=>text.toLowerCase().replace(/['‘’ʻʼ`´]/g,'').replace(/[-\s]+/g,' ').trim();
 const labels={A1:'Boshlang‘ich',A2:'Tayanch',B1:'O‘rta',B2:'O‘rtadan yuqori',C1:'Ilg‘or',C2:'Mukammal'};
 function collectLevels(){
  if(dictionaryLevels)return dictionaryLevels;
  const result={};
  for(const level of Object.keys(labels)){
   const unique=new Map();
   function add(pair){
    if(!Array.isArray(pair))return;
    const [en,uz]=pair;
    if(typeof en!=='string'||typeof uz!=='string'||!en.trim()||!uz.trim())return;
    const key=en.trim().toLowerCase();
    if(!unique.has(key))unique.set(key,{english:key==='i'?'I':en.trim(),meanings:new Set()});
    unique.get(key).meanings.add(uz.trim());
   }
   for(const pair of window.ebDictionary[level]||[])add(pair);
   for(const lesson of lessons)if(lesson.level===level&&Array.isArray(lesson.words))lesson.words.forEach(add);
   result[level]=Array.from(unique.values(),({english,meanings})=>{
    const translation=Array.from(meanings).join(' · ');
    return {english,translation,level,en:normalizeQuery(english),uz:normalizeQuery(translation)};
   }).sort((a,b)=>a.en.localeCompare(b.en,'en'));
  }
  dictionaryLevels=result;
  return result;
 }
 function lugat(code){
  const levels=collectLevels();
  if(!Object.hasOwn(labels,code)&&code!=='all'){
   return heading('lugat')+'<p>Yodlash uchun darajani tanlang</p><div class="dictionary"><div class="cefr">'+
    Object.entries(levels).map(([l,items])=>`<a class="lessonrow levelpick" href="#lugat/${l}"><strong>${l}</strong><span><b>${labels[l]}</b><small>${items.length} ta so‘z va ibora</small></span><i aria-hidden="true">›</i></a>`).join('')+
    '</div><a class="btn ghost" href="#lugat/all">Barcha darajalardan qidirish</a></div>';
  }
  dictionaryIndex=code==='all'?Object.values(levels).flat().sort((a,b)=>a.en.localeCompare(b.en,'en')):levels[code];
  return `<div class="dictionary"><a class="textlink" href="#lugat">← Daraja tanlash</a>
   <div class="pagehead"><h1>${code==='all'?'Barcha darajalar':code+' · Lug‘at'}</h1></div>
   <div class="lookup"><input id="lookup" type="search" class="field" autocomplete="off" spellcheck="false" aria-label="Inglizcha yoki o‘zbekcha qidirish" placeholder="Inglizcha yoki o‘zbekcha qidiring">
    <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:space-between;padding:8px 0">
    <small id="found" role="status">${dictionaryIndex.length} ta so‘z va ibora</small>
    <label style="display:flex;align-items:center;gap:7px;min-height:44px;cursor:pointer"><input type="checkbox" id="hideUz" style="width:20px;height:20px;min-height:20px">Tarjimalarni yashirish</label></div></div>
   <div id="entries">${dictionaryRows(dictionaryIndex,0)}</div></div>`;
 }
 function dictionaryRows(words,offset,hidden=false){
  const end=offset+60;
  const rows=words.slice(offset,end).map((word,i)=>`<div class="entry" style="overflow-wrap:anywhere">
    <div style="flex:1;min-width:0"><small>${offset+i+1} · </small><strong lang="en">${esc(word.english)}</strong>
    ${hidden?'<details><summary style="padding:12px 0;cursor:pointer">Tarjimani ochish</summary>'+esc(word.translation)+'</details>':'<div>'+esc(word.translation)+'</div>'}</div>
    <span class="tag">${word.level}</span></div>`).join('');
  if(!words.length)return '<p>So‘z topilmadi. Boshqa so‘z yozib ko‘ring.</p>';
  return rows+(end<words.length?`<button type="button" class="btn ghost" data-more-words="${end}">Yana ko‘rsatish · ${end} / ${words.length}</button>`:'');
 }
 function searchWords(value){
  const query=normalizeQuery(value);
  if(!query)return dictionaryIndex;
  const exact=[],prefix=[],partial=[];
  for(const word of dictionaryIndex){
   if(word.en===query||word.uz===query)exact.push(word);
   else if(word.en.startsWith(query)||word.uz.startsWith(query))prefix.push(word);
   else if(word.en.includes(query)||word.uz.includes(query))partial.push(word);
  }
  return exact.concat(prefix,partial);
 }
 document.addEventListener('input',event=>{
  if(!['lookup','hideUz'].includes(event.target.id))return;
  const value=document.getElementById('lookup').value,words=searchWords(value);
  document.getElementById('found').textContent=words.length+(value?' ta natija':' ta so‘z va ibora');
  document.getElementById('entries').innerHTML=dictionaryRows(words,0,document.getElementById('hideUz').checked);
  window.scrollTo(0,0);
 });
 document.addEventListener('click',event=>{
  const more=event.target.closest('[data-more-words]');
  if(!more)return;
  const words=searchWords(document.getElementById('lookup').value);
  more.outerHTML=dictionaryRows(words,Number(more.dataset.moreWords),document.getElementById('hideUz').checked);
 });
