// SPDX-License-Identifier: AGPL-3.0-only
//
// The French list, translated from the English one (D-27). Singular and without an article,
// unless a word is used only in the plural (échecs, ciseaux); a card with a hyphen is left out.
// The entries are explained in `translated.ts`.

import { translated } from './translated.ts';

export const LIST_FR = translated(`
  canyon=canyon cave=grotte clay=argile cliff=falaise cloud=nuage coal=charbon comet=comète
  compass=boussole continent=continent crater=cratère flood=inondation fog=brouillard
  forest=forêt galaxy=galaxie glacier=glacier globe=globe hill=colline iceberg=iceberg lake=lac
  lava=lave lightning@earth+food=éclair map=carte meteor=météore moon=lune mountain=montagne
  mud=boue ocean=océan planet=planète pond=étang puddle=flaque reef=récif sky=ciel snow=neige
  stone=pierre storm=tempête swamp=marais thunder=tonnerre tornado=tornade valley=vallée
  volcano=volcan waterfall=cascade star=étoile sun@earth=soleil

  almond=amande bamboo=bambou bean=haricot branch=branche cabbage=chou cactus=cactus
  carrot=carotte cherry=cerise cotton=coton cucumber=concombre flower=fleur garden=jardin
  ginger=gingembre grape=raisin grass=herbe greenhouse=serre leaf=feuille lemon=citron
  mango=mangue moss@plants+food=mousse mushroom=champignon olive=olive onion=oignon
  orchid=orchidée peach@food+plants+sport=pêche peanut=cacahuète potato=patate
  pumpkin=citrouille root=racine rose=rose seed=graine strawberry=fraise tree=arbre
  trunk@plants=tronc tulip=tulipe vanilla=vanille vineyard=vignoble walnut=noix
  watermelon=pastèque wood=bois palm-tree@plants=palmier

  aquarium=aquarium beaver=castor bee=abeille bird=oiseau bull=taureau butterfly=papillon
  cage=cage camel=chameau chicken=poulet crab=crabe crocodile=crocodile deer=cerf
  dinosaur=dinosaure dolphin=dauphin eagle=aigle egg=œuf elephant=éléphant feather=plume
  fox=renard frog=grenouille giraffe=girafe goat=chèvre goose=oie gorilla=gorille
  hamster=hamster hedgehog=hérisson horse=cheval jellyfish=méduse kangaroo=kangourou
  leopard=léopard lion=lion lizard=lézard lobster=homard mammoth=mammouth monkey=singe
  mosquito=moustique mouse=souris nest=nid octopus=pieuvre owl=hibou oyster=huître panda=panda
  parrot=perroquet paw=patte peacock=paon penguin=pingouin pig=cochon puppy=chiot rabbit=lapin
  rooster=coq salmon=saumon scorpion=scorpion seal=phoque shark=requin sheep=mouton
  shrimp=crevette snail=escargot snake=serpent spider=araignée squirrel=écureuil swan=cygne
  tail=queue tiger=tigre turkey@animals+food+christmas26=dinde turtle=tortue wasp=guêpe
  whale=baleine wing=aile wolf=loup zebra=zèbre zoo=zoo

  apple=pomme banana=banane bread=pain cake=gâteau candy=bonbon champagne=champagne
  cheese=fromage chocolate=chocolat cookie=biscuit donut=beignet hamburger=hamburger honey=miel
  jam=confiture juice=jus ketchup=ketchup menu=menu milk=lait mustard=moutarde pepper=poivre
  pizza=pizza popcorn=popcorn rice=riz salad=salade salt=sel sandwich=sandwich sausage=saucisse
  soup=soupe spaghetti=spaghetti sugar=sucre tea=thé waffle=gaufre wine=vin yogurt=yaourt
  bread-slice@food=tartine pastry-shop@food+places=pâtisserie

  apron=tablier balcony=balcon barrel=tonneau basket=panier bench=banc blanket=couverture
  bottle=bouteille broom=balai brush@home=brosse candle=bougie carpet=tapis ceiling=plafond
  chair=chaise chandelier=lustre chimney=cheminée clock=horloge cradle=berceau curtain=rideau
  drawer=tiroir fence=clôture fridge=frigo hammer=marteau hammock=hamac iron=fer jar=bocal
  kettle=bouilloire kitchen=cuisine knife=couteau ladder=échelle lamp=lampe lantern=lanterne
  mattress=matelas mirror=miroir napkin=serviette needle=aiguille oven=four pillow=oreiller
  pipe=tuyau roof=toit scissors=ciseaux shelf=étagère shovel=pelle shower=douche soap=savon
  sponge=éponge spoon=cuillère stairs=escalier telephone=téléphone tile=tuile toilet=toilettes
  torch=torche tray@home+earth=plateau umbrella=parapluie vase=vase wardrobe=armoire
  window=fenêtre

  ankle=cheville beard=barbe belt=ceinture bracelet=bracelet button=bouton chin=menton
  coat=manteau costume=déguisement crown=couronne diamond=diamant dress=robe elbow=coude
  emerald=émeraude eyebrow=sourcil finger=doigt fist=poing forehead=front glove=gant hat=chapeau
  helmet=casque knee=genou leather=cuir leg=jambe lung=poumon mask=masque mouth=bouche
  muscle=muscle mustache=moustache necklace=collier nose=nez pearl=perle perfume=parfum
  pocket=poche razor=rasoir ribbon=ruban scarf=foulard shirt=chemise shoe=chaussure
  shoulder=épaule skeleton=squelette skull=crâne sock=chaussette stomach=estomac sweater=pull
  tattoo=tatouage throat@body+earth=gorge thumb=pouce tongue=langue tooth=dent uniform=uniforme
  veil@body+transport=voile wool=laine bag@body=sac

  artist=artiste astronaut=astronaute athlete=athlète barber=coiffeur boxer=boxeur clown=clown
  cowboy=cowboy detective=détective driver=chauffeur farmer=agriculteur gladiator=gladiateur
  hunter=chasseur lawyer@jobs+food=avocat nurse=infirmière pilot=pilote pirate=pirate
  plumber=plombier poet=poète priest=prêtre sailor=marin scientist=scientifique sheriff=shérif
  singer=chanteur soldier=soldat spy=espion surgeon=chirurgien thief=voleur waiter=serveur
  doctor@jobs=médecin firefighter@jobs=pompier police-officer@jobs=policier
  mail-carrier@jobs=facteur vet@jobs=vétérinaire cook@jobs=cuisinier

  airport=aéroport altar=autel arch=arche bridge=pont camp=campement castle=château dome=dôme
  elevator=ascenseur factory=usine fountain=fontaine gate=portail
  lighthouse@places+transport=phare monastery=monastère mosque=mosquée museum=musée
  palace=palais prison=prison pyramid=pyramide restaurant=restaurant sauna=sauna stadium=stade
  temple=temple tent=tente tomb=tombeau tower=tour tunnel=tunnel windmill=moulin
  stable@places=écurie

  airplane=avion ambulance=ambulance anchor=ancre bicycle=vélo boat=bateau bus=bus canoe=canoë
  engine=moteur helicopter=hélicoptère motorcycle=moto parachute=parachute propeller=hélice
  rocket=fusée skateboard=skate tank=tank taxi=taxi tractor=tracteur truck=camion wagon=wagon
  wheel=roue car@transport=voiture train@transport=train ship@transport=navire
  station@transport+places=gare hot-air-balloon@transport+sport=montgolfière

  antenna=antenne battery=pile bronze=bronze circle=cercle copper=cuivre crystal=cristal
  cube=cube keyboard=clavier lens@science+food=lentille magnet=aimant metal=métal
  microscope=microscope pendulum@science+home=pendule plastic=plastique robot=robot
  satellite=satellite silver=argent spiral=spirale square=carré telescope=télescope
  triangle=triangle

  bell=cloche chalk=craie drum=tambour flute=flûte guitar=guitare harp=harpe ink=encre
  marble=marbre microphone=microphone mosaic=mosaïque orchestra=orchestre painting=peinture
  pencil=crayon piano=piano saxophone=saxophone statue=statue trumpet=trompette violin=violon
  paintbrush@arts=pinceau accordion@arts=accordéon dance@arts=danse song@arts=chanson
  circus@arts+places=cirque cinema@arts+places=cinéma

  arrow=flèche balloon=ballon chess=échecs doll=poupée flag=drapeau prize=prix
  puppet=marionnette ski=ski target=cible trampoline=trampoline trophy=trophée
  swing@sport+places=balançoire spinning-top@sport=toupie medal@sport=médaille
  racket@sport=raquette sled@sport+transport=luge pool@sport+places=piscine

  angel=ange cannon=canon dragon=dragon dwarf=nain fairy=fée ghost=fantôme giant=géant
  maze=labyrinthe mermaid=sirène mummy=momie ninja=ninja prince=prince shield=bouclier
  sword=épée throne=trône treasure=trésor unicorn=licorne vampire=vampire witch=sorcière
  wizard=magicien zombie=zombie carriage@tales+transport=carrosse queen@tales=reine
  wand@tales+food=baguette cauldron@tales=chaudron

  ash=cendre brick=brique bride=mariée bubble=bulle cardboard=carton chain=chaîne cork=bouchon
  crane=grue diary=agenda dust=poussière knot=nœud magazine=magazine newspaper=journal
  parcel=colis powder=poudre smoke=fumée stamp=timbre suitcase=valise

  gift=cadeau sleigh=traîneau garland=guirlande ornament=boule frost=givre icicle=glaçon
  holly=houx cinnamon=cannelle elf=lutin mitten=moufle toy=jouet chestnut=châtaigne
  fir@christmas26+plants=sapin yule-log@christmas26+food=bûche
`);
