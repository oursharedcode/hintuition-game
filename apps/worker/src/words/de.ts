// SPDX-License-Identifier: AGPL-3.0-only
//
// The German list, translated from the English one (D-27). Nouns are written with their capital,
// in the nominative singular. The entries are explained in `translated.ts`.

import { translated } from './translated.ts';

export const LIST_DE = translated(`
  mountain=Berg hill=Hügel canyon=Schlucht cave=Höhle cliff=Klippe crater=Krater volcano=Vulkan
  lava=Lava glacier=Gletscher lake=See pond=Teich puddle=Pfütze swamp=Sumpf mud=Schlamm
  waterfall=Wasserfall ocean=Ozean flood=Flut continent=Kontinent map=Landkarte
  globe=Globus compass=Kompass stone=Stein clay=Ton coal=Kohle sky=Himmel cloud=Wolke fog=Nebel
  snow=Schnee storm=Sturm thunder=Donner lightning=Blitz tornado=Tornado rainbow=Regenbogen
  sunset=Abendrot moon=Mond planet=Planet comet=Komet meteor=Meteor galaxy=Galaxie
  star=Stern

  tree=Baum tree-trunk@plants=Stamm branch=Zweig leaf=Blatt root=Wurzel seed=Samen grass=Gras
  moss=Moos flower=Blume rose=Rose tulip=Tulpe orchid=Orchidee cactus=Kaktus bamboo=Bambus
  mushroom=Pilz forest=Wald wood=Holz garden=Garten greenhouse=Gewächshaus wreath=Kranz
  cotton=Watte wheat=Weizen

  horse=Pferd donkey=Esel bull=Stier goat=Ziege sheep=Schaf pig=Schwein rooster=Hahn
  chicken=Huhn goose=Gans turkey=Pute rabbit=Kaninchen hamster=Hamster mouse=Maus puppy=Welpe
  cat@animals=Katze dog@animals=Hund fox=Fuchs wolf=Wolf deer=Hirsch beaver=Biber
  squirrel=Eichhörnchen hedgehog=Igel lion=Löwe tiger=Tiger leopard=Leopard elephant=Elefant
  trunk@animals=Rüssel giraffe=Giraffe zebra=Zebra camel=Kamel kangaroo=Känguru panda=Panda
  gorilla=Gorilla monkey=Affe crocodile=Krokodil lizard=Eidechse snake=Schlange frog=Frosch
  snail=Schnecke worm=Wurm spider=Spinne scorpion=Skorpion bee=Biene wasp=Wespe mosquito=Mücke
  bird=Vogel eagle=Adler owl=Eule parrot=Papagei peacock=Pfau penguin=Pinguin swan=Schwan
  nest=Nest feather=Feder wing=Flügel paw=Pfote cage=Käfig zoo=Zoo aquarium=Aquarium
  whale=Wal dolphin=Delfin shark=Hai seal=Robbe octopus=Krake jellyfish=Qualle crab=Krabbe
  lobster=Hummer oyster=Auster shrimp=Garnele salmon=Lachs mammoth=Mammut dinosaur=Dinosaurier

  bread=Brot cheese=Käse milk=Milch honey=Honig jam=Marmelade sugar=Zucker salt=Salz
  pepper=Pfeffer mustard=Senf ketchup=Ketchup vinegar=Essig yogurt=Joghurt soup=Suppe
  salad=Salat noodle=Nudel spaghetti=Spaghetti pizza=Pizza hamburger=Hamburger
  sandwich=Sandwich sausage=Wurst toast=Toast cake=Kuchen cookie=Keks donut=Donut candy=Bonbon
  chocolate=Schokolade popcorn=Popcorn tea=Tee juice=Saft wine=Wein champagne=Sekt
  menu=Speisekarte restaurant=Restaurant bakery=Bäckerei picnic=Picknick apple=Apfel
  banana=Banane cherry=Kirsche grape=Traube lemon=Zitrone mango=Mango peach=Pfirsich
  strawberry=Erdbeere watermelon=Wassermelone coconut=Kokosnuss olive=Olive almond=Mandel
  walnut=Walnuss peanut=Erdnuss vanilla=Vanille ginger=Ingwer garlic=Knoblauch onion=Zwiebel
  potato=Kartoffel carrot=Karotte cucumber=Gurke cabbage=Weißkohl pumpkin=Kürbis bean=Bohne

  window=Fenster roof=Dach stairs=Treppe balcony=Balkon fence=Zaun kitchen=Küche oven=Ofen
  kettle@home+tales=Kessel knife=Messer spoon=Löffel jar=Glas bottle=Flasche tray=Tablett
  napkin=Serviette barrel=Fass basket=Korb bucket=Eimer broom=Besen sponge=Schwamm soap=Seife
  shower=Dusche toilet=Toilette tile=Fliese mirror=Spiegel wardrobe=Schrank drawer=Schublade
  shelf=Regal chair=Stuhl bench=Bank carpet=Teppich curtain=Vorhang wallpaper=Tapete
  chandelier=Kronleuchter lamp=Lampe lantern=Laterne candle=Kerze torch=Fackel fireplace=Kamin
  clock=Uhr telephone=Telefon pillow=Kissen blanket=Decke mattress=Matratze cradle=Wiege
  hammock=Hängematte needle=Nadel scissors=Schere hammer=Hammer shovel=Schaufel ladder=Leiter
  pipe=Rohr envelope=Umschlag umbrella=Regenschirm vase=Vase apron=Schürze

  nose=Nase mouth=Mund tongue=Zunge tooth=Zahn chin=Kinn forehead=Stirn eyebrow=Augenbraue
  throat=Hals shoulder=Schulter elbow=Ellbogen finger=Finger thumb=Daumen fist=Faust leg=Bein
  knee=Knie ankle=Knöchel stomach=Bauch lung=Lunge muscle=Muskel bone=Knochen skull=Schädel
  skeleton=Skelett beard=Bart mustache=Schnauzer tattoo=Tattoo hat=Hut helmet=Helm
  glasses=Brille scarf=Schal shirt=Hemd sweater=Pullover dress=Kleid coat=Mantel
  costume=Kostüm uniform=Uniform veil=Schleier belt=Gürtel button=Knopf pocket=Tasche
  sock=Socke boot@body=Stiefel glove=Handschuh backpack=Rucksack wallet=Geldbörse
  ribbon=Schleife necklace=Kette bracelet=Armband pearl=Perle diamond=Diamant emerald=Smaragd
  crown=Krone mask=Maske lipstick=Lippenstift perfume=Parfüm razor=Rasierer leather=Leder
  wool=Wolle

  farmer=Bauer hunter=Jäger butcher=Metzger barber=Friseur waiter=Kellner plumber=Klempner
  nurse=Pfleger surgeon=Chirurg doctor@jobs=Arzt cook@jobs=Koch teacher@jobs=Lehrer
  police-officer@jobs=Polizist lawyer=Anwalt detective=Detektiv sheriff=Sheriff cowboy=Cowboy
  soldier=Soldat spy=Spion thief=Dieb priest=Priester scientist=Forscher astronaut=Astronaut
  artist=Maler poet=Dichter singer=Sänger clown=Clown athlete=Sportler boxer=Boxer

  airport=Flugplatz harbor=Hafen bridge=Brücke tunnel=Tunnel gate=Pforte castle=Schloss
  palace=Palast tomb=Grab pyramid=Pyramide temple=Tempel mosque=Moschee monastery=Kloster
  altar=Altar dome=Kuppel museum=Museum theatre@arts+places=Theater cinema@arts+places=Kino
  circus@arts+places=Zirkus station@places+transport=Bahnhof factory=Fabrik prison=Gefängnis
  barn=Scheune windmill=Windmühle lighthouse=Leuchtturm fountain=Brunnen playground=Spielplatz
  stadium=Stadion sauna=Sauna camp=Camping tent=Zelt elevator=Lift

  car@transport=Auto taxi=Taxi truck=Lastwagen ambulance=Krankenwagen tractor=Traktor
  tank=Panzer motorcycle=Motorrad bicycle=Fahrrad skateboard=Skateboard tire@transport=Reifen
  traffic-light@transport=Ampel driver=Fahrer train@transport=Zug
  locomotive@transport=Lokomotive wagon=Waggon airplane=Flugzeug helicopter=Hubschrauber
  propeller=Propeller pilot=Pilot rocket=Rakete parachute=Fallschirm boat=Boot
  ship@transport=Schiff canoe=Kanu anchor=Anker mast=Mast captain@jobs+transport=Kapitän
  saddle=Sattel chariot=Streitwagen carriage@transport+tales=Kutsche
  sleigh@sport+transport+christmas26=Schlitten

  microscope=Mikroskop telescope=Teleskop lens=Linse magnet=Magnet battery=Batterie
  antenna=Antenne satellite=Satellit robot=Roboter keyboard=Tastatur microphone=Mikrofon
  pendulum=Pendel crystal=Kristall metal=Metall iron@science=Eisen copper=Kupfer silver=Silber
  bronze=Bronze plastic=Plastik circle=Kreis square=Quadrat triangle=Dreieck spiral=Spirale

  painting=Gemälde brush=Pinsel pencil=Bleistift chalk=Kreide ink=Tinte statue=Statue
  marble=Marmor mosaic=Mosaik puppet=Marionette orchestra=Orchester piano=Klavier violin=Geige
  cello=Cello guitar=Gitarre harp=Harfe flute=Flöte trumpet=Trompete saxophone=Saxofon
  drum=Trommel bell=Glocke song@arts=Lied book@arts=Buch

  chess=Schach dice@sport+science=Würfel doll=Puppe balloon=Ballon flag=Fahne
  target=Zielscheibe prize=Preis trophy=Pokal medal@sport=Medaille whistle@sport=Pfeife
  net@sport=Netz ski=Ski trampoline=Trampolin swing@sport=Schaukel maze=Labyrinth arrow=Pfeil

  king@tales=König prince=Prinz knight=Ritter sword=Schwert shield=Schild throne=Thron
  treasure=Schatz chest@home+tales=Truhe cannon=Kanone pirate=Pirat gladiator=Gladiator
  ninja=Ninja dragon=Drache unicorn=Einhorn mermaid=Meerjungfrau fairy=Fee angel=Engel
  witch=Hexe wizard=Zauberer magic-wand@tales=Zauberstab dwarf=Zwerg giant=Riese
  goblin@tales=Kobold ghost=Geist vampire=Vampir mummy=Mumie zombie=Zombie

  bride=Braut bubble=Blase cardboard=Pappe cork=Korken dust=Staub hole=Loch knot=Knoten
  magazine=Magazin newspaper=Zeitung parcel=Paket powder=Pulver smoke=Rauch stamp=Briefmarke
  suitcase=Koffer tourist=Tourist

  gift=Geschenk garland=Girlande ornament=Kugel frost=Frost icicle=Eiszapfen
  mistletoe=Mistel holly=Stechpalme nutcracker=Nussknacker cinnamon=Zimt elf=Wichtel
  toy=Spielzeug tinsel=Lametta chestnut=Kastanie fir@christmas26+plants=Tanne
  stollen@christmas26+food=Stollen
`);
