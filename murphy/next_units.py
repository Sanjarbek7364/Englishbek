"""Original companion lessons 11–20. Grammar sequence: Units 6–10.
All examples, contexts and practice prompts are independently authored.
"""
import random

def extend(V, NOTES, TITLES, DIALOGUES, DAILY_FINAL, words, rule, rows):
    TITLES.extend([
        ('Past Continuous','O‘tmishda davom etayotgan harakat'),
        ('Work and the Workplace','Ish va ishxona'),
        ('Present Perfect I','Hozirgi natijaga ega bo‘lgan o‘tgan harakat'),
        ('Food and Drinks','Taomlar va ichimliklar'),
        ('Present Perfect II','Tajriba, hali tugamagan vaqt va signal so‘zlar'),
        ('Shopping','Xarid qilish va do‘kon'),
        ('Present Perfect Continuous','O‘tmishdan hozirgacha davom etayotgan jarayon'),
        ('Health and the Clinic','Salomatlik va klinikada suhbat'),
        ('Present Perfect Continuous vs Simple','Jarayon, davomiylik va yakuniy natija'),
        ('Home and Household','Uy va ro‘zg‘or')])
    V.update({
11:words("""
campsite|lager joyi|We were setting up our equipment at the ___.
tent|chodir|The children were sleeping inside the ___.
campfire|gulxan|We were sitting around the ___.
flashlight|fonus|She was looking for her ___ in the dark.
sleeping bag|uxlash qopi|He was unrolling his ___.
hiking boots|piyoda yurish etiklari|I was lacing my ___.
trail|so‘qmoq|The group was following the mountain ___.
slope|qiyalik|The skier was moving down the ___.
valley|vodiy|Fog was filling the ___.
waterfall|sharshara|We were listening to the ___.
stream|jilg‘a|They were crossing a shallow ___.
pond|hovuz (tabiiy kichik)|Ducks were swimming in the ___.
forest|o‘rmon|The guide was walking through the ___.
branch|daraxt shoxi|A bird was sitting on the ___.
leaf|barg|A yellow ___ was falling from the tree.
pine|qarag‘ay|The wind was blowing through a tall ___.
rock|qoya yoki tosh|He was sitting on a large ___.
pebble|mayda tosh|She was picking up a smooth ___.
sand|qum|The children were drawing in the ___.
mud|loy|Our boots were covered with ___.
pathway|yo‘lak|They were clearing leaves from the ___.
compass|kompas|I was checking the direction with a ___.
binoculars|durbin|He was watching the birds through ___.
wildlife|yovvoyi tabiat|We were observing the local ___.
feather|pat|The child was examining a bird's ___.
nest|qush uyasi|A bird was building a ___.
thunder|momaqaldiroq|We were listening to the distant ___.
lightning|chaqmoq|A flash of ___ was lighting the sky.
raincoat|yomg‘irpo‘sh|I was putting on my ___.
umbrella|soyabon|She was opening her ___.
"""),
12:words("""
colleague|hamkasb|My ___ helped me prepare the presentation.
employer|ish beruvchi|The ___ pays the wages.
employee|xodim|Each ___ has a staff badge.
supervisor|nazoratchi rahbar|Ask your ___ to approve the request.
intern|stajyor|The company hired a new ___ for three months.
manager|boshqaruvchi|Our ___ leads the team.
receptionist|qabulxona xodimi|The ___ greets visitors.
department|bo‘lim|I work in the sales ___.
workspace|ish joyi (maydoni)|Please keep your ___ tidy.
workstation|ish stansiyasi|The technician set up a new ___.
office|ofis|We meet in the main ___.
meeting room|yig‘ilish xonasi|The team is waiting in the ___.
conference|konferensiya|She attended a professional ___.
presentation|taqdimot|He gave a ___ about the project.
agenda|kun tartibi (yig‘ilish)|The first item on the ___ is planning.
minutes|yig‘ilish bayonnomasi|Please email the meeting ___.
contract|shartnoma|Read the ___ before signing it.
salary|oylik maosh|Her monthly ___ arrives on the first.
wage|ish haqi|The worker receives an hourly ___.
promotion|lavozim ko‘tarilishi|She earned a ___ after excellent work.
vacancy|bo‘sh ish o‘rni|There is a ___ in the marketing team.
recruitment|ishga qabul qilish|The ___ process takes two weeks.
interview|suhbat (ishga kirish)|He has a job ___ tomorrow.
résumé|rezyume|Attach your ___ to the application.
qualification|malaka|This role requires a specific ___.
training|kasbiy tayyorgarlik|New staff complete safety ___.
shift|ish smenasi|My evening ___ ends at ten.
overtime|ish vaqtidan tashqari ish|They worked ___ to finish the order.
break room|dam olish xonasi|We have tea in the ___.
badge|nishon (guvohnoma)|Show your staff ___ at the entrance.
"""),
13:words("""
update|yangilanish (xabar)|The team has posted a new ___.
announcement|e’lon|We have heard the official ___.
notification|bildirishnoma|A ___ has appeared on my phone.
delivery|yetkazib berish|The ___ has arrived at our door.
shipment|jo‘natma|The company has received the ___.
confirmation|tasdiq xabari|I have received a booking ___.
cancellation|bekor qilish|The airline has announced the ___.
completion|tugallanish|The workers have reported the ___ of the bridge.
success|muvaffaqiyat|The project has been a great ___.
failure|muvaffaqiyatsizlik|The test has ended in ___.
mistake|xato|Someone has made a ___ in the list.
correction|tuzatish|She has added a ___ to the text.
solution|yechim|We have found a ___ to the problem.
result|natija|The laboratory has announced the ___.
request|so‘rov|I have sent a formal ___.
reply|javob|She has written a ___ to my message.
message|xabar|A new ___ has arrived.
email|elektron pochta xabari|He has opened the latest ___.
attachment|biriktirilgan fayl|I have downloaded the email ___.
file|fayl|They have saved the ___.
password|parol|She has changed her ___.
username|foydalanuvchi nomi|I have forgotten my ___.
account|hisob|The visitor has created an ___.
website|veb-sayt|We have updated our ___.
screen|ekran|A notice has appeared on the ___.
button|tugma|He has pressed the wrong ___.
battery|batareya|The phone's ___ has run out.
charger|quvvatlagich|I have left my ___ at work.
connection|aloqa (ulanish)|The internet ___ has returned.
backup|zaxira nusxa|She has made a ___ of her work.
"""),
14:words("""
rice|guruch|We need some ___ for the pilaf.
bread|non|Please buy a loaf of ___.
cheese|pishloq|This sandwich contains ___.
butter|sariyog‘|Spread a little ___ on the toast.
milk|sut|Could I have a glass of ___?
yoghurt|qatiq yoki yogurt|She eats plain ___ with fruit.
egg|tuxum|I need an ___ for the recipe.
flour|un|Mix the ___ with water.
sugar|shakar|Add a spoonful of ___ to the tea.
salt|tuz|The soup needs a little ___.
pepper|murch|Sprinkle black ___ on the eggs.
oil|moy|Heat a little ___ in the pan.
onion|piyoz|Chop the ___ into small pieces.
carrot|sabzi|Peel the orange ___.
potato|kartoshka|We baked a large ___.
tomato|pomidor|Slice the red ___ for the salad.
cucumber|bodring|This fresh ___ is crunchy.
apple|olma|I packed an ___ for lunch.
pear|nok|She bought a ripe ___.
grape|uzum donasi|He picked a ___ from the bunch.
peach|shaftoli|This ___ is sweet and juicy.
lemon|limon|Squeeze a little ___ into the tea.
beef|mol go‘shti|The stew contains ___.
chicken|tovuq go‘shti|We ordered grilled ___.
fish|baliq|They serve fresh ___ at this restaurant.
soup|sho‘rva|I would like a bowl of ___.
salad|salat|She ordered a fresh vegetable ___.
juice|sharbat|Could I have some orange ___?
tea|choy|We drink hot ___ after lunch.
coffee|qahva|He ordered a cup of ___.
"""),
15:words("""
ever|hech qachon (savolda)|Have you ___ climbed a mountain?
never|hech qachon (inkor mazmunida)|I have ___ flown in a helicopter.
yet|hali (so‘roq va inkorda)|Have you finished the project ___?
already|allaqachon|She has ___ completed the task.
just|hozirgina|The bus has ___ arrived.
recently|yaqinda|We have ___ moved to a new flat.
lately|so‘nggi paytlarda|Have you been busy ___?
so far|hozirgacha|We have visited three places ___.
abroad|xorijda|He has studied ___.
overseas|dengiz ortida (chet elda)|She has worked ___ for several years.
exchange programme|almashinuv dasturi|They have joined an international ___.
workshop|amaliy seminar|I have attended a writing ___.
seminar|seminar|She has never attended a research ___.
lecture|ma’ruza|We have listened to a fascinating ___.
training course|tayyorgarlik kursi|He has completed a first-aid ___.
certificate|sertifikat|She has earned a language ___.
diploma|diplom|My friend has received her ___.
scholarship|stipendiya (ta’lim)|He has applied for a ___.
admission|qabul (ta’limga)|She has received ___ to the college.
volunteer|ko‘ngilli|He has worked as a ___ at a charity.
charity|xayriya tashkiloti|They have supported a local ___.
donation|xayriya ehsoni|We have made a small ___.
festival|festival|I have visited this music ___ twice.
performance|chiqish (ijro)|We have seen a wonderful live ___.
audience|tomoshabinlar|The ___ has enjoyed the show.
stage|sahna|She has performed on this ___ before.
gallery|galereya|They have visited the art ___.
collection|to‘plam|I have started a stamp ___.
portrait|portret|He has painted a ___ of his friend.
milestone|muhim bosqich|The team has reached an important ___.
"""),
16:words("""
price tag|narx yorlig‘i|Check the ___ before you buy.
discount|chegirma|This jacket has a twenty-percent ___.
sale|chegirmali savdo|The winter ___ begins tomorrow.
refund|pulni qaytarish|I would like a ___ for this item.
return policy|tovarni qaytarish qoidasi|Read the shop's ___ carefully.
fitting room|kiyim kiyib ko‘rish xonasi|Where is the ___?
size|o‘lcham|What ___ do you need?
measurements|o‘lchovlar|The tailor checked my ___.
fabric|mato|This ___ feels soft.
cotton|paxta matosi|The shirt is made of ___.
wool|jun|This warm jumper is made of ___.
leather|charm|The bag is made of brown ___.
sleeve|yeng|The left ___ is too long.
collar|yoqa|The blouse has a white ___.
zipper|fermuar|The jacket's ___ is broken.
pocket|cho‘ntak|My keys are in my ___.
belt|kamar|I need a new ___ for these trousers.
wallet|hamyon|He keeps cash in his ___.
purse|kichik sumkacha|She took money from her ___.
basket|savat|Put the apples in the shopping ___.
trolley|aravacha (do‘kon)|We pushed the ___ around the store.
counter|savdo peshtaxtasi|Ask for help at the service ___.
shelf|tokcha|The item is on the top ___.
barcode|shtrix-kod|The machine scans the ___.
payment|to‘lov|We accept card ___.
cash|naqd pul|Can I pay in ___?
change|qaytim|Here is your ___ after paying.
warranty|kafolat|The device has a one-year ___.
customer service|mijozlarga xizmat|Contact ___ about the damaged product.
shopping bag|xarid xaltasi|Would you like a ___?
"""),
17:words("""
revision|takrorlash (dars)|We have been doing ___ for the test.
assignment|topshiriq|I have been working on my ___.
homework|uy vazifasi|She has been finishing her ___.
worksheet|mashq varag‘i|They have been completing the ___.
textbook|darslik|He has been reading the ___.
dictionary|lug‘at|I have been using a ___ to check meanings.
paragraph|xatboshi|She has been rewriting the first ___.
essay|insho|We have been preparing an ___.
summary|qisqacha mazmun|He has been writing a ___.
outline|reja (asosiy bandlar)|She has been preparing an ___.
draft|qoralama|I have been editing the first ___.
feedback|fikr-mulohaza|They have been reading the teacher's ___.
pronunciation|talaffuz|He has been improving his ___.
intonation|ohang|We have been practising English ___.
fluency|ravonlik|She has been working on her speaking ___.
accuracy|aniqlik|I have been improving my grammatical ___.
grammar|grammatika|The class has been reviewing ___.
vocabulary|so‘z boyligi|We have been expanding our ___.
phrase|ibora|He has been memorising a useful ___.
sentence|gap|She has been analysing a difficult ___.
translation|tarjima|I have been checking the ___.
exercise|mashq|They have been doing an English ___.
quiz|qisqa test|The students have been preparing for a ___.
exam|imtihon|He has been studying for his ___.
recording|audio yozuv|She has been listening to a ___.
conversation|suhbat|We have been practising a ___.
partner|sherik|I have been working with my study ___.
mentor|ustoz-murabbiy|He has been meeting with his ___.
coursework|kurs topshiriqlari|They have been completing their ___.
resource|o‘quv manbasi|She has been searching for an online ___.
"""),
18:words("""
clinic|klinika|I have an appointment at the ___.
hospital|kasalxona|The patient is at the ___.
pharmacy|dorixona|Where is the nearest ___?
symptom|alomat|Please describe your main ___ to the doctor.
fever|isitma|The patient reported a ___.
cough|yo‘tal|She mentioned a persistent ___.
sneeze|aksirish|A loud ___ came from the waiting room.
headache|bosh og‘rig‘i|He told the nurse about his ___.
toothache|tish og‘rig‘i|She booked a dental visit for a ___.
sore throat|tomoq og‘rig‘i|The patient described a ___.
stomach ache|qorin og‘rig‘i|He mentioned a ___ during the visit.
dizziness|bosh aylanishi|She described a feeling of ___.
fatigue|charchoq|The patient reported ongoing ___.
allergy|allergiya|Please tell the clinician about any ___.
rash|toshma|The clinician examined a skin ___.
bruise|ko‘karish|He showed a ___ on his arm.
injury|jarohat|The report describes a sports ___.
wound|yara|The nurse examined the ___.
bandage|bog‘lam|The clinician prepared a clean ___.
thermometer|termometr|The nurse used a ___.
blood pressure|qon bosimi|The clinician checked my ___.
pulse|tomir urishi|The nurse recorded the patient's ___.
prescription|retsept|The doctor wrote a ___.
medicine|dori|The pharmacist explained the prescribed ___.
diagnosis|tashxis|The doctor discussed the ___.
treatment|davolash|The clinician explained the proposed ___.
check-up|tibbiy ko‘rik|I have booked a routine ___.
waiting room|kutish xonasi|Please sit in the ___ until your name is called.
medical record|tibbiy karta|The clinic updated my ___.
recovery|sog‘ayish|The doctor asked about the patient's ___.
"""),
19:words("""
task|vazifa|I have completed the first ___.
project|loyiha|We have been working on our ___.
objective|maqsad (aniq)|The team has achieved its main ___.
target|mo‘ljal|She has reached her weekly ___.
output|ish natijasi (mahsulot)|The factory has increased its ___.
productivity|unumdorlik|Our team's ___ has improved.
efficiency|samaradorlik|They have been improving energy ___.
quality|sifat|The company has checked the product's ___.
quantity|miqdor|We have counted the total ___.
estimate|taxminiy hisob|He has prepared a cost ___.
measurement|o‘lchash natijasi|The engineer has recorded the ___.
analysis|tahlil|She has completed the data ___.
survey|so‘rovnoma|We have been conducting a ___.
chart|chizma (grafik)|The team has created a ___.
table|jadval (ustunli)|He has filled in the ___.
diagram|sxema|She has drawn a ___.
prototype|sinov namunasi|The designers have built a ___.
design|loyiha ko‘rinishi|They have been improving the ___.
version|versiya|We have released a new ___.
release|chiqarilish (nashr)|The company has announced a software ___.
feature|funksiya|The developer has added a new ___.
bug|dasturiy xato|She has fixed a ___ in the program.
revision cycle|tahrirlash davri|The team has finished another ___.
review|ko‘rib chiqish|The editor has completed the final ___.
checklist|tekshiruv ro‘yxati|We have checked every item on the ___.
requirement list|talablar ro‘yxati|The client has updated the ___.
benchmark|qiyosiy mezon|We have tested against a new ___.
improvement plan|takomillashtirish rejasi|She has written an ___.
workflow|ish jarayoni|The team has redesigned its ___.
maintenance|texnik xizmat|The engineers have been doing routine ___.
"""),
20:words("""
kitchen|oshxona|We prepare meals in the ___.
bedroom|yotoqxona|My bed is in the ___.
bathroom|hammom|The shower is in the ___.
living room|mehmonxona (uy xonasi)|Our sofa is in the ___.
dining room|ovqatlanish xonasi|We eat together in the ___.
hallway|yo‘lak (uyda)|The coats hang in the ___.
attic|chordoq|We store old boxes in the ___.
basement|yerto‘la|The washing machine is in the ___.
roof|tom|Rain falls on the ___.
ceiling|shift|A lamp hangs from the ___.
floor|pol|The carpet covers the ___.
wall|devor|A picture hangs on the ___.
window|deraza|Open the ___ for some fresh air.
door|eshik|Please close the front ___.
lock|qulf|There is a new ___ on the door.
key|kalit|I cannot find my house ___.
sofa|divan|We sit on the ___ to watch television.
armchair|yumshoq kreslo|Grandfather reads in his ___.
wardrobe|kiyim shkafi|My shirts are in the ___.
drawer|tortma|The pens are in the desk ___.
cupboard|idish-tovoq shkafi|The cups are in the kitchen ___.
mirror|ko‘zgu|There is a ___ above the sink.
carpet|gilam|The soft ___ keeps the floor warm.
pillow|yostiq|I put my head on the ___.
blanket|adyol|The warm ___ is on the bed.
mattress|matras|The bed has a comfortable ___.
lamp|chiroq|I switched on the bedside ___.
fridge|muzlatkich|Put the milk in the ___.
oven|duxovka|The cake is baking in the ___.
sink|rakovina|Wash your hands at the ___.
""")})
    NOTES.update({
11:[
rule('Davom etayotgan o‘tgan harakat','Past Continuous o‘tmishdagi ma’lum bir paytda jarayon davom etganini bildiradi: ega + was/were + V-ing.','At nine yesterday, Farida was drawing a map.','Kecha soat to‘qqizda Farida xarita chizayotgan edi.'),
rule('Was va were','I/he/she/it bilan was; you/we/they bilan were. Inkor: was not / were not.','The children were not sleeping at midnight.','Bolalar yarim tunda uxlamayotgan edi.'),
rule('So‘roq','Was/Were + ega + V-ing? Qisqa javob: Yes, I was / No, they weren’t.','Were you waiting outside when I called?','Men qo‘ng‘iroq qilganimda tashqarida kutayotganmidingiz?'),
rule('Past Simple bilan farqi','Davomli jarayon Past Continuous; uning ichida sodir bo‘lgan qisqa voqea ko‘pincha Past Simple. While davomiy jarayonni, when esa payt yoki voqeani bog‘laydi.','While I was washing the cups, the bell rang.','Men piyolalarni yuvayotganimda qo‘ng‘iroq chalindi.')
],
12:[
rule('Ish joyini tasvirlash','Work for + tashkilot; work in + bo‘lim/soha; work at + muayyan ish joyi.','I work in the design department for a small company.','Men kichik kompaniyaning dizayn bo‘limida ishlayman.'),
rule('Mas’uliyat va jadval','Be responsible for + ot yoki -ing; present simple bilan muntazam vazifalarni ayting.','I am responsible for checking the weekly reports.','Men haftalik hisobotlarni tekshirishga mas’ulman.'),
rule('Ishdagi muloyim so‘rov','Could you ...? va Would you mind + -ing? yordam so‘rashning muloyim usullari.','Could you send me the meeting agenda?','Yig‘ilish kun tartibini yubora olasizmi?'),
rule('Ishga kirish','I have experience in ...; I am interested in ...; I would like to apply for ... kabi iboralar suhbatda qo‘l keladi.','I would like to apply for the vacant position.','Men bo‘sh ish o‘rniga ariza bermoqchiman.')
],
13:[
rule('Hozir bilan bog‘langan o‘tgan harakat','Present Perfect: ega + have/has + past participle (V3). O‘tgan harakatning hozirgi natijasi muhim bo‘lganda ishlatiladi.','I have misplaced my key; I cannot open the door.','Kalitimni qayergadir qo‘yibman; eshikni ocha olmayapman.'),
rule('Have/has va V3','I/you/we/they bilan have; he/she/it bilan has. Muntazam V3 -ed, nomuntazam shakllar alohida: write → written, send → sent, break → broken.','The technician has fixed the screen.','Texnik ekranni tuzatdi (hozir ishlayapti).'),
rule('Inkor va so‘roq','Have/has + not + V3. So‘roq: Have/Has + ega + V3?','Has the courier delivered the file? — No, he hasn’t.','Kuryer faylni yetkazdimi? — Yo‘q, hali yetkazmadi.'),
rule('Past Simple bilan ehtiyot bo‘ling','Aniq tugagan o‘tgan vaqt (yesterday, last year) bo‘lsa odatda Past Simple. Hozirgi natijaga urg‘u berilganda Present Perfect.','I lost my wallet yesterday. I have found it now.','Men kecha hamyonimni yo‘qotdim. Hozir uni topdim.')
],
14:[
rule('Taom va ichimlikni so‘rash','I would like ... yoki Could I have ...? muloyim buyurtma uchun ishlatiladi.','Could I have a bowl of soup, please?','Iltimos, bir kosa sho‘rva olsam bo‘ladimi?'),
rule('Sanaladigan va sanalmaydigan ot','An egg, two apples sanaladi. Rice, milk, bread kabi otlar ko‘pincha sanalmaydi; a loaf of bread, a glass of milk kabi birlik qo‘shiladi.','We need two eggs and some milk.','Bizga ikkita tuxum va biroz sut kerak.'),
rule('Miqdor','Some ijobiy gap va taklifda, any ko‘pincha inkor va savolda; how much sanalmaydigan, how many sanaladigan ot bilan.','How much sugar do you need?','Qancha shakar kerak?'),
rule('Restorandagi gaplar','May I see the menu?; Without onions, please; Could we have the bill? kabi iboralar kundalik suhbatga yordam beradi.','Could we have the bill, please?','Iltimos, hisobni bersangiz.')
],
15:[
rule('Hayotiy tajriba','Present Perfect tajribani aniq o‘tgan sanani aytmasdan bildiradi. Have you ever ...?; I have never ... .','Have you ever spoken at a conference?','Hech konferensiyada ma’ruza qilganmisiz?'),
rule('Just, already va yet','Just — hozirgina; already — allaqachon (odatda have/has dan keyin); yet — hali, ko‘pincha savol va inkor oxirida.','She has just arrived, but I haven’t met her yet.','U hozirgina yetib keldi, lekin men hali uni uchratmadim.'),
rule('Hali tugamagan vaqt','So far, this week (hafta tugamagan bo‘lsa), today kabi davom etayotgan vaqt oralig‘ida Present Perfect qo‘llanishi mumkin.','We have attended two sessions so far today.','Bugun hozirgacha ikkita mashg‘ulotda qatnashdik.'),
rule('Been va gone','Has been to — borib qaytgan tajriba; has gone to — borib, hali o‘sha yerda yoki yo‘lda.','Rano has been to Bukhara. Ali has gone there and is not home.','Ra’no Buxoroga borib kelgan. Ali u yerga ketgan va uyda emas.')
],
16:[
rule('Narx va o‘lcham','How much is this?; What size is it?; Do you have a larger one? — xarid paytidagi savollar.','Do you have this shirt in a smaller size?','Bu ko‘ylakning kichikroq o‘lchami bormi?'),
rule('This, that, these, those','This/that birlik; these/those ko‘plik. Yaqin uchun this/these, uzoq uchun that/those.','How much are these shoes?','Bu tuflilar qancha turadi?'),
rule('Solishtirish','Cheaper, more expensive, larger va smaller kabi so‘zlar mahsulotlarni taqqoslaydi.','This bag is cheaper than that one.','Bu sumka unisidan arzonroq.'),
rule('To‘lov va qaytarish','Can I pay by card?; May I have a receipt?; I’d like to return this item. Do‘kon qoidalarini ham so‘rang.','I would like to return this jacket, please.','Iltimos, bu kurtkani qaytarmoqchiman.')
],
17:[
rule('Davom etayotgan jarayon','Present Perfect Continuous: ega + have/has + been + V-ing. Jarayon o‘tmishda boshlangan va hozirgacha davom etgan yoki hozirgina tugagan.','I have been practising the piano for an hour.','Men bir soatdan beri pianino chalishni mashq qilyapman.'),
rule('For va since','For + davomiylik (for two hours); since + boshlanish nuqtasi (since Monday).','She has been working since eight o’clock.','U soat sakkizdan beri ishlayapti.'),
rule('So‘roq va inkor','How long have you been ...? Inkor: have/has not been + V-ing.','How long have they been preparing for the exam?','Ular imtihonga qancha vaqtdan beri tayyorlanishyapti?'),
rule('Hozirgi dalil','Jarayonning hozirgi izi (ho‘l kiyim, bo‘yalgan qo‘l, charchoq) sababni ifodalashga yordam beradi. Holat fe’llari (know, own) odatda davomli shakl olmaydi.','His hands are covered in flour; he has been baking.','Uning qo‘llarida un bor; u pishiriq tayyorlayotgan edi.')
],
18:[
rule('Alomatni tasvirlash','I have ...; My ... hurts; I feel ... iboralari bilan his qilayotgan holatingizni tushuntiring.','I have a headache, and my throat hurts.','Boshim og‘riyapti, tomog‘im ham og‘riyapti.'),
rule('Davomiylikni aytish','For + muddat; since + boshlanish vaqti. Tibbiyot xodimiga qachon boshlanganini aytish uchun ishlatiladi.','I have had this cough for three days.','Uch kundan beri yo‘talim bor.'),
rule('Qabulga yozilish','I’d like to make an appointment. Is there a doctor available? kabi savollar klinikada kerak bo‘ladi.','I’d like to make an appointment for tomorrow.','Ertaga qabulga yozilmoqchiman.'),
rule('Tushuntirish so‘rash','Could you explain that again?; What does this word mean? kabi gaplar tushunmagan ma’lumotni aniqlashtiradi. Bu til darsi, tibbiy maslahat emas.','Could you explain what this term means?','Bu atama nimani anglatishini tushuntira olasizmi?')
],
19:[
rule('Natija va jarayon','Present Perfect Simple yakunlangan natija yoki miqdorga urg‘u beradi; Continuous faoliyatning davomiyligi yoki jarayoniga urg‘u beradi.','I have written three pages. I have been writing for an hour.','Men uch sahifa yozdim. Bir soatdan beri yozayapman.'),
rule('How many va how long','How many / how much — ko‘pincha natija miqdori; how long — faoliyat davomiyligi.','How many emails have you answered? How long have you been answering emails?','Nechta xabarga javob berdingiz? Qancha vaqtdan beri xabarlarga javob beryapsiz?'),
rule('Holat fe’llari','Know, belong, own, believe kabi holat fe’llari odatda Present Perfect Simple bilan keladi, hatto davomiylik aytilsa ham.','I have known her since school.','Men uni maktabdan beri taniyman.'),
rule('Ba’zi hollarda ikkisi mumkin','Work, live, teach kabi faoliyatlarda ikkala shakl ham grammatik jihatdan mumkin. Gapning maqsadi jarayonmi yoki umumiy fakt/natijami — shunga qarab tanlang.','She has worked here for years. She has been working hard all morning.','U bu yerda yillardan beri ishlaydi. U ertalabdan beri qattiq ishlayapti.')
],
20:[
rule('Xonalarni tasvirlash','There is + birlik, there are + ko‘plik. Uyda nimalar borligini ayting.','There is a lamp beside the sofa.','Divan yonida chiroq bor.'),
rule('Joy predloglari','In, on, under, next to, between, behind va above buyumning joylashuvini bildiradi.','The keys are in the drawer, under the notebook.','Kalitlar tortmada, daftar ostida.'),
rule('Uy yumushlari','Make the bed, wash the dishes, clean the room kabi birikmalar odatda present simple bilan, ayni damda qilinayotgan bo‘lsa continuous bilan keladi.','I usually clean the kitchen on Saturdays.','Men odatda shanba kuni oshxonani tozalayman.'),
rule('Uy haqida suhbat','How many rooms are there?; Where is the bathroom?; Is there a balcony? kabi savollar uy va xonalarni tasvirlashga yordam beradi.','How many bedrooms are there in your flat?','Kvartirangizda nechta yotoqxona bor?')
]})
    DIALOGUES.update({
12:[('Good morning. Where is the meeting room?','Xayrli tong. Yig‘ilish xonasi qayerda?'),('It is next to the main office.','U asosiy ofis yonida.'),('Could you send me the agenda?','Kun tartibini yubora olasizmi?'),('Of course. I will email it now.','Albatta. Hozir elektron pochta orqali yuboraman.')],
14:[('Are you ready to order?','Buyurtma berishga tayyormisiz?'),('Yes. I would like soup and a salad.','Ha. Sho‘rva va salat xohlayman.'),('Would you like something to drink?','Ichimlik xohlaysizmi?'),('A glass of juice, please.','Iltimos, bir stakan sharbat.')],
16:[('Excuse me. Do you have this jacket in medium?','Kechirasiz. Bu kurtkaning o‘rta o‘lchami bormi?'),('Yes. The fitting room is over there.','Ha. Kiyib ko‘rish xonasi ana u yerda.'),('It fits well. How much is it?','Yaxshi mos keldi. Narxi qancha?'),('There is a discount today. You can pay by card.','Bugun chegirma bor. Karta bilan to‘lashingiz mumkin.')],
18:[('Hello. I’d like to make an appointment.','Salom. Qabulga yozilmoqchiman.'),('Can you tell me what you are experiencing?','Nimalarni his qilayotganingizni ayta olasizmi?'),('My throat feels sore.','Tomog‘im og‘riyapti.'),('Please describe your symptoms to the clinician.','Iltimos, alomatlaringizni shifokorga ayting.')],
20:[('Welcome! This is the living room.','Xush kelibsiz! Bu mehmonxona.'),('It is very bright. Where is the kitchen?','Juda yorug‘ ekan. Oshxona qayerda?'),('It is next to the dining room.','Ovqatlanish xonasi yonida.'),('There are two bedrooms upstairs.','Yuqori qavatda ikkita yotoqxona bor.')]
    })
    DAILY_FINAL.update({
12:rows("""
I work ___ a software company.|for|from of|onto
She works ___ the finance department.|in|to|at of
What time does your ___ start?|shift|leaf|tent
Could you ___ me the agenda?|send|sending|sent
I am responsible for ___ the files.|checking|check|checked
The manager ___ a meeting every Friday.|holds|hold|holding
Please ___ your staff badge at the entrance.|show|shows|showing
I would like to apply ___ this position.|for|on|by
The interview is ___ ten o'clock.|at|in|to
My colleague and I ___ on the same project.|work|works|working
A meeting room is used for office ___.|discussions|waterfalls|medicine
Could we have a short ___?|break|passport|feather
He has experience ___ sales.|in|on|onto
Please read the ___ before signing.|contract|raincoat|sponge
She ___ from home today.|is working|work|are working
"""),
14:rows("""
Could I have ___ glass of juice?|a|some|an
How ___ rice do we need?|much|many|often
How ___ eggs are in the box?|many|much|long
There isn't ___ milk in the fridge.|any|many|a
Would you like ___ tea?|some|many|an
I need two ___ of bread.|loaves|loaf|breads
Can you pass me the ___?|salt|salting|salter
I'd like ___ apple, please.|an|a|many
The salad ___ fresh vegetables.|contains|contain|containing
Could we have the ___, please? (restoranda hisob)|bill|badge|branch
She ___ a cup of coffee every morning.|drinks|drink|drinking
Please cut the potato ___ small pieces.|into|under|at
There are three ___ on the plate.|tomatoes|tomatos|tomato
I would like soup ___ onions. (piyozsiz)|without|between|during
What would you like ___ drink?|to|for to|at
"""),
16:rows("""
How much ___ this belt?|is|are|am
How much ___ these trousers?|are|is|am
Do you have this in a smaller ___?|size|shelf|receipt
This coat is ___ than that one. (arzonroq)|cheaper|cheapest|cheap
May I try it ___?|on|into|under
Where is the ___ room?|fitting|sleeping|meeting
Can I pay ___ card?|by|from|in a
I'd like to ___ this item.|return|returns|returned
The price tag says forty thousand ___.|soums|branches|rooms
This bag is made ___ leather.|of|to|at
The cashier gives you your ___ after payment. (qaytim)|change|price|fabric
These shoes ___ too small.|are|is|am
Could you ask customer ___ about the warranty?|service|forest|course
A jacket has two ___ to cover your arms.|sleeves|colours|pockets
The shop is offering a ten-percent ___.|discount|timetable|lesson
"""),
18:rows("""
I'd like to make ___ appointment.|an|a|many
My head ___.|hurts|hurted|hurt are
I feel ___. (boshim aylanmoqda)|dizzy|wooden|crowded
Could you ___ that word again?|explain|explaining|explained
Where can I collect a prescription? — At the ___.|pharmacy|gallery|platform
I have had this cough ___ two days.|for|since|at
She has felt tired ___ Monday.|since|for three|until
Please describe your ___ to the clinician.|symptoms|shelves|numbers
The nurse checked my ___. (qon bosimi)|blood pressure|boarding pass|price tag
My throat ___ sore.|feels|feel am|feeling
A thermometer measures ___.|temperature|salary|distance
The receptionist asked me to sit in the ___.|waiting room|parking lot|forest
Have you got ___ medical record with you?|your|you|yours
Could you tell me ___ the clinic opens?|when|who|what person
A pharmacist works in a ___.|pharmacy|airport|workshop
"""),
20:rows("""
There ___ a cupboard in the kitchen.|is|are|am
There ___ two pillows on the bed.|are|is|am
The keys are ___ the drawer. (ichida)|in|above of|between of
The picture hangs ___ the wall.|on|in to|under of
I sleep in the ___.|bedroom|kitchen|garage
Please ___ the window; the room is warm.|open|opens|opened are
Where ___ the bathroom?|is|are|am
How many rooms ___ there?|are|is|am
We keep cold milk in the ___.|fridge|oven|wardrobe
My sister ___ the dishes every evening.|washes|wash|washing
A pillow supports your ___ when you sleep.|head|shoes|wallet
I am ___ the floor right now.|cleaning|clean|cleans
The lamp is next ___ my bed.|to|at of|into
Where do you keep your clothes?|In the wardrobe|On the roof|In the sink
A lock is usually opened with a ___.|key|pillow|carpet
""")})

# 45 fresh prompts per grammar point. The first 15 are typed gap fills,
# the next 15 are multiple choice and the last 15 are used in the final.
# Every row contains prompt, accepted form, distractors and the word cue.
GRAMMAR={
11:"""
At seven last night, I ___ a novel. |was reading|were reading|was read|read
When the lights went out, she ___ a letter.|was writing|were writing|was write|write
At noon yesterday, they ___ lunch.|were preparing|was preparing|were prepare|prepare
While you were downstairs, he ___ the window.|was cleaning|were cleaning|was clean|clean
At midnight, we ___ in our tents.|were sleeping|was sleeping|were sleep|sleep
What ___ you doing when I called?|were|was|are|be
At eight yesterday, the kettle ___ on the stove.|was boiling|were boiling|was boil|boil
The children ___ to the guide when it started raining.|were listening|was listening|were listen|listen
She ___ her bag at the time. (inkor)|was not packing|were not packing|was not pack|not / pack
We ___ the road when the bus arrived.|were crossing|was crossing|were cross|cross
___ Ali repairing his bicycle when you saw him?|was|were|is|be
I ___ dinner when you rang the bell.|was cooking|were cooking|was cook|cook
The birds ___ above the lake at six.|were flying|was flying|were fly|fly
The dog ___ loudly when the door opened.|was barking|were barking|was bark|bark
At nine, you ___ a film. (inkor)|were not watching|was not watching|were not watch|not / watch
At five yesterday afternoon, my sister ___ in the garden.|was working|were working|was work|work
While the fire alarm rang, the students ___ down the stairs.|were walking|was walking|were walk|walk
The baby ___ when the thunder started.|was crying|were crying|was cry|cry
We ___ cards at that moment.|were playing|was playing|were play|play
___ the tourists taking photos when you arrived?|were|was|are|be
While I ___ the floor, my phone rang.|was sweeping|were sweeping|was sweep|sweep
The neighbours ___ at the time. (inkor)|were not talking|was not talking|were not talk|not / talk
At ten yesterday, Omar ___ his old radio.|was fixing|were fixing|was fix|fix
The students ___ notes while the lecturer was speaking.|were taking|was taking|were take|take
___ your mother making tea at six?|was|were|is|be
I ___ my umbrella when the wind caught it.|was opening|were opening|was open|open
The river ___ quickly during the storm.|was rising|were rising|was rise|rise
At that moment, you ___ your shoes.|were tying|was tying|were tie|tie
He ___ his coat when the taxi stopped.|was putting on|were putting on|was put on|put on
The workers ___ the boxes when we entered.|were moving|was moving|were move|move
At half past four, Dildora ___ a portrait.|was drawing|were drawing|was draw|draw
While we ___ the valley, we saw a waterfall.|were exploring|was exploring|were explore|explore
___ the bus stopping when you looked out?|was|were|is|be
They ___ on the trail when it began to snow.|were hiking|was hiking|were hike|hike
The cat ___ under the sofa at that time.|was hiding|were hiding|was hide|hide
She ___ on the phone when the power failed.|was speaking|were speaking|was speak|speak
I ___ the meeting at two. (inkor)|was not attending|were not attending|was not attend|not / attend
We ___ through the forest when the sky darkened.|were travelling|was travelling|were travel|travel
What ___ he carrying when you met him?|was|were|is|be
The rain ___ heavily when the match began.|was falling|were falling|was fall|fall
You ___ to the station when I saw you.|were running|was running|were run|run
At three yesterday, the mechanic ___ an engine.|was examining|were examining|was examine|examine
They ___ their equipment at the time. (inkor)|were not using|was not using|were not use|not / use
I ___ my boots while she packed the bags.|was cleaning|were cleaning|was clean|clean
___ we sitting in the right seats when the film started?|were|was|are|be
""",
13:"""
I cannot call him now because I ___ my phone.|have lost|has lost|have lose|lose
The room is tidy: she ___ the shelves.|has cleaned|have cleaned|has clean|clean
We can eat now. We ___ dinner.|have cooked|has cooked|have cook|cook
He cannot open the file; he ___ the password.|has forgotten|have forgotten|has forget|forget
They ___ the work, so they can go home.|have finished|has finished|have finish|finish
The screen is broken. Someone ___ it.|has dropped|have dropped|has drop|drop
___ you sent the document?|have|has|are|have / has
The parcel is here. The courier ___ it.|has delivered|have delivered|has deliver|deliver
I ___ the form yet; it is still blank. (inkor)|have not completed|has not completed|have not complete|not / complete
The bus is not here; it ___ the station.|has left|have left|has leave|leave
My hands are clean because I ___ them.|have washed|has washed|have wash|wash
The windows are closed; he ___ them.|has shut|have shut|has shutting|shut
The children are ready; they ___ their bags.|have packed|has packed|have pack|pack
___ she found her keys?|has|have|is|have / has
This report is ready. We ___ it.|have written|has written|have wrote|write
I ___ a backup, so the files are safe.|have made|has made|have make|make
The computer works again; the technician ___ it.|has repaired|have repaired|has repair|repair
They ___ the meeting because the room is unavailable.|have cancelled|has cancelled|have cancel|cancel
He still needs the document. He ___ it yet. (inkor)|has not received|have not received|has not receive|not / receive
___ the shop reopened?|has|have|is|have / has
She ___ the message, so she knows the news.|has read|have read|has reading|read
The lights are on; we ___ the power problem.|have solved|has solved|have solve|solve
I ___ my wallet. I can pay now.|have found|has found|have find|find
The door will not open; the lock ___ .|has broken|have broken|has broke|break
You ___ a mistake in the address; please correct it.|have made|has made|have make|make
Our guests are here. They ___ .|have arrived|has arrived|have arrive|arrive
My tea is cold; I ___ it on the desk too long.|have left|has left|have leave|leave
The announcement is online. They ___ it.|have published|has published|have publish|publish
___ you changed your username?|have|has|do|have / has
The picture is on the wall now; the artist ___ it.|has hung|have hung|has hang|hang
The tickets are in my bag. I ___ them.|have bought|has bought|have buy|buy
The document is missing. Someone ___ it.|has removed|have removed|has remove|remove
The visitors cannot enter yet; the office ___ . (inkor)|has not opened|have not opened|has not open|not / open
She knows the result because she ___ the notice.|has seen|have seen|has saw|see
I am ready for the trip because I ___ my suitcase.|have packed|has packed|have pack|pack
___ the train arrived?|has|have|is|have / has
The page is different now; they ___ the design.|have changed|has changed|have change|change
The coffee is ready. He ___ it.|has brewed|have brewed|has brew|brew
My shoes are wet; I ___ in the rain.|have walked|has walked|have walk|walk
They can use the application now. We ___ the error.|have fixed|has fixed|have fix|fix
There is no bread left; the children ___ it all.|have eaten|has eaten|have ate|eat
The letter is on your desk. I ___ it there.|have put|has put|have putting|put
The meeting is over; the manager ___ the decision.|has announced|have announced|has announce|announce
We have no confirmation; the office ___ . (inkor)|has not replied|have not replied|has not reply|not / reply
___ your colleague finished the task?|has|have|is|have / has
""",
15:"""
Have you ever ___ a theatre performance?|seen|saw|see|see
I have never ___ on a plane.|flown|flew|fly|fly
She has ___ the email already.|sent|send|sending|send
We ___ the task yet. (inkor)|have not finished|has not finished|have not finish|not / finish
He has just ___ upstairs.|gone|went|go|go
Have they ever ___ to Samarkand and returned?|been|went|go|be
I have ___ three chapters so far this week.|read|reading|reads|read
The bus has just ___ .|arrived|arrive|arriving|arrive
___ you ever tried pottery?|have|has|are|have / has
My sister has never ___ a speech in English.|given|gave|give|give
The students have ___ two assignments today.|completed|complete|completing|complete
Has she ___ her suitcase yet?|packed|pack|packing|pack
We have recently ___ a new library.|visited|visit|visiting|visit
They have ___ returned from their tour.|just|yesterday|ago|just
My brother has ___ ridden a horse. (he has no experience)|never|yet|ago|never
She has ___ passed the entrance exam; the results came in this morning.|just|last year|ago|just
Have you ever ___ an article for a newspaper?|written|wrote|write|write
I ___ this film yet. (inkor)|have not seen|has not seen|have not saw|not / see
He has never ___ sushi.|eaten|ate|eat|eat
We have ___ two museums so far this month.|visited|visit|visiting|visit
Where is Laylo? She has ___ to the bank and is still there.|gone|been|went|go
Has the manager called you ___?|yet|ago|last week|yet
I have ___ booked the room, so there is no need to book it again.|already|ago|yesterday|already
They have never ___ a marathon.|run|ran|running|run
___ you ever met a famous writer?|have|has|were|have / has
The week is not over; we have ___ four classes so far.|had|have|having|have
My aunt has ___ to Seoul twice and come home both times.|been|gone|went|be
I have not ___ the book yet.|finished|finish|finishing|finish
We have just ___ the good news.|heard|hear|hearing|hear
He has recently ___ his first certificate.|received|receive|receiving|receive
Have you ever ___ a science workshop?|attended|attend|attending|attend
She has ___ visited that gallery; this will be her first visit.|never|already|yesterday|never
I have ___ all five questions so far.|answered|answer|answering|answer
They have ___ returned, and their coats are still wet.|just|ago|last summer|just
Has he completed the registration ___?|yet|before last year|ago|yet
We have already ___ the hotel for Friday.|booked|book|booking|book
___ your sister ever worked abroad?|has|have|does|have / has
The day is not finished; I have ___ three calls so far.|made|make|making|make
She has ___ to the clinic; she will be back later.|gone|been|went|go
I have never ___ in a helicopter.|ridden|rode|ride|ride
The students ___ their results yet. (inkor)|have not received|has not received|have not receive|not / receive
My friend has recently ___ a new language app.|downloaded|download|downloading|download
We have already ___ the invitation.|accepted|accept|accepting|accept
Have you ever ___ an international festival?|visited|visit|visiting|visit
The month is still in progress; the team has ___ six goals so far.|scored|score|scoring|score
""",
17:"""
I started an hour ago and I am still busy. I ___ the report for an hour.|have been writing|has been writing|have been write|write
She ___ English since nine this morning.|has been studying|have been studying|has been study|study
They ___ the fence all afternoon.|have been painting|has been painting|have been paint|paint
We started at six and are still here. We ___ since six.|have been waiting|has been waiting|have been wait|wait
He ___ the piano for two hours.|has been practising|have been practising|has been practise|practise
How long ___ you been learning English?|have|has|are|have / has
The ground is wet; it ___ .|has been raining|have been raining|has been rain|rain
My eyes are tired because I ___ for hours.|have been reading|has been reading|have been read|read
The students ___ their essays since Monday.|have been editing|has been editing|have been edit|edit
I ___ well lately. (inkor)|have not been sleeping|has not been sleeping|have not been sleep|not / sleep
She is out of breath because she ___ .|has been running|have been running|has been run|run
We ___ a new conversation every evening this week.|have been practising|has been practising|have been practise|practise
___ he been working on the project since yesterday?|has|have|is|have / has
You ___ the same question for ten minutes.|have been asking|has been asking|have been ask|ask
The cooks ___ since dawn.|have been preparing|has been preparing|have been prepare|prepare
He has paint on his shirt because he ___ the wall.|has been painting|have been painting|has been paint|paint
We ___ for the test since Tuesday.|have been revising|has been revising|have been revise|revise
The child ___ for half an hour.|has been crying|have been crying|has been cry|cry
They ___ the old road for several weeks.|have been repairing|has been repairing|have been repair|repair
How long ___ she been teaching online?|has|have|is|have / has
I ___ this paragraph for twenty minutes, and I am not finished.|have been rewriting|has been rewriting|have been rewrite|rewrite
You look cold. You ___ outside for a long time.|have been standing|has been standing|have been stand|stand
The dog ___ all morning.|has been barking|have been barking|has been bark|bark
The team ___ their speaking skills lately.|has been improving|have been improve|has been improve|improve
We ___ enough recently. (inkor)|have not been exercising|has not been exercising|have not been exercise|not / exercise
___ the children been playing in the garden?|have|has|are|have / has
She ___ the same recording for ten minutes.|has been listening to|have been listening to|has been listen to|listen to
I ___ at this desk since eight.|have been working|has been working|have been work|work
The sun ___ brightly since this morning.|has been shining|have been shining|has been shine|shine
My friends ___ for their interview all week.|have been preparing|has been preparing|have been prepare|prepare
His clothes are dusty because he ___ the attic.|has been cleaning|have been cleaning|has been clean|clean
We ___ for a suitable apartment since February.|have been looking|has been looking|have been look|look
The neighbours ___ their house for months.|have been renovating|has been renovating|have been renovate|renovate
How long ___ they been waiting here?|have|has|are|have / has
She ___ a new translation for forty minutes.|has been checking|have been checking|has been check|check
I ___ music since childhood. (faol mashq)|have been practising|has been practising|have been practise|practise
It ___ all day; the streets are flooded.|has been raining|have been rain|has been rain|rain
You ___ too hard lately, and you look exhausted.|have been working|has been working|have been work|work
He ___ the vocabulary every night this week.|has been reviewing|have been reviewing|has been review|review
They ___ since dawn. (inkor)|have not been travelling|has not been travelling|have not been travel|not / travel
The baby ___ for two hours, and is still asleep.|has been sleeping|have been sleeping|has been sleep|sleep
I ___ with my mentor every week since May.|have been meeting|has been meeting|have been meet|meet
The workers ___ boxes since the shop closed.|have been moving|has been moving|have been move|move
___ she been reading since lunch?|has|have|is|have / has
My classmates ___ a dialogue for the last twenty minutes.|have been practising|has been practising|have been practise|practise
""",
19:"""
I ___ five emails, and all five are in the sent folder.|have answered|have been answering|has answered|answer
She ___ the essay for two hours and is still writing it.|has been writing|has written|have been writing|write
We ___ three rooms, and they are ready to use.|have painted|have been painting|has painted|paint
How many pages ___ you written so far?|have|has|are|have / has
His hands are dirty because he ___ the engine all morning.|has been repairing|has repaired|have been repairing|repair
I ___ this person since childhood. (holat)|have known|have been knowing|has known|know
They ___ six orders today; all six have been sent.|have completed|have been completing|has completed|complete
She ___ the same problem for an hour, and she has not solved it.|has been solving|has solved|have been solving|solve
The shop ___ ten bicycles so far this week. (miqdor)|has sold|has been selling|have sold|sell
How long ___ you been reading this book?|have|has|did|have / has
We ___ the final version; it is ready for release.|have tested|have been testing|has tested|test
He ___ letters for an hour and is still at his desk.|has been writing|has written|have been writing|write
I ___ a bicycle for ten years. (egalik)|have owned|have been owning|has owned|own
The engineer ___ four measurements today. (miqdor)|has taken|has been taking|have taken|take
They ___ the floor for twenty minutes and are not finished.|have been cleaning|have cleaned|has been cleaning|clean
She ___ her three assignments; all are submitted.|has finished|has been finishing|have finished|finish
We ___ this room since eight, and the walls are still unfinished.|have been decorating|have decorated|has been decorating|decorate
How many times ___ he visited this gallery?|has|have|is|have / has
I ___ twenty words today; I can remember all of them.|have learned|have been learning|has learned|learn
The team ___ on this prototype all week; it is not ready yet.|has been working|has worked|have been working|work
My neighbour ___ this house since 2015. (egalik)|has owned|has been owning|have owned|own
She ___ two portraits this morning, both finished.|has drawn|has been drawing|have drawn|draw
The students ___ their speaking skills all month; the practice continues.|have been improving|have improved|has been improving|improve
We ___ the checklist; every item is done.|have completed|have been completing|has completed|complete
He ___ the same podcast for forty minutes and is still listening.|has been listening to|has listened to|have been listening to|listen to
The artist ___ three posters since lunch. (miqdor)|has created|has been creating|have created|create
I ___ this street for years. (tanishlik)|have known|have been knowing|has known|know
They ___ the report for an hour, so it is not ready yet.|have been writing|have written|has been writing|write
She ___ seven customers today. (yakunlangan miqdor)|has helped|has been helping|have helped|help
How long ___ the group been practising?|has|have|did|have / has
We ___ all twenty files; none are missing.|have checked|have been checking|has checked|check
The floor is wet because I ___ it for the last ten minutes.|have been washing|have washed|has been washing|wash
The students ___ four questions correctly so far. (son)|have answered|have been answering|has answered|answer
She ___ her own flat since 2020. (egalik)|has owned|has been owning|have owned|own
The child ___ pictures all afternoon, and he is still drawing.|has been drawing|has drawn|have been drawing|draw
I ___ my three work goals today; they are all marked complete.|have reached|have been reaching|has reached|reach
The company ___ for new staff all month, but several posts are still empty.|has been recruiting|has recruited|have been recruiting|recruit
How many exercises ___ you completed?|have|has|are|have / has
She ___ the answer since yesterday. (bilim)|has known|has been knowing|have known|know
The chef ___ six cakes, and they are ready to sell.|has baked|has been baking|have baked|bake
We ___ the same machine for two hours, and the repair is not finished.|have been fixing|have fixed|has been fixing|fix
He ___ two chapters; both are finished.|has read|has been reading|have read|read
The workers ___ bags all morning, and more are coming.|have been carrying|have carried|has been carrying|carry
I ___ my phone for a week. (egalik)|have had|have been having|has had|have
She ___ the three requested documents; all are in the inbox.|has sent|has been sending|have sent|send
"""
}

def grammar_bank(i,item,rows):
    groups={
        11:'Past Continuous: was/were + -ing; inkor va so‘roqda yordamchi fe’lni tekshiring.',
        13:'Hozirgi natija: have/has + V3.',
        15:'Tajriba va hali tugamagan vaqt: have/has + V3; signal so‘zining ma’nosiga e’tibor bering.',
        17:'Davom etayotgan jarayon: have/has + been + V-ing.',
        19:'Miqdor va yakunlangan natija → Present Perfect Simple; jarayon/davomiylik → Continuous. Holat fe’llarida Simple.'
    }
    out=[]
    for prompt, answer, w1, w2, hint in rows(GRAMMAR[i]):
        out.append(item(prompt,answer,w1,w2,hint,groups[i]+' To‘g‘ri shakl: '+answer+'.'))
    return out
