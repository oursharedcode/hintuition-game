// SPDX-License-Identifier: AGPL-3.0-only
//
// The Italian list, translated from the English one (D-27). Singular and without the article,
// except where Italian names the thing in the plural (baffi, forbici, occhiali, scacchi,
// spaghetti). The entries are explained in `translated.ts`.

import { translated } from './translated.ts';

export const LIST_IT = translated(`
  mountain=montagna hill=collina valley=valle volcano=vulcano crater=cratere canyon=canyon
  cave=grotta cliff=scogliera glacier=ghiacciaio iceberg=iceberg lake=lago pond=stagno
  puddle=pozzanghera swamp=palude waterfall=cascata ocean=oceano coral@earth=corallo
  continent=continente stone=pietra clay=argilla coal=carbone mud=fango lava=lava cloud=nuvola
  fog=nebbia storm=tempesta thunder=tuono lightning=fulmine tornado=tornado flood=alluvione
  rainbow=arcobaleno snow=neve sky=cielo sunset=tramonto moon=luna planet=pianeta comet=cometa
  meteor=meteora galaxy=galassia globe=mappamondo map=cartina compass=bussola forest=foresta

  tree=albero trunk@plants=tronco leaf=foglia root=radice seed=seme flower=fiore rose=rosa
  tulip=tulipano orchid=orchidea cactus=cactus bamboo=bambù moss=muschio grass=erba wood=legno
  wreath=ghirlanda garden=giardino greenhouse=serra vineyard=vigneto wheat=grano cotton=cotone
  basil@plants+food=basilico

  apple=mela banana=banana cherry=ciliegia grape=uva lemon=limone mango=mango peach=pesca
  strawberry=fragola watermelon=anguria pineapple@plants+food=ananas olive=oliva almond=mandorla
  walnut=noce peanut=arachide bean=fagiolo cabbage=cavolo carrot=carota cucumber=cetriolo
  onion=cipolla potato=patata pumpkin=zucca mushroom=fungo ginger=zenzero vanilla=vaniglia
  bread=pane cheese=formaggio egg=uovo milk=latte honey=miele jam=marmellata sugar=zucchero
  salt=sale pepper=pepe vinegar=aceto ketchup=ketchup rice=riso soup=zuppa salad=insalata
  pasta@food=pasta spaghetti=spaghetti pizza=pizza sandwich=panino hamburger=hamburger
  sausage=salsiccia toast=toast cake=torta cookie=biscotto chocolate=cioccolato candy=caramella
  donut=ciambella waffle=cialda popcorn=popcorn yogurt=yogurt juice=succo wine=vino
  champagne=spumante menu=menù picnic=picnic restaurant=ristorante bakery=panificio

  horse=cavallo donkey=asino bull=toro pig=maiale sheep=pecora goat=capra rabbit=coniglio
  mouse=topo hamster=criceto puppy=cucciolo chicken=pollo turkey=tacchino duck@animals=anatra
  peacock=pavone parrot=pappagallo owl=gufo eagle=aquila swan=cigno penguin=pinguino bird=uccello
  nest=nido feather=piuma paw=zampa tail=coda fox=volpe wolf=lupo deer=cervo
  squirrel=scoiattolo hedgehog=riccio lion=leone tiger=tigre leopard=leopardo elephant=elefante
  giraffe=giraffa zebra=zebra camel=cammello kangaroo=canguro gorilla=gorilla monkey=scimmia
  panda=panda mammoth=mammut dinosaur=dinosauro crocodile=coccodrillo lizard=lucertola
  snake=serpente turtle=tartaruga frog=rana dolphin=delfino whale=balena shark=squalo seal=foca
  octopus=polpo jellyfish=medusa crab=granchio lobster=aragosta shrimp=gambero oyster=ostrica
  salmon=salmone snail=lumaca worm=verme spider=ragno scorpion=scorpione bee=ape wasp=vespa
  butterfly=farfalla mosquito=zanzara cage=gabbia zoo=zoo aquarium=acquario saddle=sella

  chair=sedia bench=panchina wardrobe=armadio drawer=cassetto shelf=mensola mattress=materasso
  pillow=cuscino blanket=coperta cradle=culla hammock=amaca carpet=tappeto mirror=specchio
  window=finestra balcony=balcone roof=tetto ceiling=soffitto tile=piastrella fireplace=camino
  fence=recinto ladder=scala lamp=lampada candle=candela lantern=lanterna torch=torcia
  clock=orologio telephone=telefono kitchen=cucina oven=forno fridge=frigo kettle=bollitore
  teapot@home=teiera knife=coltello spoon=cucchiaio tray=vassoio napkin=tovagliolo jar=barattolo
  bottle=bottiglia vase=vaso basket=cesto bucket=secchio barrel=botte broom=scopa
  brush@home=spazzola sponge=spugna soap=sapone shower=doccia toilet=gabinetto pipe=tubo
  iron=ferro hammer=martello shovel=vanga scissors=forbici umbrella=ombrello apron=grembiule
  envelope=busta

  finger=dito thumb=pollice fist=pugno elbow=gomito shoulder=spalla knee=ginocchio ankle=caviglia
  leg=gamba nose=naso mouth=bocca tongue=lingua tooth=dente chin=mento forehead=fronte
  eyebrow=sopracciglio neck@body=collo beard=barba mustache=baffi skull=teschio
  skeleton=scheletro bone=osso muscle=muscolo lung=polmone stomach=pancia tattoo=tatuaggio
  shirt=camicia sweater=maglione coat=cappotto dress=vestito scarf=sciarpa hat=cappello
  glove=guanto sock=calzino shoe=scarpa belt=cintura button=bottone zipper=cerniera
  pocket=tasca wallet=portafoglio backpack=zaino glasses=occhiali necklace=collana
  bracelet=bracciale pearl=perla diamond=diamante emerald=smeraldo lipstick=rossetto
  perfume=profumo razor=rasoio mask=maschera costume=costume uniform=divisa veil=velo
  ribbon=nastro leather=cuoio helmet=casco

  artist=artista astronaut=astronauta athlete=atleta barber=barbiere boxer=pugile
  butcher=macellaio clown=pagliaccio cowboy=cowboy dentist=dentista detective=detective
  driver=autista farmer=contadino firefighter@jobs=pompiere gladiator=gladiatore
  hunter=cacciatore lawyer=avvocato nurse=infermiere pilot=pilota pirate=pirata plumber=idraulico
  poet=poeta priest=prete sailor=marinaio scientist=scienziato sheriff=sceriffo singer=cantante
  soldier=soldato spy=spia surgeon=chirurgo thief=ladro waiter=cameriere

  palace=palazzo tower=torre bridge=ponte tunnel=galleria gate=cancello fountain=fontana
  museum=museo temple=tempio mosque=moschea monastery=monastero altar=altare dome=cupola
  pyramid=piramide tomb=tomba prison=prigione factory=fabbrica barn=fienile windmill=mulino
  lighthouse=faro airport=aeroporto pier@places+transport=molo stadium=stadio
  swing@places+sport=altalena camp=campeggio tent=tenda elevator=ascensore sauna=sauna

  airplane=aereo helicopter=elicottero rocket=razzo submarine=sottomarino boat=barca canoe=canoa
  anchor=ancora sail@transport=vela propeller=elica bicycle=bicicletta motorcycle=motocicletta
  skateboard=skateboard bus=autobus taxi=taxi truck=camion tractor=trattore ambulance=ambulanza
  wagon=vagone carriage@transport+tales=carrozza gondola@transport=gondola wheel=ruota
  engine=motore parachute=paracadute

  robot=robot battery=batteria magnet=calamita antenna=antenna microphone=microfono
  keyboard=tastiera microscope=microscopio telescope=telescopio satellite=satellite lens=lente
  pendulum=pendolo crystal=cristallo metal=metallo bronze=bronzo silver=argento plastic=plastica
  circle=cerchio square=quadrato triangle=triangolo cube=cubo spiral=spirale

  guitar=chitarra violin=violino cello=violoncello flute=flauto trumpet=tromba
  saxophone=sassofono drum=tamburo piano=pianoforte bell=campana orchestra=orchestra
  mandolin@arts=mandolino accordion@arts=fisarmonica painting=quadro paintbrush@arts=pennello
  statue=statua mosaic=mosaico marble=marmo chalk=gesso ink=inchiostro pencil=matita
  puppet=burattino curtain@arts=sipario

  arrow=freccia target=bersaglio trophy=trofeo prize=premio flag=bandiera kite=aquilone
  balloon=palloncino trampoline=trampolino chess=scacchi dice=dado doll=bambola maze=labirinto
  sleigh@sport+transport+christmas26=slitta

  castle=castello knight=cavaliere sword=spada shield=scudo cannon=cannone crown=corona
  throne=trono prince=principe dragon=drago wizard=mago witch=strega fairy=fata mermaid=sirena
  unicorn=unicorno giant=gigante dwarf=nano ghost=fantasma vampire=vampiro zombie=zombie
  mummy=mummia angel=angelo ninja=ninja treasure=tesoro

  ash=cenere brick=mattone bride=sposa bubble=bolla cardboard=cartone chain=catena cork=tappo
  crane=gru diary=diario dust=polvere hole=buco knot=nodo magazine=rivista newspaper=giornale
  parcel=pacco stamp=francobollo suitcase=valigia tourist=turista

  star=stella gift=regalo ornament=pallina frost=brina icicle=ghiacciolo
  mistletoe=vischio holly=agrifoglio cinnamon=cannella elf=elfo mitten=manopola toy=giocattolo
  chestnut=castagna fir@christmas26+plants=abete nougat@christmas26+food=torrone
`);
