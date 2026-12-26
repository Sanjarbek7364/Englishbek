const parts=(title,body,rows,bank)=>({title,body,qs:rows.map(([q,a,...options])=>({q,a:bank?bank[a]:typeof a==='number'?options[a]:a,o:bank||options}))})
const L=[
parts('Choose the best reply','Listen to eight short conversations.',[
['1',1,'Mine are new.','Of course. It says ten past six.','I read it last week.'],
['2',2,'The room is on the left.','I bought a new one.','Yes, please. We could use some air.'],
['3',0,'Only a few minutes.','Just outside the entrance.','It opens at ten.'],
['4',1,'It takes half an hour.','All right, but the next one is on me.','I paid last Monday.'],
['5',2,'In the waiting room.','It was on time.','Could we make it a little later?'],
['6',1,'At the cinema.','A little predictable, actually.','It starts at nine.'],
['7',0,'Try the shelf by the door.','Yes, blue suits you.','Two copies, please.'],
['8',2,'My coach is very kind.','Six seats in total.','Good idea. I’ll book one.']]),
parts('Riverside Garden','Write ONE word or a number in each gap.',[
['Revised day of event','Sunday'],['Meeting point • the stone …','bridge'],['Trees to plant','16|sixteen'],['Bring your own pair of …','gloves'],['Free food • a bowl of …','soup'],['Wet weather venue','library']]),
parts('A running group','Match each speaker to one statement. Two are extra.',[1,3,5,0].map((a,i)=>['Speaker '+(i+1),a]),['I discovered a talent for leading others.','I found an unfamiliar route near home.','I wanted to win a local race.','I became more consistent.','I made friends at a swimming pool.','A change in technique relieved my pain.']),
parts('Discovery centre','Identify rooms A–H. North is at the top.',[['Lockers',7],['Photography studio',3],['Café',1],['Cinema',2],['Print desk',4]],Array.from('ABCDEFGH')),
parts('Three conversations','Choose the best answer for each question.',[
['Why was the concert hall rejected?',2,'The lighting was poor.','Staff cost extra.','Visitors would struggle to get home.'],
['What will the students do before committing?',1,'Print smaller pictures','Check the space available','Reserve the gym'],
['What worried the editor?',0,'The relevance to readers','The length of the article','The accuracy of the figures'],
['How did the writer revise the article?',2,'She removed all the data.','She interviewed the editor.','She began with a personal story.'],
['What made the man reluctant to talk?',1,'He lacked ideas.','He was frequently interrupted.','He had little in common with his partner.'],
['What solution do they agree on?',0,'Delay feedback until the end','Change partners','Avoid difficult topics']]),
parts('Heat in the city','Complete each note with ONE word.',[
['The largest temperature contrast often occurs hours after …','sunset'],['A building material that stores energy','concrete'],['Instruments were mounted on …','bicycles|bikes'],['Each sensor was protected by a white …','shield'],['Cooling by trees depends partly on access to …','water'],['Priority locations for improvements • bus …','stops']])]
const tf=['True','False','Not given']
const R=[
parts('A shared kitchen',`Complete each gap with ONE word from elsewhere in the text.

Every Friday, families living near East Street bring vegetables to a shared kitchen. Nobody has to pay, but everyone is expected to help. The (1) ___ was once a garage where a local mechanic repaired cars. Today, its shelves are full of pots and plates. Some of the (2) ___ come from gardens behind the houses, while the rest are donated by a shop.

The first person to arrive lights the oven. Two volunteers check the list of names and count how many (3) ___ are needed for dinner. Children write the menu on a board outside. The (4) ___ changes each week because nobody knows what food will arrive. After the meal, one group washes up while another cleans the (5) ___ so that it is ready for a new message. Before leaving, people put their (6) ___ on the list for the following Friday.`,['kitchen','vegetables','plates','menu','board','names'].map((a,i)=>['Gap '+(i+1),a])),
parts('Choose a course','Match each person to a course. There are two extra choices.',[
['Amira works shifts. She wants to improve photographs on a device she already carries, without attending at fixed times.',4],
['Jon wants to build something for his flat from discarded materials. He has no equipment and is free on Saturdays.',7],
['Nila needs practice speaking to a live audience before her final university presentation.',2],
['Ali is training for his first long ride and wants to be able to deal with mechanical problems on the road.',0],
['Sara would like to hear about the past while getting exercise outdoors. Her only free morning is Sunday.',8],
['Dan wants to prepare cheap meals for one and take home what he makes after work.',5],
['Leila has a good ear for music but cannot read it. She wants to sing with other beginners.',9],
['Omar needs a quiet evening activity where he can use a pencil to study real objects, without a screen.',3]],
['Cycle workshop • Fix a puncture and adjust brakes with a pocket tool kit.','City archives • Explore historic maps indoors on Sunday afternoon.','Take the stage • Present a short talk to classmates and receive feedback.','Still life • Sketch ceramics and fruit by hand on Tuesday evenings.','Pocket studio • Recorded smartphone editing lessons available anytime.','Supper club • Cook low-cost individual portions at 7 pm. Containers provided.','Portrait studio • Bring a digital camera to our weekly live class.','Second life • Make a shelf from old crates on Saturday. Tools supplied.','Walk the walls • Sunday at 9 am, a guide reveals the old town’s secrets.','First choir • Learn songs by listening. No experience needed.']),
parts('A second life for old tools','Choose the most suitable heading for each paragraph. Two headings are extra.',[
[`I. When the council asked tenants what they needed most, the team expected requests for more parking. Instead, a surprising number of replies mentioned a drill. People wanted to put up curtains or hang a mirror, but could see little point in buying a tool for a task that would take ten minutes. Many occupied small flats with nowhere to keep equipment afterwards. A librarian noticed the pattern and asked a simple question at the next meeting. If the town could lend books, why should it not lend tools?`,3],
[`II. An appeal for donations brought in several hundred items in a single weekend. The organisers briefly congratulated themselves on having filled the shelves at no cost. Then an electrician began inspecting the collection. Some machines had damaged cables, others lacked protective covers and a few could no longer be identified because the labels had worn away. Even hand tools required attention. Volunteers spent most of the following month cleaning, testing and recording the equipment. Only a fraction of it was ready for the opening day.`,6],
[`III. At first, members could borrow an item for seven days without charge. A small group of enthusiastic gardeners soon worked out that they could renew their loans online every Friday. Anyone hoping to borrow a mower on Saturday morning found the shelves empty. Rather than introduce a fee, the committee limited renewals whenever another member was waiting. It also set aside one of each popular item for visitors who arrived without a reservation. Complaints dropped sharply within weeks.`,0],
[`IV. The catalogue originally listed tools under their technical names. Someone trying to fit a lock had to know which particular bit would produce a hole of the right shape. The staff realised that many visitors were leaving empty-handed because they were embarrassed to ask. They photographed common household jobs and placed a list of suitable equipment beneath each picture. Searches for obscure tools increased almost immediately, even though the collection itself had barely changed.`,4],
[`V. On Wednesday evenings a retired carpenter began demonstrating simple repairs. He imagined that people would come once, learn a skill and disappear. In fact, several returned every week, sometimes bringing nothing to mend. One visitor who had recently moved to the area explained that working alongside somebody made starting a conversation much easier. The library now keeps a large table free for these evenings, even during the busy weeks before the summer holidays.`,1],
[`VI. The council has asked for evidence that the scheme reduces waste. Counting loans is straightforward, but a loan does not automatically mean that a purchase has been avoided. A borrower might otherwise have asked a neighbour or simply postponed the job. Staff are now contacting a sample of members three months after each visit to find out what they actually did. The results will be less impressive than the original estimates, the manager admits, but considerably more useful when deciding whether to expand.`,7]],
['Making access fairer','An unexpected social benefit','A rise in membership fees','Demand revealed by a survey','Searching by task instead of name','Why the project moved premises','Hidden work behind free supplies','Testing environmental claims']),
parts('The quiet carriage',`Read the article. For questions 25–29 decide whether each statement agrees with the text.

For years, passengers on the North Coast railway had been able to reserve a seat in a quiet carriage. A small sign asked them to avoid making calls and to keep music at a level nobody else could hear. Yet complaints about noise continued to arrive. A review revealed something odd. Complaints were concentrated on a handful of services, but the sound levels recorded on those trains were not unusually high. The company invited a research team to investigate what passengers understood by quiet.

The researchers initially planned to compare recordings of different journeys. A trial soon exposed a weakness in that approach. A steady mechanical hum and a conversation several rows away could produce similar readings on a meter. The hum, however, was rarely mentioned by passengers. A conversation, especially one in which only half the exchange was audible, often drew their attention away from a book. The team decided to collect written descriptions alongside the measurements.

For six weeks, volunteers travelled on weekday services between the same two cities. At three points during each journey they recorded what they could hear and whether it interrupted an activity. They were asked to include pleasant sounds as well as irritating ones. The volunteers knew the study concerned the experience of travel, but the researchers deliberately avoided mentioning the quiet carriage in advance. They wanted to reduce the risk of directing attention towards a particular source of disturbance.

A pattern emerged. Travellers who had deliberately booked the quiet carriage were more likely to report annoyance than those who had ended up there by chance, even when seated close together. Interviews suggested that the first group regarded silence as part of a service they had selected. A ringing phone therefore represented a broken promise as well as an interruption. A passenger in the second group might have been relieved simply to find a seat.

The company responded by testing two signs. One displayed a list of prohibited activities. The other explained that people nearby might be working or resting and suggested moving to the space between carriages to make calls. Neither sign significantly changed the average sound level. The second, however, was associated with fewer disagreements between passengers. Interviewees said it gave them a polite way of asking someone to move without having to argue about the definition of noise.

There were practical limits to the investigation. Services during the summer holiday period carry more families and fewer regular commuters. Since the study ended in early spring, the researchers could say little about how these passengers would respond. Nor could they separate the effect of the signs from the possibility that regular travellers had become accustomed to seeing volunteers with notebooks.

The railway has retained the second sign on the trial route. Before introducing it elsewhere, managers intend to repeat the experiment on a line used mainly by tourists. The lead researcher welcomes the decision but warns against treating a reduction in complaints as proof that everyone is satisfied. Some people may simply move to another carriage without telling anyone. In the next study, observers will record those movements too.`,[
['What prompted the investigation?',2,'An increase in ticket prices','A change in the timetable','A mismatch between measurements and complaints','A request for new seats'],
['Why did the researchers add written descriptions?',1,'The meters broke frequently.','Sounds of similar intensity affected people differently.','Recordings were too expensive.','Passengers refused interviews.'],
['Why was the precise focus initially withheld?',3,'To protect the company','To speed up recruitment','To prevent passengers changing seats','To avoid influencing what volunteers noticed'],
['What did the second sign help passengers do?',0,'Make a request tactfully','Find an empty seat','Book a different service','Measure noise levels'],
...['Volunteers collected data on weekends.','People who had specifically chosen the quiet carriage reported more irritation.','The second sign cost less to produce.','Both signs lowered average noise levels significantly.','The next study will monitor passengers changing carriages.'].map((q,i)=>[q,[1,0,2,1,0][i],...tf])]),
parts('Reading the night sky',`Complete questions 30–33 with ONE word from the passage. Then choose the correct answer.

When a coastal museum discovered a box of handwritten notebooks in a cupboard, the staff initially assumed that they contained weather reports. Each page began with a date, a time and a short description of the clouds. Below this, however, were rows of numbers beside unfamiliar names. A local astronomer recognised the names as groups of stars. The notebooks belonged to a harbour official who had spent nearly thirty years recording the faintest stars he could see from his roof.

For scientists studying artificial light, such observations are rare. Satellite images offer a convenient way of comparing cities today, but they cover a relatively short period. They also measure light travelling upwards, whereas a person on the ground experiences light that has been scattered back through the atmosphere. The two are related without being identical. A record of what an observer could actually see might therefore add something that a satellite could never supply.

The difficulty lay in turning a personal habit into reliable evidence. Human vision changes with age. An observer who recorded fewer stars towards the end of a long career might simply have developed poorer eyesight. Fortunately, the official had occasionally been joined by a younger colleague. On those nights each man made a separate entry before they compared their results. The difference between their counts remained broadly stable throughout the final decade, making a rapid decline in vision a less convincing explanation for the trend.

Weather presented a more immediate problem. Even thin clouds can reflect light from streets and buildings, making the sky appear brighter than it would on a clear night. The researchers excluded entries that mentioned cloud and checked the remaining dates against records from a nearby lighthouse. They also removed observations made when the moon was above the horizon. By the time these checks were complete, fewer than half the original entries remained.

The most striking change occurred over a period of just two years. The team expected to find that the town had installed electric street lamps at about that time. Council records showed that the lamps had arrived much earlier. A clue came from an advertisement in a local newspaper announcing that the harbour would remain open throughout the night. New floodlights had been placed along the waterfront so that cargo could be unloaded at any hour. From the official’s roof, the glow would have appeared directly beneath the stars he usually counted.

The timing is suggestive, but it does not establish that the harbour was solely responsible. The town was growing and reliable information about lighting inside private buildings is scarce. To investigate further, the museum has invited residents of neighbouring towns to search their own collections. Diaries kept by sailors and amateur naturalists may contain observations that seemed too ordinary to publish at the time.

What makes the notebooks valuable is less the precision of any individual entry than the regularity with which a modest task was repeated. Modern instruments can make measurements far beyond the reach of the human eye. Yet no instrument installed today can travel back to record the view from that roof. For that, researchers still depend on the patience of someone who had no idea what question they would eventually ask.`,[
['The observer worked at the …','harbour|harbor'],['Independent entries by a younger … helped test one explanation.','colleague'],['Weather data were checked against records from a …','lighthouse'],['The waterfront was illuminated by new …','floodlights'],
['Why are satellite images insufficient on their own?',1,'They cannot cover coastal towns.','They measure light from a different perspective.','They only record cloudy nights.','They exaggerate population growth.'],
['What does the author particularly value?',3,'The official’s advanced training','The exact cost of new lamps','The publication of the diaries','Consistent observations over many years']])]
const W=[
['1.1','Informal email','Write to a friend who also uses the centre. Explain how you feel about the closure and suggest what you could do together.',50,50],
['1.2','Formal email','Write to the manager. Explain how the closure will affect you, suggest an alternative venue and recommend an improvement to the centre.',120,150],
['2','Online discussion','You are taking part in an online discussion for English learners. “Should schools give students one day a week to learn outside the classroom?” Give your opinion, reasons and examples.',180,200]]
const mail='Dear member,\nOur learning centre will close for four weeks from 1 May while we update the building. We would like to keep some activities running nearby. How will the closure affect your routine? Where could we meet instead? Please also tell us which facilities you would most like to see improved.\nCentre Manager'
const S=[
['1.1',30,'What do you like most about the place where you live?'],
['1.1',30,'How do you usually spend your evenings?'],
['1.1',30,'Tell me about a teacher you remember well.'],
['1.2',45,'Describe and compare the two pictures.'],
['1.2',30,'What are the advantages of studying with other people?'],
['1.2',30,'When would you prefer to study alone? Why?'],
['2',120,'Describe a time when you learnt something difficult.\nHow did you overcome the difficulties?\nWhat can teachers do to help students become independent learners?'],
['3',120,'All university courses should include group projects.\nDiscuss both sides. Choose two points from each list.']]
