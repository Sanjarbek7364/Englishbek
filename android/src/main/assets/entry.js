function examEntry(){
 const head=document.querySelector('.coursehead')
 if(!head||document.getElementById('mockEntry'))return
 const link=document.createElement('a')
 link.id='mockEntry'
 link.href=location.pathname.startsWith('/android_asset/')?'englishbek://exam':'./exam/index.html'
 link.style.cssText='display:flex;align-items:center;justify-content:space-between;background:linear-gradient(115deg,#1d3646,#185951);color:#f8ffff;border-radius:18px;padding:17px;margin:14px 0;text-decoration:none;border:1px solid #36756c'
 link.innerHTML='<span><b style="font-size:18px">Multilevel imtihon</b><small style="display:block;color:#ade8db;margin-top:4px">B1 · B2 · C1　 /　 4 bo‘lim</small></span><b style="font-size:24px;color:#82f5ce">→</b>'
 head.after(link)
}
new MutationObserver(examEntry).observe(document.getElementById('main'),{childList:true})
examEntry()

window.coach=englishCoach({course:lessons,loadCourse:()=>loadSection('lessons'),passedLesson:passed,mobile:true,toast:notify});
