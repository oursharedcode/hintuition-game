// SPDX-License-Identifier: AGPL-3.0-only
//
// The Yoruba list, translated from the English one (D-27), with many familiar Yoruba things added.
// Standard spelling with full tone marks and underdots, one word each; a card that Yoruba names
// only with a phrase is left out. The entries are explained in `translated.ts`.

import { translated } from './translated.ts';

export const LIST_YO = translated(`
  mountain=òkè hill@earth+sport=òkìtì valley=àfonífojì canyon=ọ̀gbun stone=òkúta hole@earth=ihò
  clay=amọ̀ mud=pẹ̀tẹ́pẹ̀tẹ́ lake=adágún river@earth=odò ocean=òkun island@earth+places=erékùṣù
  desert@earth=aṣálẹ̀ sand@earth=iyanrìn flood=àgbàrá water@earth+food=omi
  soil@earth+plants=erùpẹ̀ plain@earth=pẹ̀tẹ́lẹ̀ savanna@earth+places=ọ̀dàn sky=sánmà
  cloud=ìkùukùu rain@earth=òjò wind@earth=afẹ́fẹ́
  thunder=ààrá lightning@earth+science=mànàmáná rainbow=òṣùmàrè moon=òṣùpá star=ìràwọ̀
  world@earth+science=àgbáyé shadow@earth+science=òjìji snow=yìnyín cold@earth+christmas26=òtútù
  harmattan@earth+christmas26=ọyẹ́ drought@earth=ọ̀gbẹlẹ̀ fire@earth+home=iná smoke@earth=èéfín
  ash@earth+home=eérú dust@earth=eruku coal=èédú map=máàpù

  tree=igi leaf=ewé branch=ẹ̀ka root=gbòǹgbò seed=irúgbìn fruit@plants+food=èso flower=òdòdó
  grass=koríko vine@plants=ìtàkùn bamboo=oparun forest=igbó garden@plants+places+home=ọgbà
  cotton=òwú palm@plants=ọ̀pẹ iroko@plants=ìrókò silk-cotton@plants=àràbà kola@plants+food=obì
  bitter-kola@plants+food=orógbó sugarcane@plants+food=ìrèké maize@plants+food=àgbàdo wheat=àlìkámà
  yam@plants+food=iṣu cassava@plants+food=gbágùúdá potato=ọ̀dùnkún coconut=àgbọn
  banana@plants+food=ọ̀gẹ̀dẹ̀ mango=mángòrò papaya@plants+food=ìbẹ́pẹ
  star-apple@plants+food=àgbálùmọ̀ walnut=àwùsá fig@plants+food=ọ̀pọ̀tọ́ pumpkin=elégédé
  tomato@plants+food=tòmátì onion=àlùbọ́sà garlic=aáyù ginger=àtalẹ̀ carrot=kárọ́ọ̀tì
  cucumber=kùkúmbà cabbage=kábéèjì melon-seed@plants+food=ẹ̀gúsí spinach@plants+food=tẹ̀tẹ̀
  waterleaf@plants+food=gbúre bitter-leaf@plants+food=ewúro scent-leaf@plants+food=efinrin bean=ẹ̀wà
  peanut=ẹ̀pà

  cat@animals=ológbò dog@animals=ajá cow@animals=màlúù goat=ewúrẹ́ billy-goat@animals=òbúkọ
  sheep=àgùntàn pig=ẹlẹ́dẹ̀ horse@animals+transport=ẹṣin donkey@animals+transport=kẹ́tẹ́kẹ́tẹ́
  camel@animals+transport=ràkúnmí rabbit=ehoro mouse=èkúté chicken@animals+food+christmas26=adìẹ
  chick@animals=òròmọdìẹ rooster=àkùkọ turkey@animals+food+christmas26=tòlótòló dove@animals=àdàbà
  bird=ẹyẹ owl@animals+tales=òwìwí parrot=ayékòótọ́ peacock=ọ̀kín hawk@animals=àwòdì
  partridge@animals=àparò weaver@animals=ẹ̀gà egret@animals=lékeléke woodpecker@animals=àkókó
  ostrich@animals=ògòǹgò hornbill@animals+tales=àkàlàmàgbò bat@animals=àdán lion=kìnnìún
  leopard=ẹkùn elephant=erin giraffe=àgùnfọn wolf=ìkookò fox=kọ̀lọ̀kọ̀lọ̀ antelope@animals=ẹtu
  snake=ejò lizard=aláǹgbá chameleon@animals=agẹmọ frog=àkèré turtle@animals+tales=ìjàpá snail=ìgbín
  spider=alántakùn ant@animals=èèrà termite@animals=ikán cockroach@animals=aáyán
  grasshopper@animals=tata locust@animals=eéṣú mosquito=ẹ̀fọn butterfly=labalábá worm=ekòló
  fish@animals+food=ẹja crab=akàn feather=ìyẹ́ nest@animals+tales=ìtẹ́ egg=ẹyin horn=ìwo

  bread=búrẹ́dì butter@food=bọ́tà milk=mílíìkì cheese=wàràǹkàsì honey@food+animals=oyin
  sugar=ṣúgà salt=iyọ̀ oil@food+transport=epo soup=ọbẹ̀ meat@food=ẹran pounded-yam@food=iyán
  amala@food=àmàlà eba@food=ẹ̀bà garri@food=gààrí fufu@food=fùfú lafun@food=láfún pap@food=àkàmù
  solid-pap@food=àgìdì bean-fritter@food=àkàrà bean-pudding@food=mọ́ínmọ́ín ekuru@food=ẹ̀kuru
  bean-soup@food=gbẹ̀gìrì yam-porridge@food=àsáró suya@food=súyà asun@food=àsun tripe@food=ṣàkì
  roast-plantain@food=bọ̀ọ̀lì rice=ìrẹsì popcorn=gúgúrú corn-snack@food=àádùn
  peanut-snack@food=kúlíkúlí plantain-chips@food=ìpékeré cake@food+christmas26=kéèkì
  candy@food+christmas26=súìtì cookie=bisikíìtì tea=tíì coffee@food=kọfí palm-wine@food=ẹmu
  feast@food+christmas26=àsè restaurant=búkà

  house@home+places=ilé room@home+places=yàrá window=fèrèsé roof=òrùlé wall@home=ògiri
  stairs=àtẹ̀gùn ladder=àkàbà brick@home=bíríkì tin-roof@home=páànù yard@home+places=àgbàlá
  well@home+places=kànga bathroom@home=balùwẹ̀ fireplace@home=ààrò stove@home=àdìrò chair=àga
  table@home=tábìlì bench=bẹ́ǹṣì bed@home=ibùsùn mat@home=ẹní pillow=ìrọ̀rí blanket=kúbùsù
  pot@home+arts=ìkòkò plate@home=abọ́ spoon=ṣíbí fork@home=fọ́ọ̀kì cup@home+sport=ife
  bottle=ìgò can@home=agolo cardboard@home=páálí broom=ìgbálẹ̀ basket=apẹ̀rẹ̀ soap=ọṣẹ sponge=kànkàn
  towel@home=táwẹ̀lì rag@home+body=àkísà comb@home+body=òòyà clock@home+science=aago lamp=àtùpà
  candle=àbẹ́là torch=ògùṣọ̀ flashlight@home+science=tọ́ọ̀ṣì key@home=kọ́kọ́rọ́ wardrobe=kọ́bọ́ọ̀dù
  needle@home+science=abẹ́rẹ́ axe@home=àáké fan@home=abẹ̀bẹ̀ umbrella=agboòrùn
  altar@places+home=pẹpẹ fridge=fìríìjì telephone=fóònù television@home+science=tẹlifíṣọ̀n
  radio@home+science=rédíò bulb@home+science=gílóòbù wire@home+science=wáyà pipe=páìpù tap@home=tápù
  generator@home+science=jẹnẹrétọ̀ letter@home=lẹ́tà bag@body+home=àpò ornament=ọ̀ṣọ́

  eye@body=ojú ear@body=etí nose=imú mouth=ẹnu tongue=ahọ́n throat=ọ̀fun cheek@body=ẹ̀rẹ̀kẹ́
  forehead=iwájú eyelash@body=ìpéǹpéjú beard=irùngbọ̀n shoulder=èjìká elbow=ìgùnpá hand@body=ọwọ́
  palm-of-hand@body=àtẹ́lẹwọ́ thumb=àtàǹpàkò waist@body=ìbàdí stomach=ikùn leg=ẹsẹ̀ knee=orúnkún
  heart@body=ọkàn blood@body=ẹ̀jẹ̀ lung=ẹ̀dọ̀fóró kidney@body=kíndìnrín intestine@body=ìfun
  brain@body=ọpọlọ muscle=iṣan bone@body+science=egungun skull=agbárí dress=aṣọ trousers@body=ṣòkòtò
  wide-trousers@body=kẹ̀mbẹ́ agbada@body=agbádá buba@body=bùbá dashiki@body=dàńṣíkí
  head-tie@body=gèlè hat=fìlà scarf=ìborùn tie-dye@body+arts=àdìrẹ
  ankara@body+arts=àǹkàrá coat@body+places=kóòtù belt=ìgbànú button=bọ́tìnnì shoe=bàtà
  watch@body=wọ́ọ̀ṣì necklace=ìlẹ̀kẹ̀ coral-beads@body=iyùn bracelet=ẹ̀gbà ring@body=òrùka crown=adé
  glasses@body+home+science=gíláàsì perfume=lọ́fíńdà kohl@body=tìróò henna@body+arts=làálì

  farmer=àgbẹ̀ hunter@jobs+tales=ọdẹ butcher=alápatà barber=agẹrun tailor@jobs=télọ̀
  carpenter@jobs=káfíńtà miner@jobs=awakùsà laundryman@jobs=alágbàfọ̀ driver=awakọ̀ sailor=atukọ̀
  conductor@jobs+transport=kọ́ńdọ́kítọ̀ doctor@jobs=dókítà nurse=nọ́ọ̀sì herbalist@jobs=oníṣègùn
  hairdresser@jobs=onídìrí teacher@jobs=olùkọ́ student@jobs=akẹ́kọ̀ọ́ clerk@jobs=akọ̀wé
  writer@jobs+arts=òǹkọ̀wé porter@jobs=ẹlẹ́rù messenger@jobs=òjíṣẹ́ servant@jobs=ìránṣẹ́
  boss@jobs=ọ̀gá lawyer=lọ́yà spy=amí judge@jobs=adájọ́ police-officer@jobs=ọlọ́pàá
  soldier@jobs+tales=jagunjagun priest=àlùfáà diviner@jobs+tales=babaláwo
  village-head@jobs+tales=baálẹ̀ poet=akéwì clown=aláwàdà dyer@jobs+arts=aláró thief=olè

  market@places=ọjà shop@places=ṣọ́ọ̀bù church@places+christmas26=ṣọ́ọ̀ṣì mosque=mọ́ṣáláṣí
  palace=ààfin village@places=abúlé countryside@places=ìgbèríko neighbourhood@places=àdúgbò
  school@places=sukúù office@places=ọ́fíìsì bank@places=báǹkì hotel@places=hòtẹ́ẹ̀lì
  barracks@places=bárékè prison=ẹ̀wọ̀n tomb=ibojì field@places+sport=pápá arena@places+sport=gbàgede
  camp=ibùdó cinema@arts+places=sinimá theatre@arts+places=tíátà harbor=èbúté bridge=afárá

  car@transport=mọ́tò motorcycle=alùpùpù bicycle=kẹ̀kẹ́ bus=bọ́ọ̀sì danfo@transport=dánfó
  taxi=takisí truck=lọ́ọ̀rì trailer@transport=tírélà train@transport=rélùwéè tire@transport=táyà
  anchor=ìdákọ̀ró brake@transport=bírékì bridle@animals+transport=ìjánu engine=ẹ̀rọ
  road@transport+places=ọ̀nà street@transport=títì junction@places+transport=ìkòríta
  station@places+transport=gáréèjì

  gold@science=wúrà silver=fàdákà iron@science=irin bronze=idẹ plastic=ike gas@science=gáàsì
  chemical@science=kẹ́míkà battery=bátìrì meter@science=mítà computer@science=kọ̀ǹpútà
  keyboard=kíbọ́ọ̀dù robot=rọ́bọ́ọ̀tì microphone=máíkì camera@science+arts=kámẹ́rà
  photo@science+arts=fọ́tò medicine@science+tales=oògùn

  drum=ìlù talking-drum@arts=dùndún bembe@arts=bẹ̀mbẹ́ gbedu@arts=gbẹ̀du
  shekere@arts=ṣẹ̀kẹ̀rẹ̀ bell=agogo trumpet=kàkàkí violin=gòjé guitar=gìtá piano=dùùrù
  song@arts+christmas26=orin dance@arts=ijó juju@arts=jùjú painting=àwòrán brush=búrọ́ọ̀ṣì ink=yíǹkì
  chalk=ẹfun pencil=lẹ́ẹ̀dì pen@arts=kálámù book@arts=ìwé masquerade@arts+tales=eégún

  ball@sport=bọ́ọ̀lù goal@sport=góòlù whistle@sport+arts=fèrè ayo@sport=ayò board@sport+tales=ọpọ́n
  ludo@sport=lúdò wrestling@sport=ìjàkadì exercise@sport=ìdárayá athlete=asáré arrow=ọfà
  competition@sport=ìdíje referee@sport+jobs=rẹ́fírì medal@sport=mẹ́dàlì flag=àsíá net@sport=àwọ̀n
  doll@sport+christmas26=ọmọlangidi party@sport+christmas26=àríyá gift@christmas26+sport=ẹ̀bùn

  king@tales=ọba queen@tales=ayaba prince=àrẹ̀mọ hero@tales=akọni magic@tales=idán club@tales=kùmọ̀
  gun@tales=ìbọn witch=àjẹ́ fairy=iwin demon@tales=àǹjọ̀nú spirit-child@tales=àbíkú giant=òmìrán
  dwarf=àràrá forest-spirit@tales=àrọ̀nì deity@tales=òrìṣà sacrifice@tales=ẹbọ folktale@tales=àlọ́
  story@tales=ìtàn twins@tales=ìbejì angel=áńgẹ́lì

  bride=ìyàwó

  christmas@christmas26=kérésìmesì calendar@christmas26=kàlẹ́ńdà
  prayer@christmas26=àdúrà thanksgiving@christmas26=ìdúpẹ́
`);
