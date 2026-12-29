// SPDX-License-Identifier: AGPL-3.0-only
//
// The Swahili list, translated from the English one (D-27). Standard Swahili in the letters a–z,
// each noun in its singular, or in the plural where that is the everyday form (maziwa, miwani,
// maua). The apostrophe of ng’ombe is U+2019. The entries are explained in `translated.ts`.

import { translated } from './translated.ts';

export const LIST_SW = translated(`
  mountain=mlima valley=bonde canyon@earth+animals=korongo cave=pango volcano=volkano
  rock@earth=mwamba stone=jiwe soil@earth+plants=udongo mud=matope swamp=kinamasi pond=bwawa
  puddle=dimbwi waterfall=maporomoko ocean=bahari wave@earth=wimbi flood=mafuriko map=ramani
  compass=dira sky=mbingu cloud=wingu fog=ukungu snow=theluji storm=dhoruba tornado=kimbunga
  thunder=radi lightning@earth+science=umeme sunset=machweo moon=mwezi planet=sayari
  meteor=kimondo star=nyota sun@earth+science=jua rain@earth=mvua wind@earth=upepo
  water@earth+food=maji ice@earth+christmas26=barafu river@earth+home=mto island@earth=kisiwa
  desert@earth=jangwa sand@earth=mchanga fire@earth+home=moto coast@earth+places=pwani
  savanna@earth+places=mbuga

  tree=mti tree-trunk@plants=shina branch=tawi leaf=jani root=mzizi seed=mbegu grass=nyasi
  flower=maua rose=waridi bamboo=mwanzi mushroom=uyoga forest=msitu garden=bustani
  cotton=pamba pine=msonobari wheat@plants+food+tales=ngano baobab@plants=mbuyu
  farm@plants+places=shamba firewood@plants+home=kuni

  apple=tufaha banana=ndizi grape=zabibu lemon=limau mango=embe coconut=nazi
  young-coconut@plants+food=dafu olive=zeituni watermelon=tikiti pineapple@plants+food=nanasi
  avocado@plants+food=parachichi peanut=karanga cashew@plants+food=korosho ginger=tangawizi
  cinnamon=mdalasini clove@plants+food=karafuu onion=kitunguu potato=kiazi carrot=karoti
  cucumber=tango cabbage=kabichi pumpkin=boga bean=maharagwe tomato@plants+food=nyanya
  amaranth@plants+food=mchicha maize@plants+food=mahindi cassava@plants+food=muhogo
  sugarcane@plants+food=muwa coffee@plants+food=kahawa

  horse=farasi bull=fahali cow@animals=ng’ombe goat@animals+christmas26=mbuzi sheep=kondoo
  pig=nguruwe camel=ngamia rooster=jogoo chicken=kuku duck@animals=bata dog@animals=mbwa
  cat@animals=paka mouse=panya rabbit@animals+tales=sungura lion=simba leopard=chui
  cheetah@animals=duma elephant=tembo trunk@animals=mkonga giraffe=twiga zebra=pundamilia
  rhino@animals+transport=kifaru hippo@animals=kiboko buffalo@animals=nyati
  wildebeest@animals=nyumbu gazelle@animals=swala deer@animals+christmas26=kulungu
  hyena@animals+tales=fisi fox=mbweha monkey=tumbili baboon@animals=nyani
  chimpanzee@animals=sokwe porcupine@animals=nungunungu bat@animals=popo crocodile=mamba
  lizard=mjusi chameleon@animals=kinyonga snake=nyoka frog=chura turtle@animals+tales=kobe
  snail=konokono worm=mnyoo spider@animals+body=buibui bee=nyuki wasp=nyigu butterfly=kipepeo
  bird@animals+transport=ndege eagle@animals+body=tai owl=bundi parrot=kasuku peacock=tausi
  ostrich@animals=mbuni guineafowl@animals+body=kanga nest=kiota feather=unyoya wing=bawa
  egg=yai tail=mkia horn=pembe cage=kizimba fish@animals+food=samaki whale=nyangumi
  dolphin=pomboo shark=papa octopus=pweza crab=kaa shrimp@animals+food+home=kamba

  bread=mkate cheese=jibini milk=maziwa yogurt=mtindi honey=asali jam=jamu sugar=sukari
  salt=chumvi pepper=pilipili soup=supu noodle=tambi rice=wali ugali@food=ugali
  porridge@food=uji stew@food=mchuzi meat@food+christmas26=nyama sausage=soseji
  kebab@food=mshikaki samosa@food=sambusa chips@food=chipsi mandazi@food=andazi
  chapati@food+christmas26=chapati pilau@food+christmas26=pilau
  biryani@food+christmas26=biriani tomato-salad@food=kachumbari cake@food+christmas26=keki
  cookie=biskuti candy@food+christmas26=pipi chocolate=chokoleti popcorn=bisi tea=chai
  juice=juisi soda@food+christmas26=soda wine=divai champagne@food+christmas26=shampeni
  restaurant=hoteli menu=menyu feast@food+christmas26=karamu

  house@home+places=nyumba door@home=mlango window=dirisha roof@home+animals=paa ladder=ngazi
  balcony=roshani veranda@home+places=baraza fence=uzio kitchen=jiko oven=tanuri fridge=friji
  kettle=birika knife=kisu ladle@home=mwiko plate@home=sahani cup@home+sport=kikombe
  pot@home=sufuria clay-pot@home=chungu gourd@home+plants=kibuyu jar=mtungi bottle=chupa
  tray=sinia barrel=pipa basket@home+sport=kikapu bucket=ndoo broom=ufagio brush=brashi
  soap=sabuni toothbrush@home+body=mswaki toilet=choo tile=kigae mirror=kioo wardrobe=kabati
  drawer=droo chair=kiti table@home=meza bench=benchi bed@home=kitanda mattress=godoro
  blanket=blanketi sheet@home+body=shuka mosquito-net@home=chandarua mat@home=mkeka
  carpet=zulia curtain=pazia lamp@home+christmas26=taa lantern=kandili candle=mshumaa
  torch=mwenge flashlight@home+science=tochi clock@home+body=saa
  calendar@home+christmas26=kalenda telephone=simu radio@home+science=redio
  clothes-iron@home=pasi needle=sindano scissors=mkasi hammer=nyundo hoe@home+plants=jembe
  shovel=koleo pipe=bomba key@home=ufunguo envelope=bahasha umbrella=mwavuli ornament=pambo

  head@body=kichwa face@body=uso eye@body=jicho ear@body=sikio nose=pua mouth=mdomo
  tongue=ulimi tooth=jino chin=kidevu eyebrow=nyusi throat=koo shoulder=bega hand@body=mkono
  fist@body+sport=ngumi finger=kidole fingernail@body+animals=kucha leg=mguu knee=goti
  stomach=tumbo lung=pafu heart@body=moyo muscle=msuli bone=mfupa skull=fuvu hair@body=nywele
  beard=ndevu mustache=sharubu razor=wembe

  clothes@body=nguo hat=kofia helmet=helmeti glasses=miwani scarf=skafu shirt=shati
  sweater=sweta dress=gauni coat=koti uniform@body+jobs+sport=sare jersey@body+sport=jezi
  veil=shela belt=mkanda button=kifungo pocket=mfuko sock=soksi shoe=kiatu glove=glavu
  backpack=begi wallet=pochi kitenge@body=kitenge kikoi@body=kikoi
  kanzu@body=kanzu ribbon=utepe necklace=mkufu bracelet=bangili pearl=lulu diamond=almasi
  crown=taji ring@body+tales=pete beads@body+arts=shanga mask=barakoa perfume=marashi
  leather=ngozi zipper=zipu

  farmer=mkulima fisherman@jobs=mvuvi hunter=mwindaji butcher=mchinjaji barber=kinyozi
  waiter=mhudumu cook@jobs=mpishi nurse=muuguzi doctor@jobs=daktari healer@jobs+tales=mganga
  midwife@jobs+animals=mkunga teacher@jobs=mwalimu police-officer@jobs=polisi lawyer=wakili
  detective=mpelelezi soldier=mwanajeshi guard@jobs=mlinzi spy=jasusi thief=mwizi priest=padri
  shepherd@jobs+christmas26=mchungaji scientist=mwanasayansi engineer@jobs+science=mhandisi
  astronaut=mwanaanga artist=msanii writer@jobs+arts=mwandishi poet=mshairi singer=mwimbaji
  athlete=mwanariadha boxer=bondia referee@jobs+sport=mwamuzi driver=dereva pilot=rubani
  captain@jobs+transport+sport=nahodha conductor@jobs+transport=kondakta pirate=haramia
  craftsman@jobs=fundi carpenter@jobs=seremala potter@jobs+arts=mfinyanzi
  comedian@jobs+arts=mchekeshaji

  harbor=bandari bridge=daraja tunnel=handaki gate=geti castle=ngome palace=kasri tomb=kaburi
  pyramid=piramidi temple=hekalu mosque=msikiti church@places+christmas26=kanisa
  altar=madhabahu museum=makumbusho library@places=maktaba cinema@arts+places=sinema
  factory=kiwanda prison=gereza barn=ghala fountain@places+earth=chemchemi stadium=uwanja
  camp=kambi tent=hema elevator=lifti tower=mnara school@places=shule market@places=soko
  hospital@places=hospitali shop@places=duka village@places=kijiji homestead@places+home=boma
  road@places+transport=barabara station@places+transport=kituo

  car@transport=gari bus=basi minibus@transport=daladala taxi=teksi
  motorcycle-taxi@transport=bodaboda truck=lori ambulance=ambulensi tractor=trekta
  motorcycle=pikipiki bicycle=baiskeli handcart@transport=mkokoteni train@transport=treni
  wagon=behewa wheel=gurudumu steering-wheel@transport=usukani engine=injini
  helicopter=helikopta rocket=roketi boat=mashua ship@transport=meli dhow@transport=jahazi
  canoe=mtumbwi oar@transport+sport=kasia submarine=nyambizi
  anchor=nanga passenger@transport=abiria journey@transport=safari traffic-jam@transport=foleni

  microscope=hadubini telescope=darubini lens=lenzi magnet=sumaku battery=betri antenna=antena
  satellite=setilaiti robot=roboti machine@science=mashine computer@science=kompyuta
  calculator@science=kikokotoo keyboard=kibodi microphone=maikrofoni
  thermometer@science=kipimajoto medicine@science=dawa iron@science=chuma copper=shaba
  silver=fedha gold@science=dhahabu plastic=plastiki circle=duara square=mraba

  painting=mchoro picture@arts=picha pencil=penseli pen@arts=kalamu ink=wino chalk=chaki
  paper@arts=karatasi book@arts=kitabu statue=sanamu carving@arts=kinyago marble=marumaru
  piano=kinanda guitar=gitaa harp=kinubi fiddle@arts=zeze flute@arts+sport=filimbi
  trumpet=tarumbeta drum=ngoma marimba@arts=marimba shaker@arts=kayamba bell=kengele
  song@arts+christmas26=wimbo choir@arts+christmas26=kwaya stage@arts=jukwaa
  puppet=kikaragosi story@arts+tales=hadithi proverb@arts+tales=methali
  riddle@arts+tales+sport=kitendawili

  ball@sport=mpira team@sport=timu fan@sport=shabiki
  champion@sport=bingwa race@sport=mbio medal@sport=medali prize=tuzo flag=bendera bao@sport=bao
  dice=dadu card@sport+christmas26=kadi doll=mwanasesere toy=kichezeo
  balloon@sport+christmas26=puto kite=tiara slingshot@sport=manati arrow=mshale

  angel=malaika king@tales=mfalme queen@tales=malkia hero@tales=shujaa
  sword=upanga shield=ngao spear@tales+sport=mkuki bow@tales+sport=upinde treasure=hazina
  chest@home+tales=sanduku cannon@tales+animals=mzinga stick@tales+home=fimbo
  amulet@tales+body=hirizi giant=jitu ghost=mzuka ogre@tales=zimwi genie@tales=jini
  witch=mchawi mermaid@tales+animals=nguva

  ash=jivu brick=tofali foam@=povu chain=mnyororo cork=kizibo dust=vumbi hole=shimo knot=fundo
  diary=shajara magazine=jarida newspaper=gazeti parcel=kifurushi stamp=stempu powder=poda
  smoke=moshi tourist=mtalii wedding@=harusi

  gift=zawadi holiday@christmas26=sikukuu celebration@christmas26=sherehe
  vigil@christmas26=mkesha vacation@christmas26=likizo guest@christmas26=mgeni
  manger@christmas26+animals=hori fireworks@christmas26=fataki wreath=shada
`);
