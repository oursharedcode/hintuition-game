// SPDX-License-Identifier: AGPL-3.0-only
//
// The Telugu list, translated from the English one (D-27), with words of the Telugu world added.
// Telugu script only, each noun in its dictionary form; everyday English loans are spelled the
// way Telugu newspapers spell them. The entries are explained in `translated.ts`.

import { translated } from './translated.ts';

export const LIST_TE = translated(`
  mountain=కొండ hill=గుట్ట volcano=అగ్నిపర్వతం cave=గుహ valley=లోయ lava=లావా lake=సరస్సు
  pond=చెరువు river@earth=నది island@earth=దీవి mud=బురద clay=మట్టి sand@earth=ఇసుక
  desert@earth=ఎడారి waterfall=జలపాతం ocean=సముద్రం flood=వరద continent=ఖండం map=మ్యాప్
  compass=దిక్సూచి stone=రాయి coal=బొగ్గు earth@earth+science=భూమి water@earth+food=నీరు
  fire@earth+home=నిప్పు sky=ఆకాశం cloud=మేఘం rain@earth=వాన snow=మంచు storm=తుఫాను
  tornado=సుడిగాలి thunder=ఉరుము lightning=మెరుపు rainbow=ఇంద్రధనుస్సు sunshine@earth=ఎండ
  shade@earth=నీడ sun@earth+science=సూర్యుడు moon=చంద్రుడు planet=గ్రహం meteor=ఉల్క
  star=నక్షత్రం

  tree=చెట్టు tree-trunk@plants=కాండం branch=కొమ్మ leaf=ఆకు root=వేరు seed=విత్తనం grass=గడ్డి
  moss=నాచు flower=పువ్వు rose=గులాబీ jasmine@plants=మల్లె lotus@plants=తామర
  holy-basil@plants=తులసి neem@plants=వేప banyan@plants=మర్రి bamboo=వెదురు forest=అడవి
  wood=కలప garden=తోట cotton=పత్తి wheat=గోధుమ paddy@plants+food=వరి
  sorghum@plants+food=జొన్న sugarcane@plants+food+christmas26=చెరకు
  henna@plants+body=గోరింట turmeric@plants+food=పసుపు flower-garland@plants+body=దండ

  mango=మామిడి banana=అరటి coconut=కొబ్బరి grape=ద్రాక్ష lemon=నిమ్మకాయ watermelon=పుచ్చకాయ
  jackfruit@plants+food=పనస apple=యాపిల్ almond=బాదం peanut=పల్లీ
  jujube@plants+food+christmas26=రేగుపండు ginger=అల్లం garlic=వెల్లుల్లి onion=ఉల్లిపాయ
  potato=బంగాళాదుంప carrot=క్యారెట్ cucumber=దోసకాయ pumpkin=గుమ్మడికాయ cabbage=క్యాబేజీ
  bean=చిక్కుడు brinjal@plants+food=వంకాయ tomato@plants+food=టమాటా
  chilli@plants+food=మిరపకాయ sorrel@plants+food=గోంగూర

  horse=గుర్రం donkey=గాడిద bull=ఎద్దు cow@animals=ఆవు buffalo@animals=గేదె goat=మేక
  sheep=గొర్రె pig=పంది chicken=కోడి rooster=పుంజు duck@animals=బాతు rabbit=కుందేలు
  mouse=ఎలుక cat@animals=పిల్లి dog@animals=కుక్క fox=నక్క wolf=తోడేలు deer=జింక
  bear@animals=ఎలుగుబంటి squirrel=ఉడుత lion=సింహం tiger=పులి leopard=చిరుత elephant=ఏనుగు
  trunk@animals=తొండం giraffe=జిరాఫీ zebra=జీబ్రా camel=ఒంటె kangaroo=కంగారూ monkey=కోతి
  bat@animals=గబ్బిలం crocodile=మొసలి lizard=బల్లి snake=పాము turtle=తాబేలు frog=కప్ప
  snail=నత్త insect@animals=పురుగు spider=సాలీడు scorpion=తేలు wasp=కందిరీగ mosquito=దోమ
  fly@animals=ఈగ ant@animals=చీమ bird=పక్షి eagle=గద్ద owl=గుడ్లగూబ parrot=చిలుక
  peacock=నెమలి penguin=పెంగ్విన్ swan=హంస crane@animals=కొంగ crow@animals=కాకి
  pigeon@animals=పావురం sparrow@animals=పిచ్చుక cuckoo@animals=కోకిల nest=గూడు feather=ఈక
  wing=రెక్క tail=తోక paw=పంజా horn=కొమ్ము cage=పంజరం egg=గుడ్డు fish@animals+food=చేప
  whale=తిమింగలం dolphin=డాల్ఫిన్ crab=పీత shrimp=రొయ్య dinosaur=డైనోసార్

  bread=రొట్టె milk=పాలు honey=తేనె sugar=చక్కెర salt=ఉప్పు pepper=మిరియాలు mustard=ఆవాలు
  yogurt=పెరుగు pizza=పిజ్జా cake@food+christmas26=కేక్ cookie=బిస్కెట్
  candy@food+christmas26=మిఠాయి chocolate=చాక్లెట్ tea=చాయ్ coffee@food=కాఫీ juice=రసం
  restaurant=హోటల్ bakery=బేకరీ picnic=పిక్నిక్ rice=బియ్యం cooked-rice@food=అన్నం
  dal@food=పప్పు curry@food=కూర chutney@food=పచ్చడి mango-pickle@food=ఆవకాయ
  sambar@food=సాంబారు buttermilk@food=మజ్జిగ ghee@food=నెయ్యి butter@food=వెన్న oil@food=నూనె
  jaggery@food=బెల్లం chilli-powder@food=కారం idli@food=ఇడ్లీ dosa@food=దోశ vada@food=గారె
  upma@food=ఉప్మా pesarattu@food=పెసరట్టు tamarind-rice@food=పులిహోర biryani@food=బిర్యానీ
  laddu@food=లడ్డు

  door@home=తలుపు window=కిటికీ wall@home=గోడ roof=పైకప్పు stairs=మెట్లు
  balcony=బాల్కనీ fence=కంచె porch@home=అరుగు room@home=గది kitchen=వంటిల్లు chimney=చిమ్నీ
  stove@home=పొయ్యి fridge=ఫ్రిజ్ knife=కత్తి spoon=చెంచా plate@home=పళ్లెం bowl@home=గిన్నె
  pot@home+arts=కుండ water-pot@home=బిందె jar=జాడీ bottle=సీసా barrel=పీపా basket=బుట్ట
  bucket=బకెట్ broom=చీపురు brush=బ్రష్ soap=సబ్బు tile=పెంకు mirror=అద్దం wardrobe=బీరువా
  drawer=సొరుగు box@home+transport=పెట్టె chair=కుర్చీ bench=బెంచీ bed@home=మంచం
  cradle@home+sport=ఉయ్యాల mat@home=చాప carpet=తివాచీ curtain@home+arts=తెర lamp@home=దీపం
  lantern=లాంతరు candle=కొవ్వొత్తి torch=కాగడా clock=గడియారం telephone=ఫోన్ pillow=దిండు
  blanket@home+christmas26=దుప్పటి mattress=పరుపు needle=సూది scissors=కత్తెర hammer=సుత్తి
  shovel=పార ladder=నిచ్చెన pipe=గొట్టం rope@home+sport=తాడు lock@home+arts=తాళం
  umbrella=గొడుగు clothes-iron@home=ఇస్త్రీ mortar@home=రోలు envelope=కవరు garland=తోరణం

  hand@body=చెయ్యి finger=వేలు fist=పిడికిలి knee=మోకాలు foot@body=పాదం ankle=చీలమండ
  stomach=పొట్ట shoulder=భుజం neck@body=మెడ throat=గొంతు eye@body=కన్ను ear@body=చెవి
  nose=ముక్కు mouth=నోరు lip@body=పెదవి cheek@body=బుగ్గ tongue=నాలుక tooth=పన్ను
  forehead=నుదురు beard=గడ్డం mustache=మీసం hair@body=జుట్టు braid@body=జడ heart@body=గుండె
  muscle=కండరం bone=ఎముక skull=పుర్రె

  hat=టోపీ helmet=హెల్మెట్ glasses=కళ్లజోడు scarf@body+christmas26=మఫ్లర్
  kanduva@body=కండువా shirt=చొక్కా sweater@body+christmas26=స్వెటర్ dress=గౌను sari@body=చీర
  dhoti@body=పంచె skirt@body=లంగా half-sari@body=ఓణీ costume=వేషం uniform=యూనిఫాం
  mask=ముసుగు belt=బెల్టు pocket=జేబు button=గుండీ shoe=బూటు sandal@body=చెప్పు bag@body=సంచి
  wallet=పర్సు ribbon=రిబ్బన్ necklace=హారం bracelet=కడియం ring@body=ఉంగరం
  ankle-bell@body+arts=గజ్జె bindi@body=బొట్టు pearl=ముత్యం diamond=వజ్రం crown=కిరీటం
  perfume=సెంటు leather=తోలు wool@body+christmas26=ఉన్ని silk@body=పట్టు

  farmer=రైతు hunter=వేటగాడు fisherman@jobs=జాలరి butcher=కసాయి carpenter@jobs=వడ్రంగి
  tailor@jobs=దర్జీ plumber=ప్లంబర్ driver=డ్రైవర్ pilot=పైలట్ sailor=నావికుడు
  astronaut=వ్యోమగామి nurse=నర్సు doctor@jobs=డాక్టర్ teacher@jobs=గురువు
  scientist=శాస్త్రవేత్త lawyer=న్యాయవాది police-officer@jobs=పోలీసు detective=డిటెక్టివ్
  spy=గూఢచారి soldier=సైనికుడు thief=దొంగ priest=పూజారి artist=కళాకారుడు poet=కవి
  singer=గాయకుడు actor@jobs+arts=నటుడు athlete=ఆటగాడు clown=జోకర్ waiter=సర్వర్

  airport=ఎయిర్పోర్టు harbor=రేవు bridge=వంతెన tunnel=సొరంగం gate=గేటు castle=కోట tomb=సమాధి
  pyramid=పిరమిడ్ temple=గుడి gopuram@places=గోపురం mosque=మసీదు
  church@places+christmas26=చర్చి monastery=మఠం dome=గుమ్మటం museum=మ్యూజియం
  cinema@arts+places=సినిమా circus@arts+places=సర్కస్ factory=ఫ్యాక్టరీ prison=జైలు
  tower=టవర్ windmill=గాలిమర playground=మైదానం stadium=స్టేడియం camp=శిబిరం
  tent=గుడారం elevator=లిఫ్ట్ school@places=బడి market@places=సంత fair@places=జాతర
  shop@places=దుకాణం hospital@places=ఆసుపత్రి village@places=గ్రామం street@places=వీధి
  field@places+plants=పొలం well@places+home=బావి

  car@transport=కారు bus=బస్సు taxi=టాక్సీ auto@transport=ఆటో rickshaw@transport=రిక్షా
  truck=లారీ ambulance=అంబులెన్స్ tractor=ట్రాక్టర్ motorcycle=బైక్ bicycle=సైకిల్
  train@transport=రైలు station@places+transport=స్టేషన్ road@places+transport=రోడ్డు
  wagon=బండి wheel=చక్రం engine=ఇంజిన్ airplane=విమానం helicopter=హెలికాప్టర్ rocket=రాకెట్
  boat=పడవ ship@transport=ఓడ submarine=జలాంతర్గామి anchor=లంగరు chariot=రథం
  palanquin@transport+tales=పల్లకి

  microscope=మైక్రోస్కోప్ magnet=అయస్కాంతం battery=బ్యాటరీ robot=రోబోట్
  keyboard@science+arts=కీబోర్డు computer@science=కంప్యూటర్ camera@science+arts=కెమెరా
  tv@science+home=టీవీ microphone=మైకు crystal=స్ఫటికం metal=లోహం iron@science=ఇనుము
  copper@science+food=రాగి silver@science+body=వెండి gold@science+body=బంగారం bronze=కంచు
  glass@science+body=గాజు plastic=ప్లాస్టిక్ electricity@science+home=కరెంటు circle=వృత్తం
  square=చతురస్రం zero@science=సున్నా

  painting=చిత్రం paintbrush@arts=కుంచె colour@arts=రంగు pencil=పెన్సిల్ pen@arts=కలం
  chalk=సుద్ద ink=సిరా book@arts=పుస్తకం statue=శిల్పం drama@arts=నాటకం music@arts=సంగీతం
  song@arts=పాట dance@arts=నాట్యం kolatam@arts+sport=కోలాటం piano=పియానో violin=వయోలిన్
  guitar=గిటార్ veena@arts=వీణ flute=పిల్లనగ్రోవి trumpet=బాకా shehnai@arts=సన్నాయి
  drum=డోలు dappu@arts=డప్పు mridangam@arts=మృదంగం bell=గంట

  chess=చదరంగం dice=పాచిక doll@sport+arts+christmas26=బొమ్మ balloon@sport+christmas26=బెలూన్
  flag=జెండా target=లక్ష్యం prize=బహుమతి medal@sport=పతకం trophy=ట్రోఫీ whistle@sport=ఈల
  net@sport=వల kite@sport+christmas26=గాలిపటం arrow=బాణం bow@sport+tales=విల్లు
  ball@sport+plants=బంతి cricket@sport=క్రికెట్ kabaddi@sport=కబడ్డీ wrestling@sport=కుస్తీ
  swimming@sport=ఈత race@sport=పరుగు kho-kho@sport=ఖోఖో top@sport=బొంగరం
  toy-marble@sport=గోళీ

  king@tales=రాజు queen@tales=రాణి prince=రాకుమారుడు princess@tales=రాకుమారి
  minister@tales+jobs=మంత్రి sword=ఖడ్గం shield=డాలు throne=సింహాసనం treasure=నిధి
  cannon=ఫిరంగి dragon=డ్రాగన్ mermaid=జలకన్య fairy=దేవకన్య angel=దేవదూత witch=మంత్రగత్తె
  wizard=మాంత్రికుడు sage@tales=ముని dwarf=మరుగుజ్జు giant=రాక్షసుడు
  ghost=దెయ్యం mummy=మమ్మీ story@tales+arts=కథ

  ash=బూడిద brick=ఇటుక bride=వధువు bubble=బుడగ cardboard=అట్ట chain=గొలుసు cork=బిరడా
  diary=డైరీ dust=దుమ్ము hole=రంధ్రం knot=ముడి magazine=పత్రిక powder=పొడి smoke=పొగ
  stamp=స్టాంపు stick@=కర్ర wedding@=పెళ్లి money@=డబ్బు

  gift=కానుక festival@christmas26=పండుగ holiday@christmas26=సెలవు feast@food+christmas26=విందు
  rangoli@home+arts+christmas26=ముగ్గు bonfire@christmas26=భోగిమంట fireworks@christmas26=బాణసంచా
  cold@earth+christmas26=చలి winter@earth+christmas26=శీతాకాలం kheer@food+christmas26=పాయసం
  ariselu@food+christmas26=అరిసె pongal@food+christmas26=పొంగలి
  haridasu@christmas26+arts=హరిదాసు gobbemma@christmas26=గొబ్బెమ్మ
  grandfather@christmas26=తాత calendar@christmas26+home=క్యాలెండరు
  decoration@home+christmas26=అలంకరణ shepherd@jobs+christmas26=కాపరి hymn@arts+christmas26=కీర్తన
`);
