// SPDX-License-Identifier: AGPL-3.0-only
//
// The Indonesian list, translated from the English one (D-27). Spelling as in KBBI, and a doubled
// word keeps its hyphen (kupu-kupu). The entries are explained in `translated.ts`.

import { translated } from './translated.ts';

export const LIST_ID = translated(`
  mountain=gunung hill=bukit valley=lembah cliff=tebing canyon=ngarai cave=gua crater=kawah
  lava=lava lake=danau pond=kolam puddle=genangan swamp=rawa ocean=samudra reef=karang
  continent=benua island@earth=pulau sand@earth=pasir stone=batu mud=lumpur forest=hutan
  flood=banjir fog=kabut cloud=awan sky=langit rainbow=pelangi snow=salju storm=badai
  lightning=kilat thunder=guntur tornado=tornado sunset=senja sun@earth+science=matahari moon=bulan
  star=bintang planet=planet comet=komet meteor=meteor galaxy=galaksi map=peta
  compass=kompas

  tree=pohon wood=kayu branch=dahan leaf=daun root=akar seed=biji grass=rumput moss=lumut
  flower=bunga rose=mawar orchid=anggrek tulip=tulip jasmine@plants=melati cactus=kaktus
  bamboo=bambu cotton=kapas garden=kebun paddy@plants=padi wheat=gandum mushroom=jamur
  coconut=kelapa mango=mangga cherry=ceri grape=anggur lemon=lemon peach=persik strawberry=stroberi
  watermelon=semangka olive=zaitun peanut=kacang walnut=kenari bean=buncis cabbage=kubis
  carrot=wortel cucumber=mentimun potato=kentang pumpkin=labu onion=bawang ginger=jahe
  vanilla=vanili

  cat@animals=kucing dog@animals=anjing cow@animals=sapi horse=kuda donkey=keledai bull=banteng
  goat=kambing sheep=domba pig=babi rabbit=kelinci mouse=tikus hamster=hamster squirrel=tupai
  hedgehog=landak fox=rubah wolf=serigala deer@animals+christmas26=rusa lion=singa tiger=harimau
  elephant=gajah trunk@animals=belalai giraffe=jerapah zebra=zebra camel=unta kangaroo=kanguru gorilla=gorila
  monkey=monyet panda=panda horn@animals=tanduk tail=ekor saddle=pelana dinosaur=dinosaurus
  bird=burung crane@animals=bangau parrot=kakatua peacock=merak penguin=penguin swan=angsa
  turkey=kalkun chicken=ayam rooster=jago egg=telur nest=sarang feather=bulu wing=sayap cage=sangkar
  crocodile=buaya lizard=kadal snake=ular turtle=kura-kura frog=katak whale=paus dolphin=lumba-lumba
  shark=hiu salmon=salmon octopus=gurita jellyfish=ubur-ubur crab=kepiting lobster=lobster
  shrimp=udang oyster=tiram aquarium=akuarium bee=lebah wasp=tawon mosquito=nyamuk
  butterfly=kupu-kupu spider=laba-laba scorpion=kalajengking snail=siput worm=cacing

  rice=nasi bread=roti noodle=bakmi soup=sup salad=salad pizza=piza hamburger=hamburger
  spaghetti=spageti sausage=sosis meatball@food=bakso tempeh@food=tempe tofu@food=tahu
  cracker@food=kerupuk chili-sauce@food=sambal soy-sauce@food=kecap salt=garam sugar=gula
  pepper=lada vinegar=cuka honey=madu jam=selai cheese=keju milk=susu tea=teh coffee@food=kopi
  juice=jus apple=apel banana=pisang cake=kue cookie=biskuit donut=donat candy=permen
  chocolate=cokelat menu=menu restaurant=restoran picnic=piknik

  house@places+home=rumah door@home=pintu window=jendela roof=atap ceiling=plafon balcony=balkon
  stairs=tangga fence=pagar chimney=cerobong kitchen=dapur stove@home=kompor oven=oven fridge=kulkas
  kettle=teko spoon=sendok knife=pisau tray=nampan napkin=serbet apron=celemek bottle=botol jar=guci
  barrel=tong bucket=ember basket=keranjang chair=kursi bench=bangku wardrobe=lemari drawer=laci
  mirror=cermin clock=jam lamp=lampu lantern=lentera candle=lilin torch=obor vase=vas carpet=karpet
  curtain=tirai tile=ubin pillow=bantal blanket=selimut mattress=kasur shower=pancuran soap=sabun
  sponge=spons toilet=toilet broom=sapu brush@home=sikat clothes-iron@home=setrika needle=jarum
  scissors=gunting hammer=palu shovel=sekop pipe=pipa key@home=kunci envelope=amplop
  telephone=telepon umbrella=payung

  head@body=kepala forehead=dahi eyebrow=alis nose=hidung mouth=mulut tongue=lidah tooth=gigi
  chin=dagu beard=janggut mustache=kumis throat=tenggorokan shoulder=bahu elbow=siku
  hand@body=tangan finger=jari thumb=jempol knee=lutut leg=kaki heel@body=tumit lung=paru-paru
  stomach=perut muscle=otot bone=tulang skeleton=kerangka skull=tengkorak hat=topi helmet=helm
  glasses=kacamata scarf=syal shirt=kemeja sweater=sweter coat=mantel dress=gaun uniform=seragam
  costume=kostum mask=topeng veil=kerudung belt=sabuk button=kancing pocket=saku shoe=sepatu
  backpack=ransel wallet=dompet crown=mahkota necklace=kalung bracelet=gelang pearl=mutiara
  diamond=berlian emerald=zamrud ribbon=pita lipstick=lipstik perfume=parfum razor=silet tattoo=tato
  leather=kulit wool=wol

  doctor@jobs=dokter nurse=suster police@jobs=polisi soldier=tentara farmer=petani
  fisherman@jobs=nelayan hunter=pemburu butcher=jagal chef@jobs=koki waiter=pelayan driver=sopir
  pilot=pilot sailor=pelaut astronaut=astronaut scientist=ilmuwan lawyer=pengacara spy=mata-mata
  detective=detektif thief=pencuri pirate=perompak priest=pendeta artist=seniman poet=penyair
  singer=penyanyi dancer@jobs+arts=penari magician@jobs+arts=pesulap clown=badut cowboy=koboi
  athlete=atlet boxer=petinju referee@jobs+sport=wasit flight-attendant@jobs+transport=pramugari

  school@places=sekolah market@places=pasar food-stall@places+food=warung
  rice-field@places+plants=sawah barn=lumbung windmill=kincir factory=pabrik prison=penjara
  museum=museum stadium=stadion sauna=sauna airport=bandara harbor=dermaga lighthouse=mercusuar
  bridge=jembatan tunnel=terowongan elevator=lift tower=menara gate=gerbang arch=gapura dome=kubah
  palace=istana castle=benteng mosque=masjid temple=candi monastery=biara altar=altar tomb=makam
  pyramid=piramida camp=kemah tent=tenda

  car@transport=mobil bus=bus truck=truk taxi=taksi ambulance=ambulans tractor=traktor tank=tank
  motorcycle=motor motorcycle-taxi@transport=ojek pedicab@transport=becak bicycle=sepeda
  horse-cart@transport=delman wagon=gerobak chariot=kereta wheel=roda engine=mesin
  ship@transport=kapal boat=perahu canoe=kano raft@transport=rakit anchor=jangkar mast=tiang
  airplane=pesawat helicopter=helikopter parachute=parasut rocket=roket

  robot=robot battery=baterai magnet=magnet antenna=antena satellite=satelit telescope=teleskop
  microscope=mikroskop lens=lensa microphone=mikrofon pendulum=bandul crystal=kristal metal=logam
  iron@science=besi copper=tembaga bronze=perunggu silver=perak gold@science=emas plastic=plastik
  circle=lingkaran square=persegi triangle=segitiga spiral=spiral

  painting=lukisan paintbrush@arts=kuas pencil=pensil ink=tinta chalk=kapur statue=patung
  marble=marmer mosaic=mosaik batik@arts+body=batik puppet@arts+tales=wayang song@arts=lagu
  orchestra=orkestra gamelan@arts=gamelan angklung@arts=angklung gong@arts=gong drum=gendang
  bell=lonceng flute=seruling guitar=gitar violin=biola piano=piano harp=harpa
  trumpet@arts+christmas26=terompet saxophone=saksofon kris@arts+tales=keris

  ball@sport=bola racket@sport=raket trophy=piala prize=hadiah target=sasaran arrow=panah
  chess=catur dice=dadu marbles@sport=kelereng spinning-top@sport=gasing kite=layangan balloon=balon
  doll=boneka swing@sport=ayunan trampoline=trampolin maze=labirin ski=ski flag=bendera

  king@tales=raja queen@tales=ratu prince=pangeran princess@tales=putri knight=kesatria
  throne=takhta sword=pedang shield=tameng cannon=meriam treasure=harta dragon=naga giant=raksasa
  dwarf=kurcaci fairy=peri nymph@tales=bidadari angel=malaikat mermaid=duyung witch=penyihir
  ghost=hantu vampire=vampir mummy=mumi zombie=zombi ninja=ninja mouse-deer@animals+tales=kancil

  bride=pengantin suitcase=koper tourist=turis parcel=paket stamp=prangko newspaper=koran
  magazine=majalah cardboard=kardus chain=rantai knot=simpul hole=lubang bubble=gelembung smoke=asap
  dust=debu powder=bedak

  gift=kado ornament=hiasan toy=mainan fir@christmas26+plants=cemara
  pineapple-tart@christmas26+food=nastar cheese-stick@christmas26+food=kastengel
  firecracker@christmas26=petasan
`);
