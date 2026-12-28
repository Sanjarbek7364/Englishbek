from pathlib import Path
import json,hashlib
frames="""We intend to|Biz …ni rejalashtiryapmiz
We ought to|Biz …imiz kerak
We might have to|Bizga …ga to‘g‘ri kelishi mumkin
We have agreed to|Biz …ga kelishdik
We cannot afford to|Bizning …ga imkonimiz yo‘q
We are about to|Biz … arafasidamiz
We are unlikely to|Bizning …imiz ehtimoli kam
We have yet to|Biz hali …imiz kerak
We would rather|Biz …ni afzal bilamiz
We are determined to|Biz …ga qat’iy qaror qildik
It would be prudent to|… oqilona bo‘lardi
We are reluctant to|Biz …ga unchalik moyil emasmiz
We are under pressure to|Bizga … uchun bosim o‘tkazilmoqda
We have little choice but to|Bizda …dan boshqa deyarli chora yo‘q
We are inclined to|Biz …ga moyilmiz
We have been urged to|Bizni …ga undashdi
We have undertaken to|Biz … majburiyatini oldik
We are in a position to|Bizda … imkoniyati bor
We stand to benefit if we|Biz … orqali foyda ko‘rishimiz mumkin
We see no reason to|Biz … uchun sabab ko‘rmayapmiz
We would do well to|Biz …imiz ma’qul
We would be remiss if we failed to|…ga e’tiborsiz qarasak, bu beparvolik bo‘lardi
We are loath to|Biz …ni sira istamaymiz
We deem it imperative to|Biz …ni o‘ta zarur deb bilamiz
We are not at liberty to|Bizga …ga ruxsat berilmagan
We have every reason to|Bizda … uchun barcha asoslar bor
We would be hard pressed to|Biz uchun … juda qiyin bo‘lardi
We are duty-bound to|Biz …ga burchlimiz
We can scarcely afford to|Bizning …ga deyarli imkonimiz yo‘q
It behoves us to|… bizga yarashadi""".splitlines()
def cap(s):return s[0].upper()+s[1:]
def generate():
 units=[]
 for chunk in Path(__file__).with_name('units.txt').read_text().strip().split('@')[1:]:
  head,*rows=chunk.strip().splitlines()
  assert len(rows)==10
  units.append((head.split('|'),[r.split('|') for r in rows]))
 def mix(seq,key):
  return sorted(seq,key=lambda x:hashlib.sha256((str(key)+str(x)).encode()).digest())
 n=281
 for u,((topic,problem,context),actions) in enumerate(units):
  k=int(u>=12)+int(u>=22)
  level=['B2','C1','C2'][k]
  start=[0,12,22][k]
  span=[12,10,8][k]
  for j,(a,b) in enumerate(actions):
   number=(u-start)*10+j+1
   if number<=[3,2,2][k]:continue
   n+=1
   f=(j+u)%10
   lens=[frames[10*k+(f+i*3)%10].split('|') for i in range(5)]
   prefix,meaning=lens[0]
   def noun(z):
    s=z[:-3]
    return s+('sh' if s[-1] in 'aiou' else 'ish')
   def tr(z):
    return cap(meaning.replace('…',noun(z)))
   p,q=actions[(j+1+u%4)%10]
   c,d=actions[(j+6+u%3)%10]
   lines=[[problem,context],[prefix+' '+a+'.',tr(b)+'.'],['One alternative is to '+p+'.','Muqobil yo‘l — '+noun(q)+'.'],['What if we decide to '+c+' instead?',cap(noun(d))+'ga qaror qilsak-chi?']]
   review=[units[start+(u-start+i)%span][1][(j+3*i+u)%10] for i in range(1,11)]
   review=[x for x in review if x not in actions]
   for i in range(1,span):
    if len(review)==10:break
    x=units[start+(u-start+i)%span][1][(j+3*i+u+2)%10]
    if x not in review:review.append(x)
   words=[actions[j],*mix([x for x in actions if x!=actions[j]],n),*review,*lens]
   assert len(words)==25 and all(len({w[t] for w in words})==25 for t in (0,1)),(n,words)
   quiz=[]
   for i,(en,uz) in enumerate(words):
    mode=''
    pool=words[:10] if i<10 else words[10:20] if i<20 else lens
    side=(i+j)%2
    query=('“'+uz+'” iborasining inglizchasini tanlang.' if not side else '“'+en+'” qanday ma’noni bildiradi?')
    why=en+' — '+uz+'.'
    if i==0:
     query='Ikkinchi gapda qaysi harakat tilga olindi?';side=1;mode='listen';why=lines[1][0]+' '+lines[1][1]
    elif en in (p,c):
     mode='read';side=0;query='Which action is presented as an alternative in sentence three?' if en==p else 'Which action is raised as a question?'
     why=lines[2 if en==p else 3][0]
    elif i in (10,12,14,16,18):
     side=0;query='“'+uz+'” uchun birikmani to‘ldiring. ___ '+en.split(' ',1)[1]
     pool=[x for x in pool if x[0].split()[0]!=en.split()[0] or x[0]==en]
     # Keep the full phrase in the feedback, use distinct verb choices.
     opts=list(dict.fromkeys(x[0].split()[0] for x in pool))
     if len(opts)>=4:
      right=en.split()[0]
      options=mix([right]+mix([x for x in opts if x!=right],n+i)[:3],n*i)
      quiz.append([query,options,options.index(right),why]);continue
     query='“'+uz+'” ingliz tilida qanday aytiladi?'
    elif i==20:
     mode='listen';side=1;query='Ikkinchi gapdagi kirish iborasi qanday munosabatni bildiradi?'
    elif i>20:
     side=0;query='“'+uz+'” ma’nosini ifodalang. ___ '+a+'.'
    right=words[i][side]
    options=mix([right]+mix([x[side] for x in pool if x[side]!=right],n*31+i)[:3],n*43+i)
    quiz.append([query,options,options.index(right),why,mode])
   assert len(quiz)==25 and len(set(x[0] for x in quiz))==25 and all(len(set(x[1]))==4 for x in quiz)
   yield dict(id=n,level=level,number=number,advanced=True,title=cap(a),subtitle=topic,kind='Grammatika va nutq',minutes=20,goal=topic+' · '+prefix+' …',notes=[['Vaziyat',context],['Nutq qolipi',prefix+' + fe’lning asosiy shakli. Ma’nosi — '+meaning+'.'],['Taqqoslang',lens[1][0]+' '+a+'. Bu yerda munosabat o‘zgaradi — '+lens[1][1]+'.'],['Og‘zaki topshiriq',topic+' mavzusida uchinchi yo‘lni taklif qiling va tanlovingizni ikki sabab bilan asoslang.']],lines=lines,reading=' '.join(x[0] for x in lines),words=words,practice=[[z,e] for e,z in lines[1:]],quiz=mix(quiz,n))
 assert n==574
if __name__=='__main__': print(json.dumps(list(generate()),ensure_ascii=False))
