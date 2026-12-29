// SPDX-License-Identifier: AGPL-3.0-only
//
// The Brazilian Portuguese list, translated from the English one (D-27), in Brazilian spelling and
// usage (ônibus, geladeira). Singular, with no article. The entries are explained in
// `translated.ts`.

import { translated } from './translated.ts';

export const LIST_PT = translated(`
  mountain=montanha volcano=vulcão waterfall=cachoeira cave=caverna swamp=pântano cliff=penhasco
  hill=morro canyon=cânion glacier=geleira iceberg=iceberg lake=lago ocean=oceano
  reef=recife continent=continente crater=cratera lava=lava stone=pedra mud=lama clay=argila
  coal=carvão cloud=nuvem fog=neblina lightning=relâmpago thunder=trovão storm=tempestade
  tornado=tornado flood=enchente snow=neve sky=céu moon=lua planet=planeta comet=cometa
  meteor=meteoro galaxy=galáxia map=mapa compass=bússola desert@earth=deserto
  beach@earth+places=praia star=estrela

  tree=árvore forest=bosque flower=flor leaf=folha root=raiz branch=ramo trunk@plants=tronco
  seed=semente grass=grama moss=musgo rose=rosa tulip=tulipa orchid=orquídea cactus=cacto
  bamboo=bambu wood=madeira wreath=guirlanda garden=jardim greenhouse=estufa vineyard=vinhedo
  cotton=algodão wheat=trigo

  apple=maçã banana=banana lemon=limão cherry=cereja grape=uva peach=pêssego mango=manga
  coconut=coco strawberry=morango watermelon=melancia olive=azeitona almond=amêndoa
  peanut=amendoim pineapple@plants+food=abacaxi potato=batata carrot=cenoura cabbage=repolho
  cucumber=pepino pumpkin=abóbora onion=cebola garlic=alho ginger=gengibre bean=feijão
  mushroom=cogumelo cassava@plants+food=mandioca vanilla=baunilha

  bread=pão cheese=queijo milk=leite egg=ovo rice=arroz soup=sopa salad=salada
  sandwich=sanduíche hamburger=hambúrguer pizza=pizza spaghetti=espaguete sausage=salsicha
  toast=torrada cake=bolo cookie=biscoito donut=rosquinha candy=doce chocolate=chocolate
  popcorn=pipoca jam=geleia yogurt=iogurte juice=suco wine=vinho champagne=champanhe
  sugar=açúcar pepper=pimenta mustard=mostarda ketchup=ketchup vinegar=vinagre
  ice-cream@food=sorvete fudge-ball@food=brigadeiro menu=cardápio picnic=piquenique
  bakery=padaria restaurant=restaurante

  horse=cavalo donkey=burro bull=touro pig=porco sheep=ovelha goat=cabra chicken=galinha
  rooster=galo goose=ganso swan=cisne puppy=filhote rabbit=coelho mouse=camundongo
  hamster=hamster squirrel=esquilo hedgehog=ouriço beaver=castor fox=raposa wolf=lobo deer=cervo
  camel=camelo lion=leão tiger=tigre leopard=leopardo zebra=zebra giraffe=girafa
  elephant=elefante elephant-trunk@animals=tromba gorilla=gorila monkey=macaco panda=panda
  kangaroo=canguru mammoth=mamute dinosaur=dinossauro crocodile=crocodilo lizard=lagarto
  turtle=tartaruga snake=cobra frog=sapo eagle=águia owl=coruja parrot=papagaio peacock=pavão
  penguin=pinguim bird=pássaro feather=pena wing=asa nest=ninho tail=cauda paw=pata
  horn@animals=chifre whale=baleia dolphin=golfinho shark=tubarão seal=foca octopus=polvo
  jellyfish=medusa crab=caranguejo shrimp=camarão oyster=ostra salmon=salmão bee=abelha
  wasp=vespa butterfly=borboleta mosquito=mosquito spider=aranha scorpion=escorpião
  snail=caracol worm=minhoca cage=gaiola zoo=zoológico aquarium=aquário saddle=sela

  kitchen=cozinha oven=forno fridge=geladeira kettle=chaleira spoon=colher knife=faca
  tray=bandeja jar=pote bottle=garrafa napkin=guardanapo bucket=balde sponge=esponja
  soap=sabonete brush@home+body=escova broom=vassoura chair=cadeira bench=banco drawer=gaveta
  shelf=prateleira wardrobe=armário mirror=espelho window=janela curtain=cortina carpet=tapete
  tile=azulejo ceiling=teto roof=telhado chimney=chaminé fireplace=lareira stairs=escada
  balcony=varanda fence=cerca mattress=colchão pillow=travesseiro blanket=cobertor cradle=berço
  hammock=rede lamp=abajur light-bulb@home+science=lâmpada chandelier=lustre candle=vela
  lantern=lanterna torch=tocha clock=relógio telephone=telefone vase=vaso basket=cesta
  barrel=barril hammer=martelo needle=agulha scissors=tesoura iron=ferro pipe=cachimbo
  shower=chuveiro toilet=privada envelope=envelope umbrella=sombrinha apron=avental

  nose=nariz mouth=boca tongue=língua tooth=dente throat=garganta chin=queixo forehead=testa
  eyebrow=sobrancelha beard=barba mustache=bigode shoulder=ombro elbow=cotovelo finger=dedo
  thumb=polegar fist=punho knee=joelho leg=perna ankle=tornozelo lung=pulmão stomach=barriga
  muscle=músculo bone=osso skull=caveira skeleton=esqueleto shirt=camisa dress=vestido
  coat=jaqueta sweater=suéter scarf=cachecol hat=chapéu glove=luva sock=meia shoe=sapato
  belt=cinto button=botão pocket=bolso zipper=zíper ribbon=fita veil=véu uniform=uniforme
  costume=fantasia mask=máscara leather=couro backpack=mochila wallet=carteira glasses=óculos
  necklace=colar bracelet=pulseira pearl=pérola diamond=diamante emerald=esmeralda crown=coroa
  perfume=perfume lipstick=batom razor=navalha tattoo=tatuagem helmet=capacete

  artist=artista singer=cantor poet=poeta clown=palhaço astronaut=astronauta
  scientist=cientista pilot=piloto driver=motorista sailor=marinheiro soldier=soldado
  farmer=fazendeiro hunter=caçador butcher=açougueiro barber=barbeiro waiter=garçom
  plumber=encanador dentist=dentista nurse=enfermeiro surgeon=cirurgião lawyer=advogado
  detective=detetive sheriff=xerife cowboy=caubói priest=padre thief=ladrão spy=espião
  athlete=atleta boxer=boxeador gladiator=gladiador pirate=pirata firefighter@jobs=bombeiro
  fisherman@jobs=pescador judge@jobs+sport=juiz

  castle=castelo palace=palácio tower=torre bridge=ponte tunnel=túnel museum=museu
  temple=templo mosque=mesquita monastery=mosteiro altar=altar tomb=túmulo pyramid=pirâmide
  prison=prisão factory=fábrica barn=celeiro windmill=moinho lighthouse=farol
  fountain=chafariz gate=portão dome=cúpula elevator=elevador airport=aeroporto harbor=cais
  stadium=estádio playground=parquinho camp=acampamento tent=barraca sauna=sauna

  airplane=avião helicopter=helicóptero rocket=foguete parachute=paraquedas propeller=hélice
  bus=ônibus taxi=táxi truck=caminhão tractor=trator ambulance=ambulância tank=tanque
  motorcycle=motocicleta bicycle=bicicleta skateboard=skate wagon=vagão wheel=roda boat=barco
  canoe=canoa submarine=submarino anchor=âncora mast=mastro ship@transport=navio
  raft@transport=jangada subway@transport+places=metrô carriage@transport+tales=carruagem

  robot=robô satellite=satélite telescope=telescópio microscope=microscópio lens=lente
  magnifying-glass@science=lupa antenna=antena battery=bateria keyboard=teclado
  microphone=microfone pendulum=pêndulo crystal=cristal metal=metal copper=cobre bronze=bronze
  silver=prata plastic=plástico circle=círculo square=quadrado triangle=triângulo cube=cubo
  spiral=espiral

  painting=quadro paintbrush@arts=pincel ink=tinta pencil=lápis chalk=giz marble=mármore
  statue=estátua mosaic=mosaico guitar=violão violin=violino cello=violoncelo piano=piano
  harp=harpa flute=flauta trumpet=trompete saxophone=saxofone drum=tambor bell=sino
  orchestra=orquestra bugle@arts=corneta tambourine@arts=pandeiro stage@arts=palco

  chess=xadrez dice=dado doll=boneca puppet=fantoche kite=pipa balloon=balão flag=bandeira
  target=alvo prize=prêmio trophy=troféu whistle@sport=apito racket@sport=raquete
  medal@sport=medalha shuttlecock@sport=peteca

  prince=príncipe knight=cavaleiro dragon=dragão unicorn=unicórnio mermaid=sereia fairy=fada
  witch=bruxa wizard=mago giant=gigante dwarf=anão angel=anjo ghost=fantasma vampire=vampiro
  zombie=zumbi mummy=múmia ninja=ninja sword=espada shield=escudo arrow=flecha cannon=canhão
  throne=trono treasure=tesouro maze=labirinto werewolf@tales=lobisomem wand@tales=varinha
  potion@tales=poção

  ash=cinza brick=tijolo bride=noiva bubble=bolha cardboard=papelão chain=corrente cork=rolha
  crane=guindaste diary=diário dust=poeira hole=buraco magazine=revista newspaper=jornal
  parcel=pacote stamp=selo suitcase=mala tourist=turista

  gift=presente sleigh=trenó ornament=enfeite pine=pinheiro frost=geada mistletoe=visco
  cinnamon=canela elf=elfo toy=brinquedo chestnut=castanha turkey@animals+food+christmas26=peru
  panettone@christmas26+food=panetone french-toast@christmas26+food=rabanada
`);
