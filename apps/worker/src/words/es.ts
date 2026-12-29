// SPDX-License-Identifier: AGPL-3.0-only
//
// The Spanish list, translated from the English one (D-27). Spain (es-es) and Latin America
// (es-419) share it, so it has only words known in both. Singular, with no article, but for
// a word used in the plural (fideos). The entries are explained in `translated.ts`.

import { translated } from './translated.ts';

export const LIST_ES = translated(`
  mountain=montaña volcano=volcán waterfall=cascada cave=cueva cliff=acantilado stone=piedra
  glacier=glaciar rainbow=arcoíris cloud=nube lightning=rayo thunder=trueno storm=tormenta
  fog=niebla snow=nieve moon=luna planet=planeta comet=cometa meteor=meteorito galaxy=galaxia
  sky=cielo sunset=atardecer lake=lago puddle=charco ocean=océano reef=arrecife
  iceberg=iceberg valley=valle hill=colina crater=cráter lava=lava flood=inundación mud=barro
  clay=arcilla coal=carbón continent=continente map=mapa compass=brújula tornado=tornado
  star=estrella island@earth=isla beach@earth+places=playa rain@earth=lluvia
  desert@earth=desierto jungle@earth+plants=selva

  tree=árbol forest=bosque leaf=hoja branch=rama root=raíz trunk@plants=tronco seed=semilla
  flower=flor rose=rosa tulip=tulipán orchid=orquídea cactus=cactus bamboo=bambú moss=musgo
  grass=césped garden=jardín greenhouse=invernadero vineyard=viñedo wood=madera
  wreath=guirnalda cotton=algodón wheat=trigo sunflower@plants=girasol

  almond=almendra bean=frijol cabbage=repollo carrot=zanahoria cherry=cereza coconut=coco
  cucumber=pepino garlic=ajo ginger=jengibre grape=uva lemon=limón mango=mango
  mushroom=champiñón olive=aceituna onion=cebolla pumpkin=calabaza vanilla=vainilla walnut=nuez
  watermelon=sandía tomato@food+plants=tomate corn@food+plants=maíz

  apple=manzana bread=pan cake=pastel candy=caramelo cheese=queso chicken=pollo
  chocolate=chocolate cookie=galleta egg=huevo hamburger=hamburguesa honey=miel jam=mermelada
  lobster=langosta menu=menú milk=leche mustard=mostaza noodle=fideos oyster=ostra
  pepper=pimienta picnic=pícnic pizza=pizza restaurant=restaurante rice=arroz salad=ensalada
  salmon=salmón sandwich=sándwich sausage=salchicha soup=sopa spaghetti=espagueti sugar=azúcar
  toast=tostada turkey=pavo vinegar=vinagre wine=vino ice-cream@food=helado coffee@food=café
  meat@food=carne

  dog@animals=perro cat@animals=gato cow@animals=vaca horse=caballo bull=toro pig=cerdo
  sheep=oveja goat=cabra donkey=burro rabbit=conejo mouse=ratón hamster=hámster puppy=cachorro
  rooster=gallo goose=ganso bird=pájaro eagle=águila owl=búho parrot=loro swan=cisne
  penguin=pingüino feather=pluma nest=nido wolf=lobo fox=zorro bear@animals=oso deer=ciervo
  squirrel=ardilla beaver=castor hedgehog=erizo lion=león tiger=tigre leopard=leopardo
  elephant=elefante giraffe=jirafa zebra=cebra camel=camello kangaroo=canguro gorilla=gorila
  monkey=mono panda=panda mammoth=mamut dinosaur=dinosaurio crocodile=cocodrilo lizard=lagarto
  snake=serpiente turtle=tortuga frog=rana fish@animals=pez shark=tiburón whale=ballena
  dolphin=delfín seal=foca octopus=pulpo jellyfish=medusa crab=cangrejo bee=abeja wasp=avispa
  butterfly=mariposa mosquito=mosquito spider=araña scorpion=escorpión snail=caracol
  worm=gusano paw=pata cage=jaula

  table@home=mesa chair=silla bed@home=cama door@home=puerta key@home=llave window=ventana
  balcony=balcón ceiling=techo chimney=chimenea stairs=escalera kitchen=cocina oven=horno
  kettle=tetera knife=cuchillo spoon=cuchara jar=frasco bottle=botella tray=bandeja
  napkin=servilleta apron=delantal clock=reloj lamp=lámpara candle=vela lantern=linterna
  torch=antorcha mirror=espejo curtain=cortina carpet=alfombra tile=azulejo shelf=estante
  drawer=cajón wardrobe=armario vase=jarrón pillow=almohada mattress=colchón cradle=cuna
  hammock=hamaca bench=banco barrel=barril basket=cesta broom=escoba brush@home=cepillo
  sponge=esponja soap=jabón shower=ducha pipe=tubo hammer=martillo needle=aguja scissors=tijera
  clothes-iron@home=plancha envelope=sobre telephone=teléfono umbrella=paraguas

  eye@body=ojo nose=nariz mouth=boca tongue=lengua tooth=diente throat=garganta chin=mentón
  forehead=frente eyebrow=ceja beard=barba mustache=bigote shoulder=hombro elbow=codo
  hand@body=mano finger=dedo thumb=pulgar fist=puño knee=rodilla leg=pierna ankle=tobillo
  heart@body=corazón lung=pulmón stomach=estómago muscle=músculo bone=hueso skeleton=esqueleto
  hat=sombrero coat=abrigo dress=vestido shirt=camisa scarf=bufanda glove=guante sock=calcetín
  shoe=zapato belt=cinturón button=botón pocket=bolsillo veil=velo costume=disfraz mask=máscara
  uniform=uniforme helmet=casco backpack=mochila wallet=billetera leather=cuero wool=lana
  ribbon=cinta necklace=collar bracelet=pulsera pearl=perla diamond=diamante emerald=esmeralda
  perfume=perfume tattoo=tatuaje

  doctor@jobs=médico nurse=enfermero surgeon=cirujano dentist=dentista firefighter@jobs=bombero
  police-officer@jobs=policía teacher@jobs=maestro cook@jobs=cocinero butcher=carnicero
  farmer=granjero barber=barbero lawyer=abogado detective=detective spy=espía thief=ladrón
  sheriff=sheriff cowboy=vaquero hunter=cazador soldier=soldado driver=conductor pilot=piloto
  sailor=marinero astronaut=astronauta scientist=científico artist=artista poet=poeta
  singer=cantante musician@jobs+arts=músico clown=payaso athlete=atleta boxer=boxeador
  priest=sacerdote

  school@places=escuela hospital@places=hospital church@places=iglesia temple=templo
  mosque=mezquita monastery=monasterio altar=altar dome=cúpula market@places=mercado
  museum=museo palace=palacio castle=castillo tower=torre pyramid=pirámide tomb=tumba
  prison=cárcel factory=fábrica barn=establo windmill=molino lighthouse=faro harbor=puerto
  bridge=puente tunnel=túnel gate=portón fountain=fuente park@places+sport=parque
  stadium=estadio camp=campamento sauna=sauna aquarium=acuario zoo=zoológico

  airplane=avión helicopter=helicóptero rocket=cohete parachute=paracaídas propeller=hélice
  ambulance=ambulancia taxi=taxi truck=camión tractor=tractor tank=tanque motorcycle=motocicleta
  bicycle=bicicleta wagon=carreta wheel=rueda engine=motor train@transport=tren
  subway@transport=metro traffic-light@transport=semáforo boat=barco sailboat@transport=velero
  canoe=canoa submarine=submarino anchor=ancla mast=mástil saddle=montura

  robot=robot satellite=satélite telescope=telescopio microscope=microscopio
  magnifier@science=lupa lens=lente magnet=imán battery=pila antenna=antena keyboard=teclado
  microphone=micrófono pendulum=péndulo crystal=cristal metal=metal iron@science=hierro
  copper=cobre bronze=bronce silver=plata plastic=plástico circle=círculo square=cuadrado
  triangle=triángulo cube=cubo spiral=espiral

  paintbrush@arts=pincel painting=pintura pencil=lápiz ink=tinta marble=mármol statue=estatua
  mosaic=mosaico book@arts=libro song@arts=canción theater@arts+places=teatro
  circus@arts+places=circo orchestra=orquesta piano=piano guitar=guitarra violin=violín
  cello=violonchelo harp=arpa flute=flauta trumpet=trompeta saxophone=saxofón drum=tambor
  bell=campana horn=cuerno

  ball@sport=pelota medal@sport=medalla trophy=trofeo prize=premio racket@sport=raqueta ski=esquí
  sleigh@sport+transport+christmas26=trineo trampoline=trampolín chess=ajedrez dice=dado
  doll=muñeca puppet=títere balloon=globo flag=bandera

  king@tales=rey queen@tales=reina prince=príncipe knight=caballero throne=trono crown=corona
  sword=espada shield=escudo cannon@tales+earth=cañón arrow=flecha dragon=dragón
  unicorn=unicornio wizard=hechicero wand@tales=varita witch=bruja fairy=hada mermaid=sirena
  giant=gigante dwarf=enano ghost=fantasma vampire=vampiro zombie=zombi mummy=momia angel=ángel
  ninja=ninja gladiator=gladiador pirate=pirata treasure=tesoro chest@home+tales=cofre
  maze=laberinto skull=calavera

  ash=ceniza brick=ladrillo bride=novia bubble=burbuja cardboard=cartón chain=cadena cork=corcho
  crane=grúa diary=diario hole=agujero knot=nudo magazine=revista newspaper=periódico
  parcel=paquete smoke=humo stamp=sello suitcase=maleta tourist=turista

  gift=regalo ornament=adorno frost=escarcha icicle=carámbano mistletoe=muérdago
  holly=acebo nutcracker=cascanueces cinnamon=canela elf=elfo toy=juguete chestnut=castaña
  fir@christmas26+plants=abeto nougat@christmas26+food=turrón
`);
