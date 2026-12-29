// SPDX-License-Identifier: AGPL-3.0-only
//
// The Tamil list, translated from the English one (D-27). Words are in Tamil script, in the plain
// dictionary form, and a loan is used where it is the everyday word (டாக்ஸி, ரோபோ). Local words
// add Tamil foods, clothes and instruments, and Pongal beside Christmas. A word too wide for a
// phone's card gave way to a shorter one (D-27). The entries are explained in `translated.ts`.

import { translated } from './translated.ts';

export const LIST_TA = translated(`
  mountain=மலை hill=குன்று cave=குகை lake=ஏரி pond=குளம் puddle=குட்டை swamp=சதுப்புநிலம் mud=சேறு
  waterfall=அருவி ocean=கடல் flood=வெள்ளம் continent=கண்டம் map=வரைபடம் compass=திசைகாட்டி stone=கல்
  clay=களிமண் coal=நிலக்கரி sky=வானம் cloud=மேகம் fog=மூடுபனி storm=புயல் thunder=இடி
  lightning=மின்னல் tornado=சூறாவளி rainbow=வானவில் sunset=அந்தி moon=நிலா planet=கிரகம்
  star=நட்சத்திரம் sun@earth=சூரியன் iceberg=பனிப்பாறை valley=பள்ளத்தாக்கு desert@earth=பாலைவனம்
  island@earth=தீவு sand@earth=மணல் river@earth=ஆறு wind@earth=காற்று rain@earth=மழை
  beach@earth+places=கடற்கரை

  tree=மரம் branch=கிளை leaf=இலை root=வேர் seed=விதை moss=பாசி flower=மலர் rose=ரோஜா
  cactus=கள்ளி bamboo=மூங்கில் mushroom=காளான் forest=காடு garden=தோட்டம்
  cotton=பருத்தி wheat=கோதுமை almond=பாதாம் bean=அவரை cabbage=கோஸ் carrot=கேரட் coconut=தேங்காய்
  cucumber=வெள்ளரி garlic=பூண்டு grape=திராட்சை lemon=எலுமிச்சை mango=மாம்பழம் onion=வெங்காயம்
  peanut=நிலக்கடலை tuber@plants+food=கிழங்கு pumpkin=பூசணிக்காய் watermelon=தர்பூசணி
  coconut-palm@plants=தென்னை palmyra@plants=பனை neem@plants=வேம்பு tulsi@plants=துளசி
  jasmine@plants=மல்லிகை lotus@plants=தாமரை paddy@plants+food=நெல் drumstick@plants+food=முருங்கை

  horse=குதிரை donkey=கழுதை goat=வெள்ளாடு sheep=செம்மறி pig=பன்றி rooster=சேவல் chicken=கோழி
  rabbit=முயல் mouse=எலி cat@animals=பூனை dog@animals=நாய் cow@animals=பசு fox=நரி deer=மான்
  squirrel=அணில் lion=சிங்கம் tiger=புலி leopard=சிறுத்தை elephant=யானை trunk@animals=தும்பிக்கை
  mongoose@animals=கீரி camel=ஒட்டகம் kangaroo=கங்காரு gorilla=கொரில்லா monkey=குரங்கு
  crocodile=முதலை lizard=பல்லி snake=பாம்பு frog=தவளை snail=நத்தை worm=புழு spider=சிலந்தி
  scorpion=தேள் bee=தேனீ wasp=குளவி mosquito=கொசு butterfly=பட்டாம்பூச்சி bird=பறவை eagle=கழுகு
  owl=ஆந்தை parrot=கிளி peacock=மயில் penguin=பென்குயின் swan=அன்னம் nest=கூடு feather=இறகு
  wing=இறக்கை tail=வால் cage=கூண்டு horn=கொம்பு whale=திமிங்கலம் dolphin=டால்பின் shark=சுறா
  crab=நண்டு oyster=சிப்பி shrimp=இறால் fish@animals+food=மீன் dinosaur=டைனோசர் egg=முட்டை
  turtle=ஆமை bear@animals=கரடி duck@animals=வாத்து crane@animals=கொக்கு buffalo@animals=எருமை
  crow@animals=காகம் koel@animals=குயில் ant@animals=எறும்பு pigeon@animals=புறா
  cobra@animals+tales=நாகம்

  bread=ரொட்டி milk=பால் honey=தேன் jam=ஜாம் sugar=சர்க்கரை salt=உப்பு pepper@food+plants=மிளகு
  mustard=கடுகு yogurt=தயிர் soup=சூப் pizza=பீட்சா hamburger=பர்கர் chocolate=சாக்லேட் tea=தேநீர்
  coffee@food=காபி juice=பழச்சாறு restaurant=உணவகம் bakery=பேக்கரி apple=ஆப்பிள் banana=வாழை
  rice=அரிசி idli@food=இட்லி dosa@food=தோசை vada@food=வடை sambar@food=சாம்பார் rasam@food=ரசம்
  payasam@food=பாயசம் laddu@food=லட்டு murukku@food=முறுக்கு biryani@food=பிரியாணி
  parotta@food=பரோட்டா ghee@food=நெய் tamarind@food+plants=புளி jackfruit@food+plants=பலா
  tomato@food+plants=தக்காளி chili@food+plants=மிளகாய் brinjal@food+plants=கத்தரிக்காய்

  window=ஜன்னல் roof=கூரை stairs=படிக்கட்டு fence=வேலி kitchen=சமையலறை oven=அடுப்பு knife=கத்தி
  spoon=கரண்டி jar=ஜாடி bottle=பாட்டில் tray=தட்டு barrel=பீப்பாய் basket=கூடை bucket=வாளி
  broom=துடைப்பம் soap=சோப்பு toilet=கழிப்பறை tile=ஓடு mirror@home+tales+body=கண்ணாடி
  wardrobe=அலமாரி drawer=இழுப்பறை chair=நாற்காலி bench=பெஞ்ச் carpet=கம்பளம் curtain=திரைச்சீலை
  lamp=விளக்கு torch=தீப்பந்தம் clock=கடிகாரம் telephone=தொலைபேசி pillow=தலையணை blanket=போர்வை
  mattress=மெத்தை cradle=தொட்டில் needle=ஊசி saw@home=ரம்பம் hammer=சுத்தியல் shovel=மண்வெட்டி
  ladder=ஏணி pipe=குழாய் umbrella=குடை door@home=கதவு table@home=மேசை bed@home=கட்டில் key@home=சாவி
  trophy@sport+home=கோப்பை chest@home+tales=பெட்டி grinding-stone@home=அம்மி water-pot@home=குடம்
  verandah@home=திண்ணை comb@home+body=சீப்பு well@home+places=கிணறு

  nose=மூக்கு mouth=வாய் tongue=நாக்கு chin=தாடை forehead=நெற்றி eyebrow=புருவம் throat=தொண்டை
  shoulder=தோள் elbow=முழங்கை finger=விரல் leg=கால் stomach=வயிறு lung=நுரையீரல் muscle=தசை
  bone=எலும்பு brain@body+science=மூளை beard=தாடி mustache=மீசை heart@body=இதயம் hat=தொப்பி
  helmet=ஹெல்மெட் shirt=சட்டை dress=உடை costume=வேடம் uniform=சீருடை belt=பெல்ட் button=பொத்தான்
  pocket=பாக்கெட் sock=காலுறை glove=கையுறை backpack=புத்தகப்பை wallet=பணப்பை
  bag@body=கைப்பை bracelet=வளையல் ring@body=மோதிரம் pearl=முத்து diamond=வைரம் emerald=மரகதம்
  crown=கிரீடம் mask=முகமூடி leather=தோல் chain@body=சங்கிலி saree@body=சேலை dhoti@body=வேட்டி
  lungi@body=லுங்கி anklet@body=கொலுசு bindi@body=பொட்டு earring@body=கம்மல் hair@body=கூந்தல்
  nail@body=நகம் neck@body=கழுத்து lip@body=உதடு ear@body=காது sandal@body=செருப்பு

  farmer=விவசாயி merchant@jobs=வியாபாரி waiter=சர்வர் plumber=பிளம்பர் nurse=செவிலியர்
  doctor@jobs=மருத்துவர் weaver@jobs=நெசவாளர் teacher@jobs=ஆசிரியர் police-officer@jobs=காவலர்
  lawyer=வழக்கறிஞர் space@science+earth=விண்வெளி soldier=படைவீரர் thief=திருடன் spy=உளவாளி priest=பூசாரி
  scientist=விஞ்ஞானி mechanic@jobs=மெக்கானிக் sculptor@jobs+arts=சிற்பி poet=கவிஞர் singer=பாடகர்
  clown=கோமாளி pilot=விமானி driver=ஓட்டுநர் sailor=மாலுமி commander@jobs+tales=தளபதி fisherman@jobs=மீனவர்
  potter@jobs=குயவர் carpenter@jobs=தச்சர் blacksmith@jobs=கொல்லர் tailor@jobs=தையல்காரர்
  actor@jobs+arts=நடிகர் writer@jobs+arts=எழுத்தாளர் engineer@jobs=பொறியாளர் judge@jobs=நீதிபதி

  airport=ஏர்போர்ட் harbor=துறைமுகம் bridge=பாலம் tunnel=சுரங்கம் gate=வாயில் castle=கோட்டை
  palace=அரண்மனை tomb=சமாதி pyramid=பிரமிடு temple=கோயில் mosque=மசூதி monastery=மடம்
  museum=மியூசியம் theatre@arts+places=அரங்கம் cinema@arts+places=திரையரங்கு
  circus@arts+places=சர்க்கஸ் factory=ஆலை prison=சிறை windmill=காற்றாலை fountain=நீரூற்று
  stadium=மைதானம் camp=முகாம் tent=கூடாரம் elevator=மின்தூக்கி tower=கோபுரம் arch=வளைவு
  school@places=பள்ளி market@places=சந்தை hospital@places=ஆஸ்பத்திரி library@places=நூலகம்
  field@places+earth=வயல் village@places=கிராமம் city@places=நகரம் park@places=பூங்கா

  car@transport=கார் taxi=டாக்ஸி bus=பேருந்து truck=லாரி ambulance=ஆம்புலன்ஸ் tractor=டிராக்டர்
  motorcycle=பைக் bicycle=சைக்கிள் tire@transport=டயர் wheel=சக்கரம் train@transport=ரயில்
  engine=இயந்திரம் wagon=மாட்டுவண்டி airplane=விமானம் scooter@transport=ஸ்கூட்டர் rocket=ராக்கெட்
  parachute=பாராசூட் boat=படகு ship@transport=கப்பல் anchor=நங்கூரம் chariot=தேர்
  submarine=நீர்மூழ்கி auto@transport=ஆட்டோ coracle@transport=பரிசல்

  lens@science=லென்ஸ் telescope=டெலஸ்கோப் magnet=காந்தம் battery=பேட்டரி antenna=ஆண்டெனா
  satellite=சாட்டிலைட் robot=ரோபோ keyboard=கீபோர்டு microphone=ஒலிவாங்கி metal=உலோகம்
  iron@science=இரும்பு copper=செம்பு silver=வெள்ளி gold@science=தங்கம் bronze=வெண்கலம்
  plastic=பிளாஸ்டிக் circle=வட்டம் square=சதுரம் triangle=முக்கோணம் spiral=சுருள்
  electricity@science=மின்சாரம் computer@science=கணினி atom@science=அணு

  painting=ஓவியம் paintbrush@arts=தூரிகை pencil=பென்சில் chalk=சாக்பீஸ் statue=சிலை marble=பளிங்கு
  orchestra=இசைக்குழு piano=பியானோ violin=வயலின் guitar=கிட்டார் harp=யாழ் flute=குழல்
  drum=மேளம் song@arts=பாடல் book@arts=புத்தகம் dance@arts=நடனம் veena@arts=வீணை
  nadaswaram@arts=நாதஸ்வரம் story@arts+tales=கதை drama@arts=நாடகம் film@arts=திரைப்படம்
  bharatanatyam@arts=பரதம் novel@arts+plants=நாவல்

  chess=சதுரங்கம் dice=பகடை balloon=பலூன் flag=கொடி target=இலக்கு medal@sport=பதக்கம்
  whistle@sport=விசில் net@sport=வலை swing@sport=ஊஞ்சல் arrow=அம்பு kite=பட்டம்
  spinning-top@sport=பம்பரம் kabaddi@sport=கபடி silambam@sport=சிலம்பம் cricket@sport=கிரிக்கெட்
  ball@sport=பந்து bat@sport=மட்டை carrom@sport=கேரம் puzzle@sport+tales=புதிர்

  king@tales=அரசன் queen@tales=அரசி prince=இளவரசன் princess@tales=இளவரசி sword=வாள்
  shield=கேடயம் throne=அரியணை treasure=புதையல் cannon=பீரங்கி dragon=டிராகன் mermaid=கடற்கன்னி
  fairy=தேவதை witch=சூனியக்காரி wizard=மந்திரவாதி curse@tales=சாபம் giant=ராட்சசன் ghost=பேய்
  vampire=காட்டேரி mummy=மம்மி genie@tales=பூதம் sage@tales=முனிவர்
  spell@tales=மந்திரம்

  ash=சாம்பல் bride=மணமகள் bubble=குமிழி diary=நாட்குறிப்பு dust=தூசி hole=ஓட்டை knot=முடிச்சு
  magazine=இதழ் newspaper=செய்தித்தாள் parcel=பார்சல் powder=பொடி smoke=புகை stamp=அஞ்சல்தலை
  suitcase=சூட்கேஸ் tour@=சுற்றுலா letter@=கடிதம் money@=பணம்

  angel=தேவதூதர் bell=மணி candle=மெழுகுதிரி gift@christmas26+sport=பரிசு toy=பொம்மை garland=மாலை
  ornament=அலங்காரம் ribbon=ரிப்பன் frost=உறைபனி cinnamon=பட்டை cookie=பிஸ்கட்
  cake@food+christmas26=கேக் candy@food+christmas26=மிட்டாய் ginger@plants+food+christmas26=இஞ்சி
  sweater@body+christmas26=ஸ்வெட்டர் cold@earth+christmas26=குளிர் snowman@christmas26=பனிமனிதன்
  fireworks@christmas26=பட்டாசு calendar@home+christmas26=நாட்காட்டி
  church@places+christmas26=தேவாலயம் crib@christmas26+places=குடில் barn@places+christmas26=தொழுவம்
  pastor@jobs+christmas26=பாதிரியார் shepherd@jobs+christmas26=மேய்ப்பர்
  pongal@food+christmas26=பொங்கல் sugarcane@plants+food+christmas26=கரும்பு
  turmeric@plants+food+christmas26=மஞ்சள் jaggery@food+christmas26=வெல்லம் pot@home+christmas26=பானை
  kolam@arts+christmas26=கோலம் festoon@home+christmas26=தோரணம்
  jallikattu@sport+christmas26=ஜல்லிக்கட்டு bull@animals+christmas26=காளை
`);
