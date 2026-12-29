// SPDX-License-Identifier: AGPL-3.0-only
//
// The Hindi list, translated from the English one (D-27). Devanagari, in the singular direct
// form, the word people say: the everyday Hindustani word, or the English loan where that is
// what people use. The nukta is written on ज़ and फ़ (and always on ड़ and ढ़), not on क़ ख़ ग़.
// The entries are explained in `translated.ts`.

import { translated } from './translated.ts';

export const LIST_HI = translated(`
  mountain=पहाड़ hill=टीला peak@earth+body=चोटी cave=गुफा cliff=चट्टान crater=गड्ढा
  volcano=ज्वालामुखी lava=लावा earthquake@earth=भूकंप glacier=ग्लेशियर lake=झील pond=तालाब
  swamp=दलदल mud=कीचड़ waterfall=झरना ocean=समुद्र flood=बाढ़ continent=महाद्वीप map=नक्शा
  globe=ग्लोब compass=कंपास stone=पत्थर clay=मिट्टी coal=कोयला valley=घाटी sky=आसमान cloud=बादल
  fog@earth+christmas26=कोहरा snow=बर्फ़ storm=तूफ़ान thunder=गरज lightning@earth+science=बिजली
  tornado=बवंडर rainbow=इंद्रधनुष sunset=सूर्यास्त moon=चंद्रमा planet=ग्रह comet=धूमकेतु
  galaxy=आकाशगंगा star=तारा sun@earth=सूरज desert@earth=रेगिस्तान sand@earth=रेत island@earth=टापू
  river@earth=नदी rain@earth=बारिश monsoon@earth=मानसून

  tree=पेड़ tree-trunk@plants=तना branch=टहनी leaf=पत्ता root=जड़ seed=बीज grass=घास moss=काई
  flower=फूल rose=गुलाब cactus=कैक्टस mushroom=मशरूम forest=जंगल wood=लकड़ी garden=बगीचा cotton=कपास
  wheat=गेहूँ basil@plants=तुलसी neem@plants=नीम lotus@plants=कमल

  apple=सेब banana=केला grape=अंगूर lemon=नींबू mango=आम peach=आड़ू strawberry=स्ट्रॉबेरी
  watermelon=तरबूज़ coconut=नारियल almond=बादाम walnut=अखरोट ginger=अदरक garlic=लहसुन onion=प्याज़
  potato=आलू carrot=गाजर cucumber=खीरा cabbage=बंदगोभी pumpkin=कद्दू bean=सेम pepper=मिर्च
  mustard@plants+food=सरसों guava@plants+food=अमरूद

  bread=रोटी cake@food+christmas26=केक candy=टॉफ़ी chocolate=चॉकलेट ice-cream@food=आइसक्रीम
  cookie=बिस्कुट hamburger=बर्गर honey=शहद jam=जैम juice=जूस ketchup=सॉस milk=दूध yogurt=दही tea=चाय
  coffee@food=कॉफ़ी sugar=शक्कर salt=नमक vinegar=सिरका rice=चावल soup=सूप salad=सलाद noodle=नूडल्स
  pizza=पिज़्ज़ा popcorn=पॉपकॉर्न sandwich=सैंडविच toast=टोस्ट picnic=पिकनिक restaurant=रेस्टोरेंट
  bakery=बेकरी samosa@food=समोसा jalebi@food=जलेबी laddoo@food=लड्डू paratha@food=पराठा
  biryani@food=बिरयानी dosa@food=डोसा paneer@food=पनीर dhaba@food+places=ढाबा

  horse=घोड़ा donkey=गधा bull=बैल cow@animals=गाय buffalo@animals=भैंस goat=बकरी lamb@animals=मेमना
  chicken=मुर्गी egg=अंडा duck@animals=बत्तख rabbit=खरगोश mouse=चूहा puppy=पिल्ला dog@animals=कुत्ता
  cat@animals=बिल्ली fox=लोमड़ी wolf=भेड़िया deer=हिरन squirrel=गिलहरी bear@animals=भालू lion=शेर
  tiger=बाघ leopard=तेंदुआ elephant=हाथी trunk@animals=सूँड giraffe=जिराफ़ zebra=ज़ेबरा camel=ऊँट
  kangaroo=कंगारू panda=पांडा monkey=बंदर gorilla=गोरिल्ला crocodile=मगरमच्छ lizard=छिपकली
  turtle=कछुआ snake=साँप cobra@animals+tales=नाग frog=मेंढक snail=घोंघा worm=केंचुआ spider=मकड़ी
  scorpion=बिच्छू bee=मधुमक्खी wasp=ततैया mosquito=मच्छर butterfly=तितली bird=पक्षी eagle=चील
  crow@animals=कौआ owl=उल्लू parrot=तोता peacock=मोर penguin=पेंगुइन swan=हंस crane@animals=सारस
  nest=घोंसला wing=पंख paw=पंजा tail=पूँछ horn@animals=सींग cage=पिंजरा zoo=चिड़ियाघर
  fish@animals+food=मछली whale=व्हेल dolphin=डॉल्फ़िन shark=शार्क crab=केकड़ा oyster@animals=सीप
  shrimp=झींगा dinosaur=डायनासोर

  window=खिड़की door@home=दरवाज़ा roof=छत stairs=सीढ़ी balcony=बालकनी fence=बाड़ kitchen=रसोई
  oven@home+food=तंदूर griddle@home+food=तवा fridge=फ़्रिज kettle=केतली knife=चाकू spoon=चम्मच
  fork@home+plants=काँटा plate@home+food=थाली cup@home=प्याला bottle=बोतल barrel=पीपा basket=टोकरी
  bucket=बाल्टी broom=झाड़ू soap=साबुन mirror=आईना wardrobe=अलमारी drawer=दराज़ chair=कुर्सी
  bench=बेंच table@home=मेज़ bed@home=पलंग cot@home=चारपाई key@home=चाबी carpet=कालीन curtain=पर्दा
  chandelier=झूमर lamp=लैंप oil-lamp@home=दीया lantern=लालटेन candle=मोमबत्ती torch=मशाल clock=घड़ी
  telephone=फ़ोन pillow=तकिया blanket@home+christmas26=कंबल mattress=गद्दा cradle=पालना needle=सुई
  scissors=कैंची hammer=हथौड़ा shovel=फावड़ा pipe=पाइप envelope=लिफ़ाफ़ा umbrella=छाता vase=गुलदान
  clothes-iron@home=इस्त्री chest@home+tales=संदूक

  nose=नाक mouth=मुँह tongue=जीभ tooth=दाँत chin=ठोड़ी forehead=माथा eyebrow=भौंह eye@body=आँख
  ear@body=कान throat=गला neck@body=गर्दन shoulder=कंधा elbow=कोहनी finger=उँगली thumb=अंगूठा
  fist=मुट्ठी stomach=पेट leg=टाँग knee=घुटना ankle=टखना heart@body=दिल lung=फेफड़ा bone=हड्डी
  skull=खोपड़ी skeleton=कंकाल beard=दाढ़ी mustache=मूँछ tattoo=टैटू

  hat=टोपी turban@body=पगड़ी helmet=हेलमेट glasses=चश्मा scarf@body+christmas26=मफ़लर shirt=कमीज़
  kurta@body=कुर्ता sweater@body+christmas26=स्वेटर coat=कोट dress=फ़्रॉक sari@body=साड़ी
  costume=पोशाक uniform=वर्दी veil=घूँघट belt=बेल्ट button=बटन zipper=ज़िप pocket=जेब
  sock@body+christmas26=मोज़ा shoe=जूता slipper@body=चप्पल glove@body+sport+christmas26=दस्ताना
  backpack=बस्ता wallet=बटुआ ribbon=फ़ीता necklace=हार bracelet=कंगन bangle@body=चूड़ी
  ring@body=अंगूठी pearl=मोती diamond=हीरा emerald=पन्ना crown=मुकुट mask=मुखौटा lipstick=लिपस्टिक
  perfume=इत्र razor=उस्तरा leather=चमड़ा wool=ऊन

  farmer=किसान hunter=शिकारी butcher=कसाई barber=नाई tailor@jobs=दर्ज़ी washerman@jobs=धोबी
  gardener@jobs=माली cook@jobs=बावर्ची sweet-maker@jobs+food=हलवाई carpenter@jobs=बढ़ई
  postman@jobs=डाकिया plumber=प्लंबर doctor@jobs=डॉक्टर nurse=नर्स surgeon=सर्जन teacher@jobs=शिक्षक
  police-officer@jobs=पुलिसवाला lawyer=वकील spy=जासूस soldier=फ़ौजी thief=चोर bandit@jobs+tales=डाकू
  priest=पुजारी scientist=वैज्ञानिक artist=कलाकार poet=कवि singer=गायक clown=जोकर athlete=खिलाड़ी
  boxer=मुक्केबाज़ wrestler@jobs+sport=पहलवान driver=ड्राइवर pilot=पायलट sailor=मल्लाह
  fisherman@jobs=मछुआरा

  airport=एयरपोर्ट bridge=पुल tunnel=सुरंग gate=फाटक castle=किला palace=महल tomb=मकबरा
  pyramid=पिरामिड temple=मंदिर mosque=मस्जिद monastery=मठ dome=गुंबद tower=मीनार museum=संग्रहालय
  cinema@arts+places=सिनेमा circus@arts+places=सर्कस factory=कारखाना prison=जेल
  police-station@places=थाना windmill=पवनचक्की fountain=फ़व्वारा playground=मैदान stadium=स्टेडियम
  camp=शिविर tent=तंबू elevator=लिफ़्ट school@places=स्कूल market@places=बाज़ार
  hospital@places=अस्पताल fair@places=मेला village@places=गाँव field@places+plants=खेत

  car@transport=गाड़ी bus=बस taxi=टैक्सी truck=ट्रक ambulance=एंबुलेंस tractor=ट्रैक्टर tank=टैंक
  motorcycle=बाइक scooter@transport=स्कूटर bicycle=साइकिल rickshaw@transport=रिक्शा
  auto-rickshaw@transport=ऑटो road@transport+places=सड़क traffic-light@transport=सिग्नल wheel=पहिया
  engine=इंजन train@transport=ट्रेन wagon=डिब्बा station@places+transport=स्टेशन
  ticket@transport=टिकट airplane=विमान helicopter=हेलिकॉप्टर rocket=रॉकेट parachute=पैराशूट boat=नाव
  ship@transport=जहाज़ submarine=पनडुब्बी anchor=लंगर mast=मस्तूल saddle=काठी chariot=रथ
  palanquin@transport+tales=पालकी

  telescope=दूरबीन lens=लेंस magnet=चुंबक battery=बैटरी bulb@science=बल्ब satellite=सैटेलाइट
  antenna=एंटीना robot=रोबोट machine@science=मशीन computer@science=कंप्यूटर keyboard=कीबोर्ड
  microphone=माइक metal=धातु iron@science=लोहा copper=ताँबा bronze=काँसा silver=चाँदी
  gold@science=सोना plastic=प्लास्टिक circle=गोला square=वर्ग triangle=त्रिभुज

  painting=तस्वीर brush=ब्रश pencil=पेंसिल pen@arts=कलम ink=स्याही statue=मूर्ति marble=संगमरमर
  rangoli@arts=रंगोली puppet=कठपुतली drama@arts=नाटक book@arts=किताब song@arts=गाना dance@arts=नाच
  ghungroo@arts=घुँघरू piano=पियानो violin=वायलिन guitar=गिटार sitar@arts=सितार veena@arts=वीणा
  tabla@arts=तबला flute=बाँसुरी trumpet=बिगुल drum=ढोल bell=घंटी

  chess=शतरंज carrom@sport=कैरम playing-cards@sport=ताश dice=पासा doll=गुड़िया
  spinning-top@sport=लट्टू balloon=गुब्बारा flag=झंडा target=निशाना prize=इनाम trophy=ट्रॉफ़ी
  medal@sport=पदक whistle@sport=सीटी swing@sport+home=झूला maze=भूलभुलैया arrow=तीर ball@sport=गेंद
  cricket@sport=क्रिकेट cricket-bat@sport=बल्ला kabaddi@sport=कबड्डी

  king@tales=राजा queen@tales=रानी prince=राजकुमार warrior@tales=योद्धा sword=तलवार shield=ढाल
  throne=सिंहासन treasure=खज़ाना cannon=तोप dragon=ड्रैगन fairy=परी nymph@tales=अप्सरा
  angel=फ़रिश्ता witch=चुड़ैल wizard=जादूगर sage@tales=साधु wand@tales=छड़ी genie@tales=जिन्न
  flying-cot@tales=उड़नखटोला dwarf=बौना giant=दानव ghost=भूत

  ash=राख brick=ईंट bride=दुल्हन bubble=बुलबुला cardboard=गत्ता chain=ज़ंजीर diary=डायरी dust=धूल
  hole=छेद knot=गाँठ magazine=पत्रिका newspaper=अखबार parcel=पार्सल powder=पाउडर smoke=धुआँ
  suitcase=अटैची tourist=पर्यटक

  gift=तोहफ़ा toy=खिलौना garland=झालर frost=पाला pine=चीड़ deodar@plants+christmas26=देवदार
  cinnamon=दालचीनी fireplace=अँगीठी chimney=चिमनी quilt@home+christmas26=रज़ाई
  shawl@body+christmas26=शॉल reindeer@animals+christmas26=बारहसिंगा
  church@places+christmas26=गिरजाघर bonfire@christmas26=अलाव firecracker@christmas26=पटाखा
  kite@sport+christmas26=पतंग kite-string@sport+christmas26=मांझा
  peanut@plants+food+christmas26=मूँगफली sesame@plants+food+christmas26=तिल
  sugarcane@plants+food+christmas26=गन्ना water-chestnut@plants+food+christmas26=सिंघाड़ा
  khichdi@food+christmas26=खिचड़ी gajak@food+christmas26=गजक revdi@food+christmas26=रेवड़ी
`);
