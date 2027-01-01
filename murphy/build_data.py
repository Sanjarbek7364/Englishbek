"""Original Englishbek R. Murphy companion course. Rebuild data and optional offline audio.
Run: python3 murphy/build_data.py [--audio] (audio requires ffmpeg with flite).
The grammar sequence follows the first fifteen grammar points; all examples and exercises are original.
"""
from pathlib import Path
import json, random, re, subprocess, base64, sys
from tempfile import TemporaryDirectory
ROOT=Path(__file__).resolve().parent

def rows(s):
    return [tuple(x.strip() for x in line.split('|')) for line in s.strip().splitlines() if line.strip()]

def words(s):
    out=[dict(en=en,uz=uz,context=ctx) for en,uz,ctx in rows(s)]
    assert len(out)==30 and all(x['context'].count('___')==1 for x in out)
    return out

def rule(title,body,ex,uz):
    return dict(title=title,body=body,en=ex,uz=uz)

V={
1:words("""
watering can|suv sepgich|She is filling the ___.
seedling|nihol|A tiny ___ is growing near the window.
balcony|balkon|We are drinking tea on the ___.
ladder|narvon|He is climbing a ___.
dustpan|xokandoz|I am looking for the ___.
broom|supurgi|Dad is sweeping with a ___.
kettle|choynak|The ___ is whistling.
apron|fartuk|The cook is putting on an ___.
chopping board|taxta (to‘g‘rash uchun)|She is washing the ___.
sponge|gubka|He is cleaning the cup with a ___.
laundry|kir yuviladigan kiyimlar|We are folding the ___.
clothesline|kir iladigan ip|They are hanging the shirts on the ___.
curtain|parda|I am opening the ___.
bookshelf|kitob javoni|Ali is arranging books on the ___.
hammer|bolg‘a|She is holding a ___.
screwdriver|buragich|He is using a ___ to fix the handle.
paintbrush|bo‘yoq cho‘tkasi|The artist is cleaning her ___.
sketch|xomaki rasm|The student is drawing a ___.
canvas|rasm matosi|He is painting on a ___.
headphones|quloqchin|I am wearing my ___.
microphone|mikrofon|The singer is testing the ___.
tripod|uch oyoqli taglik|The photographer is setting up a ___.
lens|obyektiv|She is changing the camera ___.
notebook|daftar|I am writing in my ___.
eraser|o‘chirg‘ich|The child is using an ___.
envelope|konvert|She is putting the letter in an ___.
sticker|yopishtirma|He is sticking a ___ on the box.
backpack|ryukzak|The boy is packing his ___.
shoelace|poyabzal bog‘ichi|I am tying a ___.
doorbell|eshik qo‘ng‘irog‘i|Someone is ringing the ___.
"""),
2:words("""
first name|ism|My ___ is Laylo.
surname|familiya|Please write your ___ after your given name.
nickname|laqab|My friends call me by my ___.
hometown|tug‘ilib o‘sgan shahar|Fergana is my ___.
nationality|millat|What is your ___?
citizenship|fuqarolik|The form asks about your ___.
address|manzil|Please write your home ___ here.
neighbourhood|mahalla|I live in a quiet ___.
resident|yashovchi|I am a ___ of this city.
birthplace|tug‘ilgan joy|My ___ is Kokand.
birthday|tug‘ilgan kun|My ___ is in May.
age|yosh|What is your ___?
interest|qiziqish|Music is a personal ___ of mine.
hobby|sevimli mashg‘ulot|Cycling is my favourite ___.
talent|iste’dod|Drawing is my special ___.
ambition|orzu-maqsad|My ___ is to teach English.
personality|xarakter|Tell me about your ___.
friendly|do‘stona|My new classmate is very ___.
outgoing|kirishimli|She enjoys meeting people; she is ___.
patient|sabrli|He can wait calmly; he is ___.
reliable|ishonchli|You can trust her; she is ___.
curious|qiziquvchan|I am ___ about other cultures.
polite|odobli|It is ___ to say thank you.
shy|uyatchan|I feel ___ when I meet strangers.
confident|o‘ziga ishongan|She feels ___ when speaking English.
greeting|salomlashish|Hello is a common ___.
introduction|tanishtirish|Let me make a short ___.
acquaintance|tanish|He is a new ___, not a close friend yet.
pleasure|mamnuniyat|It is a ___ to meet you.
background|kelib chiqish va tajriba|Tell us about your educational ___.
"""),
3:words("""
alarm clock|budilnik|My ___ rings at six every morning.
routine|kun tartibi|Exercise is part of my daily ___.
breakfast|nonushta|We have ___ at seven.
commute|ishga qatnov|My daily ___ takes twenty minutes.
schedule|jadval|She checks her ___ each morning.
appointment|uchrashuv (belgilangan vaqt)|He has a dental ___ on Fridays.
deadline|oxirgi muddat|The project ___ is next Monday.
diary|kundalik daftar|I keep a ___ to record my activities.
weekday|ish kuni|Monday is a ___.
weekend|hafta oxiri|We rest at the ___.
sunrise|quyosh chiqishi|Farmers often get up before ___.
sunset|quyosh botishi|We walk home before ___.
lunch break|tushlik tanaffusi|My ___ starts at one.
errand|yumush|Buying milk is a quick ___.
groceries|oziq-ovqat xaridlari|I buy ___ every Saturday.
supermarket|supermarket|The local ___ opens at eight.
currency|valyuta|The shop accepts local ___.
receipt|chek|She always keeps the ___ after paying.
checkout|kassa|We pay at the ___.
queue|navbat|He waits in a ___ at the bank.
exercise mat|mashq gilamchasi|I use an ___ for yoga.
timetable|dars jadvali|The students follow a weekly ___.
library card|kutubxona kartasi|You need a ___ to borrow books.
newspaper|gazeta|Grandfather reads a ___ every morning.
podcast|podkast|She listens to a ___ on the bus.
habit|odat|Brushing teeth is a healthy ___.
frequency|takrorlanish tezligi|The chart shows the ___ of each activity.
often|tez-tez|We ___ visit our neighbours.
rarely|kamdan-kam|He ___ watches television.
regularly|muntazam|She practises English ___.
"""),
4:words("""
zero|nol|The scoreboard shows ___ points.
one|bir|I need ___ ticket, not two.
two|ikki|A bicycle has ___ wheels.
three|uch|A triangle has ___ sides.
four|to‘rt|A square has ___ corners.
five|besh|A hand has ___ fingers.
six|olti|A cube has ___ faces.
seven|yetti|There are ___ days in a week.
eight|sakkiz|An octopus has ___ arms.
nine|to‘qqiz|Three times three is ___.
ten|o‘n|Two hands have ___ fingers.
eleven|o‘n bir|A football team has ___ players on the pitch.
twelve|o‘n ikki|A year has ___ months.
thirteen|o‘n uch|Twelve plus one is ___.
fourteen|o‘n to‘rt|Seven plus seven is ___.
fifteen|o‘n besh|Three times five is ___.
sixteen|o‘n olti|Four times four is ___.
seventeen|o‘n yetti|Eighteen minus one is ___.
eighteen|o‘n sakkiz|Nine plus nine is ___.
nineteen|o‘n to‘qqiz|Twenty minus one is ___.
twenty|yigirma|Ten plus ten is ___.
thirty|o‘ttiz|Three times ten is ___.
forty|qirq|Four times ten is ___.
fifty|ellik|Half of a hundred is ___.
sixty|oltmish|An hour has ___ minutes.
seventy|yetmish|Seven times ten is ___.
eighty|sakson|Eight times ten is ___.
ninety|to‘qson|A right angle measures ___ degrees.
hundred|yuz|A century contains one ___ years.
thousand|ming|Ten hundreds make one ___.
"""),
5:words("""
traffic|yo‘l harakati|The ___ is heavy near the bridge.
crossing|piyodalar o‘tish joyi|Use the pedestrian ___ to cross safely.
pavement|trotuar|People are walking along the ___.
roundabout|aylanma chorraha|Take the second exit at the ___.
intersection|chorraha|The traffic light is at the ___.
bus stop|avtobus bekati|We are waiting at the ___.
fare|yo‘l haqi|The driver collects the ___.
passenger|yo‘lovchi|A ___ is sitting by the window.
platform|perron|The train leaves from ___ 4.
subway|metro|She takes the ___ to work.
motorway|katta tezkor yo‘l|Cars are moving on the ___.
vehicle|transport vositasi|Every ___ needs working lights.
helmet|kaska|The cyclist is wearing a ___.
pedestrian|piyoda|A ___ is crossing the street.
signal|signal|The red ___ means stop.
detour|aylanma yo‘l|The road closure forces a ___.
lane|harakat bo‘lagi|The bus uses the left ___.
bridge|ko‘prik|We walk across the ___.
tunnel|tunnel|The train is entering a dark ___.
station|bekat (vokzal)|Meet me at the railway ___.
parking lot|avtoturargoh|The car is in the ___.
fuel|yoqilg‘i|The vehicle needs ___.
engine|dvigatel|The mechanic is checking the ___.
wheel|g‘ildirak|A damaged ___ is being repaired.
brake|tormoz|Press the ___ to slow down.
accelerator|gaz pedali|The driver presses the ___.
map|xarita|We are looking at a ___.
destination|manzil (boriladigan joy)|What is your final ___?
delay|kechikish|A technical problem causes a ___.
congestion|tirbandlik|The city has serious road ___.
"""),
6:words("""
parent|ota yoki ona|A mother or father is a ___.
mother|ona|My ___ gave birth to me.
father|ota|My ___ is my dad.
sibling|aka-uka yoki opa-singil|A brother or sister is a ___.
brother|aka yoki uka|My male sibling is my ___.
sister|opa yoki singil|My female sibling is my ___.
grandmother|buvi|My mother's mother is my ___.
grandfather|buva|My father's father is my ___.
grandchild|nabira|My son's child is my ___.
aunt|amma yoki xola|My mother's sister is my ___.
uncle|amaki yoki tog‘a|My father's brother is my ___.
cousin|amakivachcha yoki xolavachcha|My aunt's child is my ___.
niece|jiyan (qiz)|My sister's daughter is my ___.
nephew|jiyan (o‘g‘il)|My brother's son is my ___.
daughter|qiz farzand|Their female child is their ___.
son|o‘g‘il farzand|Their male child is their ___.
spouse|turmush o‘rtog‘i|A husband or wife is a ___.
husband|er|Her male spouse is her ___.
wife|xotin|His female spouse is his ___.
twins|egizaklar|Two children born together are ___.
relative|qarindosh|An uncle is a ___.
generation|avlod|Grandchildren belong to a younger ___.
ancestor|ajdod|A person from an earlier family generation is an ___.
descendant|avlod (nasl)|A child of a family line is a ___.
stepfather|o‘gay ota|My mother's new husband is my ___.
stepmother|o‘gay ona|My father's new wife is my ___.
guardian|vasiy|A ___ legally cares for a child.
household|xonadon|Everyone living in one home forms a ___.
family tree|shajara|This diagram of our relatives is a ___.
reunion|qayta uchrashuv|The whole family gathers for a ___.
"""),
7:words("""
opinion|fikr|In my ___, the plan is useful.
belief|ishonch|She has a strong ___ in education.
preference|afzal ko‘rish|My ___ is for quiet rooms.
knowledge|bilim|Reading improves your ___.
memory|xotira|He has a good ___ for faces.
impression|taassurot|The performance made a lasting ___.
recognition|tanib olish|Facial ___ is a useful skill.
ownership|egalik|The document proves ___ of the house.
possession|mulk|This book is my most valued ___.
property|mol-mulk|The land is private ___.
requirement|talab|A passport is a ___ for this trip.
necessity|zarurat|Clean water is a basic ___.
desire|istak|She has a ___ to learn.
satisfaction|qoniqish|Success gives him great ___.
disappointment|hafsalasi pir bo‘lish|The cancellation caused ___.
concern|tashvish|Safety is our main ___.
doubt|shubha|There is no ___ that she tried.
certainty|aniqlik (ishonch)|Nobody knows the result with ___.
assumption|taxmin|The argument rests on an untested ___.
evidence|dalil|The scientist is collecting ___.
reason|sabab|What is the ___ for the change?
purpose|maqsad|The ___ of this meeting is planning.
attitude|munosabat|He has a positive ___ towards learning.
awareness|xabardorlik|The campaign raises ___ about recycling.
progress|taraqqiyot|The pupils are making steady ___.
improvement|yaxshilanish|There is an ___ in her pronunciation.
development|rivojlanish|The city is seeing rapid ___.
temperature|harorat|The ___ is rising slowly.
population|aholi|The ___ is increasing every year.
trend|tendensiya|The graph shows a clear ___.
"""),
8:words("""
teacher|o‘qituvchi|A ___ explains lessons to students.
doctor|shifokor|A ___ diagnoses illnesses.
nurse|hamshira|A ___ cares for patients.
engineer|muhandis|An ___ designs machines.
architect|me’mor|An ___ designs buildings.
carpenter|duradgor|A ___ makes wooden furniture.
electrician|elektrik|An ___ repairs electrical wiring.
plumber|santexnik|A ___ fixes water pipes.
mechanic|mexanik|A ___ repairs cars.
accountant|hisobchi|An ___ prepares financial records.
lawyer|huquqshunos|A ___ gives legal advice.
translator|tarjimon|A ___ converts written text between languages.
interpreter|og‘zaki tarjimon|An ___ translates spoken language.
journalist|jurnalist|A ___ reports the news.
photographer|fotograf|A ___ takes professional pictures.
designer|dizayner|A ___ creates visual layouts.
programmer|dasturchi|A ___ writes computer code.
researcher|tadqiqotchi|A ___ investigates a question.
scientist|olim|A ___ conducts scientific experiments.
farmer|fermer|A ___ grows crops.
baker|novvoy|A ___ makes bread.
chef|oshpaz|A ___ prepares dishes in a restaurant.
waiter|ofitsiant|A ___ serves meals to customers.
cashier|kassir|A ___ receives payments.
pilot|uchuvchi|A ___ flies an aircraft.
firefighter|o‘t o‘chiruvchi|A ___ puts out fires.
dentist|tish shifokori|A ___ treats teeth.
pharmacist|farmatsevt|A ___ dispenses medicines.
tailor|tikuvchi|A ___ makes or alters clothing.
librarian|kutubxonachi|A ___ manages books and library services.
"""),
9:words("""
yesterday|kecha|We finished the work ___.
ago|oldin|They arrived two hours ___.
previous|avvalgi|We discussed the ___ meeting.
historic|tarixiy (muhim)|The town celebrated a ___ event.
childhood|bolalik|I enjoyed reading during my ___.
event|voqea|The festival was a memorable ___.
accident|baxtsiz hodisa|The ___ happened on Monday.
journey|safar|Our long ___ ended at dusk.
experience|tajriba|Living abroad was a valuable ___.
achievement|yutuq|Winning the prize was a great ___.
discovery|kashfiyot|The laboratory made an important ___.
invention|ixtiro|The telephone was a major ___.
competition|musobaqa|She entered a swimming ___.
award|mukofot|The author received an ___.
champion|chempion|Our team became the ___.
victory|g‘alaba|The fans celebrated the ___.
defeat|mag‘lubiyat|The players learned from their ___.
celebration|bayram tadbiri|The wedding ___ lasted all evening.
guest|mehmon|A ___ knocked on the door.
invitation|taklifnoma|We received an ___ to the ceremony.
ceremony|marosim|The graduation ___ took place in June.
concert|konsert|They attended a jazz ___.
exhibition|ko‘rgazma|We visited an art ___.
museum|muzey|The class went to the ___.
souvenir|esdalik buyumi|I bought a small ___ on the trip.
photograph|fotosurat|He showed me an old ___.
document|hujjat|She signed the ___ last week.
letter|xat|I posted a ___ to my friend.
parcel|posilka|The courier delivered a ___.
report|hisobot|The manager completed the ___.
"""),
10:words("""
passport|pasport|Show your ___ at the border.
visa|viza|Apply for a ___ before the trip.
boarding pass|samolyotga chiqish taloni|Scan your ___ at the gate.
luggage|yuk (bagaj)|Put your ___ on the scale.
suitcase|chamadon|I packed clothes in my ___.
carry-on|qo‘l yuki|This small ___ fits above the seat.
airport|aeroport|We arrived at the ___ early.
terminal|terminal|The flight leaves from ___ 2.
departure|jo‘nab ketish|Check the ___ time on the screen.
arrival|yetib kelish|The ___ time is 11 a.m.
gate|chiqish darvozasi|Go to ___ 12 for your flight.
flight|aviaqatnov|Our ___ takes three hours.
airline|aviakompaniya|Which ___ operates this route?
reservation|oldindan band qilish|I have a hotel ___ under my name.
booking|bron|Please confirm your ___ by email.
accommodation|turar joy|We need ___ for three nights.
reception|qabulxona|Collect your room key at ___.
single room|bir kishilik xona|I need a ___ for one person.
double room|ikki kishilik xona|We reserved a ___ for two adults.
check-in|ro‘yxatdan o‘tish|Hotel ___ begins at two.
check-out|xonani bo‘shatish|Hotel ___ is before noon.
itinerary|safar rejasi|The travel ___ lists every planned stop.
tour|sayohat ekskursiyasi|We booked a guided city ___.
guide|gid|Our ___ will explain the sights.
landmark|mashhur diqqatga sazovor joy|The historic tower is a famous ___.
beach|sohil|We spent the afternoon on the ___.
mountain|tog‘|They climbed a high ___.
resort|kurort|The family stayed at a seaside ___.
exchange rate|valyuta kursi|Check the ___ before changing money.
travel insurance|sayohat sug‘urtasi|Buy ___ to cover unexpected travel problems.
""")
}

# Verb paradigms (base, -ing, third person, past). They are used to create
# original, context-specific sentence questions, not imported from a textbook.
FORMS={k:(g,s,p) for k,g,s,p in rows("""
read|reading|reads|read
cook|cooking|cooks|cooked
write|writing|writes|wrote
carry|carrying|carries|carried
make|making|makes|made
run|running|runs|ran
take|taking|takes|took
sit|sitting|sits|sat
swim|swimming|swims|swam
listen|listening|listens|listened
clean|cleaning|cleans|cleaned
paint|painting|paints|painted
wait|waiting|waits|waited
repair|repairing|repairs|repaired
shop|shopping|shops|shopped
wash|washing|washes|washed
open|opening|opens|opened
close|closing|closes|closed
study|studying|studies|studied
travel|travelling|travels|travelled
play|playing|plays|played
work|working|works|worked
learn|learning|learns|learned
walk|walking|walks|walked
check|checking|checks|checked
drive|driving|drives|drove
watch|watching|watches|watched
help|helping|helps|helped
choose|choosing|chooses|chose
visit|visiting|visits|visited
build|building|builds|built
sell|selling|sells|sold
send|sending|sends|sent
buy|buying|buys|bought
find|finding|finds|found
meet|meeting|meets|met
speak|speaking|speaks|spoke
drink|drinking|drinks|drank
eat|eating|eats|ate
go|going|goes|went
teach|teaching|teaches|taught
sleep|sleeping|sleeps|slept
draw|drawing|draws|drew
plan|planning|plans|planned
stop|stopping|stops|stopped
wear|wearing|wears|wore
look|looking|looks|looked
use|using|uses|used
change|changing|changes|changed
grow|growing|grows|grew
become|becoming|becomes|became
improve|improving|improves|improved
increase|increasing|increases|increased
fall|falling|falls|fell
get|getting|gets|got
rise|rising|rises|rose
know|knowing|knows|knew
believe|believing|believes|believed
understand|understanding|understands|understood
need|needing|needs|needed
want|wanting|wants|wanted
prefer|preferring|prefers|preferred
own|owning|owns|owned
belong|belonging|belongs|belonged
mean|meaning|means|meant
remember|remembering|remembers|remembered
like|liking|likes|liked
hate|hating|hates|hated
seem|seeming|seems|seemed
contain|containing|contains|contained
matter|mattering|matters|mattered
depend|depending|depends|depended
consist|consisting|consists|consisted
agree|agreeing|agrees|agreed
recognise|recognising|recognises|recognised
include|including|includes|included
""")}
def person(subject):
    if subject=='I':return 'am',False
    if subject in ('you','we','they') or (subject.endswith('s') and subject not in ('James','Chris','the bus')) or subject in ('the children',):
        return 'are',False
    return 'is',True

def variants(ans):
    ans=ans.lower()
    extra=[ans]
    for a,b in [("am not","'m not"),("is not","isn't"),("are not","aren't"),("does not","doesn't"),("do not","don't"),("did not","didn't")]:
        if a in ans:extra.append(ans.replace(a,b))
    if 'travelling' in ans:extra.append(ans.replace('travelling','traveling'))
    if 'travelled' in ans:extra.append(ans.replace('travelled','traveled'))
    if 'learned' in ans:extra.append(ans.replace('learned','learnt'))
    return extra

def item(prompt,answer,wrong1,wrong2,hint='',why=''):
    assert len({answer,wrong1,wrong2})==3, (prompt,answer,wrong1,wrong2)
    return dict(prompt=prompt,answers=variants(answer),distractors=[wrong1,wrong2],hint=hint,why=why or 'To‘g‘ri shakl: '+answer+'.')

def cap(s): return s[:1].upper()+s[1:]

CORE=rows("""
I|read|a message from my friend
she|cook|vegetable soup
they|write|a short article
he|carry|a heavy box
we|make|a paper model
you|run|along the river
the child|take|a picture of the sky
my neighbour|sit|near the gate
the swimmers|swim|in the pool
I|listen|to the evening news
the boys|clean|their classroom
the artist|paint|a bird
we|wait|outside the office
he|repair|his bicycle
the customers|shop|for winter clothes
she|wash|the dishes
I|open|the living-room window
the shopkeeper|close|the front door
you|study|the lesson notes
my friends|travel|by train
she|play|the piano
he|work|in the garden
we|learn|a useful expression
the visitors|walk|around the park
I|check|the weather forecast
the driver|drive|a small van
the children|watch|a wildlife film
he|help|his brother
you|choose|a new jacket
they|visit|the school library
the builders|build|a wooden shed
my aunt|sell|flowers at the market
we|send|a postcard
he|buy|a bottle of water
the students|find|examples in the text
I|meet|my classmates
she|speak|to the manager
the workers|drink|fresh water
the baby|eat|an apple
they|go|to the sports centre
my uncle|teach|English
the cats|sleep|under the tree
you|draw|a city street
we|plan|a small party
the bus|stop|by the school
""")
assert len(CORE)==45
# Create separate examples for each grammar point by pairing rotating subjects,
# verbs and topics with the tense-specific setting. Questions are unique within each lesson.
def tense_bank(kind):
    out=[]
    for i,(s,v,tail) in enumerate(CORE):
        g,third,past=FORMS[v];be,is3=person(s);do='does' if is3 else 'do'
        base=third if is3 else v; S=cap(s)
        if kind==1:
            signal=['right now','at the moment','this minute'][i%3]
            if i%5==3:
                p=f'{S} ___ {tail} {signal}.'
                out.append(item(p,be+' not '+g,be+' not '+v,do+' not '+g,'not / '+v,'Inkor: am/is/are + not + -ing.'))
            elif i%5==4:
                p=f'___ {s} {g} {tail} {signal}?'
                wrong=['am','is','are']; wrong.remove(be)
                out.append(item(p,be,*wrong,'be','So‘roqda am/is/are egadan oldin keladi.'))
            else:
                out.append(item(f'{S} ___ {tail} {signal}.',be+' '+g,base,be+' '+v,v,'Hozir davom etayotgan harakat: am/is/are + -ing.'))
        elif kind==3:
            signal=['every morning','on Mondays','each week','after school','every afternoon'][i%5]
            if i%5==3:
                out.append(item(f'{S} ___ {tail} every week.',do+' not '+v,('do' if do=='does' else 'does')+' not '+v,be+' not '+g,'not / '+v,'Present Simple inkori: do/does not + fe’lning asosiy shakli.'))
            elif i%5==4:
                out.append(item(f'___ {s} {v} {tail} on Sundays?',do,'does' if do=='do' else 'do',be,'do / does','So‘roq: Do/Does + ega + asosiy fe’l.'))
            else:
                wrong= v if is3 else third
                out.append(item(f'{S} usually ___ {tail} {signal}.',base,be+' '+g,wrong,v,'Odatlarda Present Simple ishlatiladi; he/she/it bilan -s/-es.'))
        elif kind==5:
            if i%2==0:
                out.append(item(f'{S} ___ {tail} right now.',be+' '+g,base,be+' '+v,v,'Right now → Present Continuous.'))
            else:
                out.append(item(f'{S} ___ {tail} every Saturday.',base,be+' '+g,v if is3 else third,v,'Every Saturday → Present Simple, muntazam odat.'))
        elif kind==9:
            when=['yesterday','last Friday','two days ago','last summer','last night'][i%5]
            if i%5==3:
                d='did not '+v
                bad='did not '+past if past!=v else 'did not '+g
                out.append(item(f'{S} ___ {tail} {when}.',d,bad,do+' not '+v,'not / '+v,'O‘tgan zamon inkori: did not + asosiy fe’l.'))
            elif i%5==4:
                out.append(item(f'___ {s} {v} {tail} {when}?','did',do,be,'did / do','Past Simple so‘roqda did + asosiy fe’l.'))
            else:
                bad=base if base!=past else be+' '+g
                bad2=be+' '+g if bad!=be+' '+g else be+' '+v
                out.append(item(f'{S} ___ {tail} {when}.',past,bad,bad2,v,'Yakunlangan o‘tgan voqea: fe’lning o‘tgan shakli.'))
    return out

STATIVE=rows("""
I|know|the answer
she|believe|your explanation
they|understand|the instructions
he|need|a quiet workspace
we|want|a better solution
you|prefer|green tea
my neighbour|own|a small house
the keys|belong|to our manager
this symbol|mean|danger
I|remember|her address
the children|like|fresh fruit
he|hate|loud noise
the idea|seem|reasonable
this bottle|contain|olive oil
the result|matter|to everyone
we|depend|on clean water
the course|consist|of ten modules
I|agree|with your suggestion
she|recognise|that voice
the price|include|breakfast
""")
CHANGE=rows("""
the city|grow|rapidly
the weather|get|warmer this week
our English|improve|day by day
the price|increase|this month
the temperature|fall|quickly
the river|rise|after the rain
the town|change|very fast
my pronunciation|become|clearer
the children|learn|more each day
the team|build|a new service
the students|work|on a temporary project
he|stay|with friends this month
she|wear|glasses today
we|use|a different room this week
they|repair|the road this month
the shop|sell|more winter coats these days
you|study|at home this week
I|read|a long novel this month
the family|plan|a move this week
my aunt|teach|online this term
my brother|look|for a flat
the company|change|its opening hours this month
the plants|grow|faster this season
the workers|paint|the office this week
the pupils|write|a shared story this month
""".replace('he|stay|with friends this month','he|work|from home this month'))
def contrast2():
    out=[]
    for s,v,t in STATIVE:
        g,third,past=FORMS[v];be,is3=person(s);base=third if is3 else v
        out.append(item(f'{cap(s)} ___ {t}.',base,be+' '+g, v if is3 else third,v,'Holat, fikr yoki egalik fe’li odatda Present Simple bilan keladi.'))
    for s,v,t in CHANGE:
        g,third,past=FORMS[v];be,is3=person(s);base=third if is3 else v
        out.append(item(f'{cap(s)} ___ {t}.',be+' '+g,base,be+' '+v,v,'Vaqtinchalik yoki rivojlanayotgan vaziyat: Present Continuous.'))
    # Distribute both types across the three sections.
    random.Random(407).shuffle(out)
    return out

NOTES={
1:[
rule('Hozir davom etayotgan harakat','Ega + am/is/are + V-ing. Gap ayni damdagi jarayonni bildiradi.','Nodira is preparing a presentation.','Nodira taqdimot tayyorlayapti.'),
rule('Inkor','am/is/are dan keyin not qo‘yamiz.','They are not packing the boxes.','Ular qutilarni joylamayapti.'),
rule('So‘roq','Am/Is/Are + ega + V-ing? Qisqa javobda helping verb saqlanadi.','Is Omar fixing the shelf? Yes, he is.','Omar javonni tuzatyaptimi? Ha.'),
rule('Imlo','Odatda -ing; oxirgi jim e tushadi (make → making); qisqa urg‘uli CVC fe’lda oxirgi undosh ko‘pincha ikki marta yoziladi (sit → sitting).','I am sitting near the window.','Men deraza yonida o‘tiribman.')
],
2:[
rule('Salomlashish va ism','Hello yoki Hi bilan boshlang. Rasmiy uchrashuvda Good morning ishlatish mumkin.','Hello, my name is Malika.','Salom, mening ismim Malika.'),
rule('Kelib chiqish','I am from + joy; I live in + yashash joyi.','I am from Kokand, but I live in Fergana.','Men Qo‘qondanman, lekin Farg‘onada yashayman.'),
rule('Qiziqish','My hobby is + ot/-ing. I enjoy + ot/-ing.','I enjoy taking pictures.','Men suratga olishni yoqtiraman.'),
rule('Suhbatni davom ettirish','Savol bilan suhbatdoshni ham tanishing. Nice to meet you — muloyim yakun.','What do you enjoy doing? — Nice to meet you!','Nima qilishni yoqtirasiz? — Tanishganimdan xursandman.')
],
3:[
rule('Odat va fakt','Present Simple muntazam voqealar, jadval va doimiy faktlarni bildiradi. I/you/we/they + V.','We practise after lunch every day.','Biz har kuni tushlikdan so‘ng mashq qilamiz.'),
rule('He, she, it','Uchinchi shaxs birlikda -s/-es; undosh + y → -ies.','My cousin studies in the evening.','Mening amakivachcham kechqurun o‘qiydi.'),
rule('Inkor','I/you/we/they + do not; he/she/it + does not. Asosiy fe’l -s olmaydi.','She does not drink coffee.','U qahva ichmaydi.'),
rule('So‘roq va ravish','Do/Does bilan savol tuzing. Usually, often, rarely odatda asosiy fe’ldan oldin keladi.','Does he usually walk to school?','U odatda maktabga piyoda boradimi?')
],
4:[
rule('0–19','1–12 alohida yodlanadi. 13–19 ko‘pincha -teen bilan tugaydi.','There are seventeen pupils.','O‘n yetti nafar o‘quvchi bor.'),
rule('O‘nliklar','Twenty, thirty, forty, fifty, sixty, seventy, eighty, ninety. 21–99 (to‘liq o‘nlikdan boshqa) chiziqcha bilan yoziladi.','I need forty-two notebooks.','Menga qirq ikkita daftar kerak.'),
rule('Yuz va ming','Aniq sondan keyin hundred/thousand ko‘plik olmaydi: two hundred, three thousand.','The ticket costs two hundred units.','Chipta ikki yuz birlik turadi.'),
rule('Raqamni aytish','Telefon raqamlarida raqamlar alohida o‘qiladi; zero yoki oh ishlatiladi. Sonni miqdor, yosh, narx va vaqtga tatbiq qiling.','My room number is two-zero-six.','Xonam raqami 206.')
],
5:[
rule('Vaqtni aniqlang','Odat yoki umumiy fakt — Present Simple; ayni damdagi jarayon — Present Continuous.','I cycle to work every day. Today I am taking the bus.','Men har kuni velosipedda ishga boraman. Bugun avtobusda ketyapman.'),
rule('Davomiy belgi','Now, right now, at the moment kabi belgilar ko‘pincha jarayonni ko‘rsatadi.','Look! The traffic is moving again.','Qarang! Transport yana harakatlanyapti.'),
rule('Muntazamlik belgisi','Usually, every week, always kabi belgilar odatni bildirishda ishlatiladi.','The train leaves at seven on weekdays.','Poyezd ish kunlari soat yettida jo‘naydi.'),
rule('Bir-biriga qarshi ikki vaziyat','Vaqt belgisi bilan birga gap ma’nosini ham tekshiring.','Aziza works at a bank, but she is working from home today.','Aziza bankda ishlaydi, ammo bugun uydan ishlayapti.')
],
6:[
rule('Yaqin oila','Parent, sibling, brother va sister kabi so‘zlar yaqin oila a’zolarini bildiradi.','I have one brother and two sisters.','Mening bir akam va ikki singlim bor.'),
rule('Keng qarindoshlik','Aunt, uncle, cousin, niece va nephew munosabatni aniq ifodalaydi.','My cousin is my aunt’s daughter.','Mening xolavachcham xolamning qizi.'),
rule('Egalik','Possessive sifatlar my/your/his/her/our/their ot oldida; ’s qarindoshlikni bog‘laydi.','This is my father’s sister.','Bu dadamning singlisi.'),
rule('Oila haqida so‘rash','How many ...? yoki Do you have ...? bilan so‘rang.','Do you have any siblings?','Aka-uka yoki opa-singillaringiz bormi?')
],
7:[
rule('Holat fe’llari','Know, believe, understand, need, own kabi fe’llar odatda Present Simple bilan keladi.','I understand the question now.','Men hozir savolni tushunaman.'),
rule('Fikr va jarayon','Think kabi ayrim fe’llar ma’nosiga qarab o‘zgaradi: fikr → simple, o‘ylab ko‘rish → continuous.','I think it is useful. I am thinking about the details.','Menimcha, bu foydali. Tafsilotlarni o‘ylab ko‘ryapman.'),
rule('Vaqtinchalik holat va o‘zgarish','Asta-sekin o‘zgarayotgan vaziyatda Present Continuous ishlatilishi mumkin.','The town is becoming busier.','Shahar tobora gavjumlashyapti.'),
rule('Ma’no birinchi o‘rinda','Hozir so‘zi bo‘lsa ham holat fe’li simple bo‘lishi mumkin. Vaqtinchalik faoliyat esa continuous bilan ifodalanadi.','She owns a bike, but she is using a bus this week.','Uning velosipedi bor, lekin shu hafta avtobusdan foydalanmoqda.')
],
8:[
rule('Kasbni aytish','I am a/an + birlik kasb nomi. Unli tovushdan oldin an, undosh tovushdan oldin a.','My sister is an engineer.','Mening opam muhandis.'),
rule('Ish joyi','Work at/in + joy, work for + tashkilot.','He works at a hospital.','U kasalxonada ishlaydi.'),
rule('Vazifalar','Kasb vazifalarini Present Simple bilan tasvirlang.','A librarian helps readers find books.','Kutubxonachi o‘quvchilarga kitob topishda yordam beradi.'),
rule('Kasb haqida suhbat','What do you do? — kasbni so‘rash. What are you doing? — hozirgi harakatni so‘rash.','What do you do? I am a designer.','Kasbingiz nima? Men dizaynerman.')
],
9:[
rule('Yakunlangan voqea','Past Simple o‘tmishda boshlangan va tugagan voqeani bildiradi. Regular verb: -ed.','We visited a new gallery yesterday.','Biz kecha yangi galereyaga bordik.'),
rule('Noto‘g‘ri fe’llar','Irregular verb alohida o‘tgan shaklga ega: go → went, buy → bought, see → saw.','I bought a train ticket last night.','Men kecha kechqurun poyezd chiptasini sotib oldim.'),
rule('Inkor','Ega + did not + asosiy fe’l. Past qo‘shimchasi takrorlanmaydi.','He did not finish the report.','U hisobotni tugatmadi.'),
rule('So‘roq','Did + ega + asosiy fe’l? Qachonlik belgilar: yesterday, last week, ... ago.','Did they meet on Monday?','Ular dushanba kuni uchrashdimi?')
],
10:[
rule('Safarga tayyorlanish','I have a reservation; I need a visa; Where is the departure gate? kabi gaplar safarda foydali.','I have a reservation for three nights.','Men uch kecha uchun bron qilganman.'),
rule('Aeroport','Check in, show a boarding pass, go to the gate kabi amaliy harakatlarni mashq qiling.','Where can I check in for my flight?','Reysim uchun qayerda ro‘yxatdan o‘tsam bo‘ladi?'),
rule('Mehmonxona','Could I ...? va Would you ...? muloyim so‘rov qilishga yordam beradi.','Could I have a quiet room, please?','Iltimos, tinch xona olsam bo‘ladimi?'),
rule('Yo‘l so‘rash','How do I get to ...? How long does it take? kabi savollar bilan manzil va vaqtni aniqlang.','How long does it take to get to the airport?','Aeroportga borish qancha vaqt oladi?')
]}
TITLES=[
('Present Continuous','Hozir davom etayotgan zamon'),
('Introducing Yourself','O‘zini tanishtirish'),
('Present Simple','Oddiy hozirgi zamon'),
('Numbers','Raqamlar va sonlar'),
('Present Simple vs Present Continuous I','Odat va ayni damdagi harakat'),
('Family','Oila va qarindoshlar'),
('Present Simple vs Present Continuous II','Holat fe’llari va vaqtinchalik vaziyatlar'),
('Jobs and Professions','Kasblar'),
('Past Simple','Oddiy o‘tgan zamon'),
('Travel','Sayohat')]
DIALOGUES={
2:[('Hi, I’m Zafar. What’s your name?','Salom, men Zafarman. Ismingiz nima?'),('I’m Dildora. I’m from Andijan.','Men Dildoraman. Andijondanman.'),('What do you like doing?','Nima qilishni yoqtirasiz?'),('I enjoy drawing. Nice to meet you!','Rasm chizishni yoqtiraman. Tanishganimdan xursandman!')],
4:[('How much is the notebook?','Daftar qancha?'),('It is twenty-five thousand soums.','Yigirma besh ming so‘m.'),('Can I have two, please?','Iltimos, ikkitasini olsam bo‘ladimi?'),('That is fifty thousand soums.','Bu ellik ming so‘m.')],
6:[('Do you have a large family?','Oilangiz kattami?'),('Yes, I have two brothers.','Ha, mening ikkita akam bor.'),('Who is in this photo?','Bu suratda kim?'),('That is my aunt and her daughter.','Bu xolam va uning qizi.')],
8:[('What do you do?','Kasbingiz nima?'),('I am a programmer.','Men dasturchiman.'),('Where do you work?','Qayerda ishlaysiz?'),('I work for a software company.','Men dasturiy ta’minot kompaniyasida ishlayman.')],
10:[('Good evening. I have a reservation.','Xayrli kech. Mening bronim bor.'),('May I see your passport, please?','Iltimos, pasportingizni ko‘rsatsangiz.'),('Here you are. What time is check-out?','Marhamat. Xonani qachon bo‘shatish kerak?'),('Before twelve tomorrow. Enjoy your stay!','Ertaga soat o‘n ikkidan oldin. Yaxshi dam oling!')]
}
# New functional questions for the final (each with three plausible choices).
DAILY_FINAL={
2:rows("""
Good morning! ___ name is Farhod.|My|I|Me
I ___ from Uzbekistan.|am|have|are
She lives ___ Tashkent.|in|on|by
What ___ your name?|is|are|am
Nice to ___ you.|meet|met|meeting
I enjoy ___ in my free time.|swimming|swim|swam
How old ___ you?|are|is|do
I am ___ years old.|twenty|twentieth|twenties
My cousin ___ very friendly.|is|am|are
Where ___ you live?|do|are|is
My favourite hobby ___ painting.|is|are|am
This is ___ friend, Anvar.|my|me|I
Could you ___ yourself?|introduce|introducing|introduced
I ___ English at university.|study|studies|studying
Thank you. It was nice ___ you.|meeting|meet|met
"""),
4:rows("""
21 is written ___.|twenty-one|two-one|twenty-first
What is 35 + 5 in words?|forty|fourteen|fifty
99 is ___.|ninety-nine|nineteen-nine|nine-ninety
A price of 150 is ___ hundred and fifty.|one|ten|eleven
Two hundred ___ twenty equals 220.|and|of|by
How do you write 1,500?|one thousand five hundred|one hundred five thousand|fifteen thousand
Which is correct for 30?|thirty|thirteen|three
Which number is smaller than 18?|seventeen|nineteen|eighty
60 seconds make one ___.|minute|day|hour
I paid ___ hundred soums (300).|three|thirty|third
How many months are in half a year?|six|seven|twelve
The spelling for 40 is ___.|forty|fourty|fourteen
What is 1000 + 200?|one thousand two hundred|two thousand one hundred|twelve thousand
A phone number with 0 can be read as ___.|zero|none|nilth
What is 75?|seventy-five|fifty-seven|seventeen-five
"""),
6:rows("""
My mother's brother is my ___.|uncle|aunt|nephew
My father's daughter is my ___.|sister|aunt|grandmother
My son's daughter is my ___.|grandchild|cousin|parent
How many brothers ___ you have?|do|are|does
That is ___ aunt, not mine.|her|she|hers
My sister ___ two children.|has|have|is
These are our ___.|relatives|relative|relativer
I have ___ siblings.|two|second|twice
This is my ___ car. (The car belongs to my father.)|father's|fathers|father
My parents ___ at home.|are|is|am
My uncle's son is my ___.|cousin|nephew|grandfather
Are you an only child? — Yes, I ___.|am|do|have
___ is that woman? — She is my aunt.|Who|When|Where
Their grandmother lives ___ them.|with|from|to
A family tree shows family ___.|relationships|numbers|prices
"""),
8:rows("""
She is ___ architect.|an|a|the
My uncle is ___ baker.|a|an|are
What do you ___? — I'm a nurse.|do|doing|does
He ___ in a laboratory.|works|work|working
A journalist ___ the news.|reports|report|reported
A tailor ___ clothes.|makes|make|making
I work ___ a small company.|for|at of|on a
A dentist takes care of ___.|teeth|aircraft|books
Doctors ___ patients.|treat|treats|treating
Where ___ your sister work?|does|do|is
A programmer writes ___.|code|bread|medicine
My friend wants to become ___ electrician.|an|a|is
An interpreter translates ___ language.|spoken|frozen|broken
The pilot flies ___.|an aircraft|a cash register|a wardrobe
The cashier is ___ a customer right now.|helping|help|helps
"""),
10:rows("""
Could I see your ___, please? (at a border)|passport|broom|diary
I'd like to ___ a room.|book|books|booking
What time ___ check-in begin?|does|do|is
Which ___ does the flight leave from?|gate|kitchen|garden
We are staying ___ three nights.|for|since|from
How ___ does it take to get there?|long|many|often
I would like a ___ room for two people.|double|single|empty
Could you ___ me the way to the station?|show|showing|shows
Is breakfast ___ in the price?|included|including|include
We ___ the museum yesterday.|visited|visit|visiting
What time does the plane ___?|depart|departs|departed
Please put your luggage ___ the scale.|on|by of|into a
I need to ___ some money.|exchange|exchanges|exchanged
Where can I ___ a taxi?|get|gets|got
Have a safe ___!|trip|receipt|lesson
""")}
from next_units import extend, grammar_bank
extend(V, NOTES, TITLES, DIALOGUES, DAILY_FINAL, words, rule, rows)
from units_21_30 import extend as extend_21_30, grammar_bank as grammar_bank_21_30
extend_21_30(V, NOTES, TITLES, DIALOGUES, DAILY_FINAL, words, rule, rows)

def daily_bank(lesson):
    w=V[lesson];out=[]
    rng=random.Random(lesson)
    for i,word in enumerate(w):
        wrong=rng.sample([x['en'] for x in w if x['en']!=word['en']],2)
        out.append(item(word['context']+' ('+word['uz']+')',word['en'],*wrong,word['uz'],'Ma’nosi: '+word['uz']+'.'))
    return out+[item(*row,why='Suhbatdagi mos ifoda: '+row[1]+'.') for row in DAILY_FINAL[lesson]]

def multiple(q,rng):
    opts=[q['answers'][0],*q['distractors']]
    rng.shuffle(opts)
    return dict(prompt=q['prompt'],options=opts,correct=opts.index(q['answers'][0]),why=q['why'])

def build():
    lessons=[]; all_words=set()
    for i,(title,subtitle) in enumerate(TITLES,1):
        w=V[i]
        for x in w:
            assert x['en'].lower() not in all_words, x
            all_words.add(x['en'].lower())
        rng=random.Random(9030+i)
        b=(grammar_bank_21_30(i,item,rows) if i>=21 and i%2 else grammar_bank(i,item,rows) if i>=11 and i%2 else contrast2() if i==7 else tense_bank(i) if i%2 else daily_bank(i))
        assert len(b)==45, (i,len(b))
        assert len({q['prompt'] for q in b})==45, i
        # The final contains 15 fresh form/context questions and 15 vocabulary questions.
        final=[multiple(q,rng) for q in b[30:]]
        chosen=rng.sample(w,15)
        for k,word in enumerate(chosen):
            side='uz' if k%2==0 else 'en'
            other='en' if side=='uz' else 'uz'
            wrong=rng.sample([x[side] for x in w if x[side]!=word[side]],2)
            q=item(f'“{word[other]}” uchun mos {'tarjimani' if side=="uz" else 'inglizcha so‘zni'} tanlang.',word[side],*wrong,why=word['en']+' — '+word['uz']+'.')
            final.append(multiple(q,rng))
        rng.shuffle(final)
        lessons.append(dict(id=i,title=title,subtitle=subtitle,type='grammar' if i%2 else 'daily',unit=(i+1)//2 if i%2 else None,rules=NOTES[i],dialogue=DIALOGUES.get(i,[]),words=[dict(en=x['en'],uz=x['uz']) for x in w],writing=[dict(prompt=q['prompt'],hint=q['hint'],answers=q['answers'],why=q['why']) for q in b[:15]],choice=[multiple(q,rng) for q in b[15:30]],final=final))
    assert len(all_words)==30*len(TITLES)
    return lessons

def main():
    lessons=build()
    (ROOT/'data.js').write_text('window.EBMurphyData = '+json.dumps(lessons,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')
    if '--audio' in sys.argv:
        with TemporaryDirectory() as tmp:
            for lesson in lessons:
                if '--from' in sys.argv and lesson['id']<int(sys.argv[sys.argv.index('--from')+1]):
                    continue
                pack=[]
                for word in lesson['words']:
                    p=Path(tmp)/'line.mp3'
                    t=Path(tmp)/'line.txt'
                    t.write_text(word['en'],encoding='utf8')
                    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-f','lavfi','-i',f'flite=textfile={t}:voice=slt','-ar','16000','-b:a','24k','-y',str(p)],check=True)
                    pack.append('data:audio/mpeg;base64,'+base64.b64encode(p.read_bytes()).decode())
                name=f"audio-{lesson['id']:02}.js"
                (ROOT/name).write_text('window.EBMurphyAudio=window.EBMurphyAudio||{};window.EBMurphyAudio['+str(lesson['id'])+']='+json.dumps(pack,separators=(',',':'))+';\n')
                print('Generated',name,flush=True)
    print(f'{len(lessons)} lessons; {sum(len(l["words"]) for l in lessons)} words; {sum(len(l["writing"])+len(l["choice"])+len(l["final"]) for l in lessons)} items.')
if __name__=='__main__':main()
