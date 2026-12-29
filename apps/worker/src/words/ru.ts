// SPDX-License-Identifier: AGPL-3.0-only
//
// The Russian list, translated from the English one (D-27). Nominative singular where the
// word has one, and no ё, so spelling never differs. The entries are explained in `translated.ts`.
// Its Christmas26 is the New Year of Ded Moroz and Snegurochka (owner, 2026-12-22), so it has no
// снег: снегурочка and снеговик grew from it.

import { translated } from './translated.ts';

export const LIST_RU = translated(`
  mountain=гора lake=озеро island@earth=остров desert@earth=пустыня volcano=вулкан
  waterfall=водопад cave=пещера swamp=болото shore@earth=берег meadow@earth+plants=луг
  stream@earth=ручей cliff=скала sand@earth=песок stone=камень glacier=ледник rainbow=радуга
  cloud=облако lightning@earth+body=молния storm=буря fog=туман wind@earth=ветер
  star=звезда moon=луна sun@earth=солнце planet=планета comet=комета
  icicle=сосулька spring@=весна autumn@=осень summer@=лето morning@=утро night@=ночь
  shadow@=тень dream@=сон
  hill=холм lava=лава ocean=океан iceberg=айсберг puddle=лужа mud=грязь clay=глина coal=уголь
  sky=небо thunder=гром sunset=закат map@earth+sport=карта

  grass=трава leaf=лист root=корень trunk@plants=ствол pinecone@plants=шишка rose=роза
  tulip=тюльпан cactus=кактус sunflower@plants=подсолнух daisy@plants=ромашка pine@plants=сосна
  oak@plants=дуб berry@food+plants=ягода cherry=вишня mushroom=гриб tree=дерево flower=цветок
  forest=лес branch=ветка seed=семя moss=мох garden=сад orchid=орхидея bamboo=бамбук
  wheat=пшеница grape=виноград strawberry=клубника peach=персик coconut=кокос pumpkin=тыква
  cucumber=огурец garlic=чеснок pea@food+plants=горох

  cat@animals=кошка dog@animals=собака horse=лошадь cow@animals=корова bear@animals=медведь
  wolf=волк fox=лиса hare@animals=заяц squirrel=белка owl=сова crow@animals=ворона
  pigeon@animals=голубь penguin=пингвин elephant=слон giraffe=жираф monkey=обезьяна
  crocodile=крокодил turtle=черепаха snake=змея frog=лягушка fish@animals+food=рыба shark=акула
  whale=кит dolphin=дельфин crab=краб spider=паук bee=пчела butterfly=бабочка ant@animals=муравей
  snail=улитка rooster=петух camel=верблюд mouse=мышь wing=крыло feather=перо tail=хвост
  nest=гнездо cobweb@animals=паутина
  lion=лев tiger=тигр zebra=зебра kangaroo=кенгуру panda=панда mammoth=мамонт deer=олень
  hedgehog=ежик rabbit=кролик hamster=хомяк bull=бык goat=коза sheep=овца pig=свинья
  donkey=осел goose=гусь chicken=курица egg=яйцо bird=птица eagle=орел swan=лебедь
  parrot=попугай lizard=ящерица octopus=осьминог jellyfish=медуза mosquito=комар worm=червяк
  paw=лапа cage=клетка aquarium=аквариум

  bread=хлеб cheese=сыр milk=молоко apple=яблоко pear@food+plants=груша lemon=лимон
  watermelon=арбуз carrot=морковь potato=картошка nut@food+plants=орех jam=варенье pie@food=пирог
  pancake@food=блин porridge@food=каша soup=суп candy=конфета cake=торт ice-cream@food=мороженое
  coffee@food=кофе sugar=сахар salt=соль pepper=перец cabbage=капуста banana=банан
  pineapple@food+plants=ананас sausage=колбаса onion@food+plants+sport=лук
  rice=рис noodle=лапша salad=салат pizza=пицца sandwich=бутерброд toast=тост mustard=горчица
  ketchup=кетчуп yogurt=йогурт chocolate=шоколад cookie@food=печенье donut=пончик waffle=вафля
  restaurant=ресторан

  table@home=стол chair=стул bed@home=кровать sofa@home=диван wardrobe=шкаф mirror=зеркало
  window=окно door@home=дверь roof=крыша lamp=лампа candle=свеча clock=часы pillow=подушка
  blanket=одеяло vase=ваза cup@home=чашка plate@home=тарелка spoon=ложка fork@home=вилка
  knife=нож pot@home=кастрюля kettle=чайник iron@home=утюг bucket=ведро broom=метла soap=мыло
  towel@home=полотенце thread@home=нитка needle=иголка hammer=молоток saw@home=пила
  shovel=лопата nail@home=гвоздь tap@home=кран lantern=фонарь jar=банка envelope=конверт
  chest@home+tales=сундук
  kitchen=кухня fridge=холодильник oven=духовка bottle=бутылка basket=корзина shelf=полка
  drawer=ящик carpet=ковер curtain=штора chandelier=люстра wallpaper=обои ceiling=потолок
  stairs=лестница balcony=балкон fireplace@home=камин fence=забор bench=скамейка

  umbrella=зонт bag@body=сумка glasses=очки glove=перчатка hat=шапка scarf=шарф boot@body=сапог
  button=пуговица ring@body=кольцо mask=маска costume=костюм dress=платье tie@body=галстук
  backpack=рюкзак braid@body=коса tongue=язык nose=нос heart@body=сердце sweater=свитер
  shirt=рубашка belt=ремень beard=борода mustache=усы knee=колено finger=палец tooth=зуб
  leg=нога shoulder=плечо elbow=локоть fist=кулак stomach=живот throat=горло eyebrow=бровь
  bone=кость leather=кожа wool=шерсть coat=пальто shoe=ботинок pocket=карман wallet=кошелек
  ribbon=лента bracelet=браслет pearl=жемчуг diamond=алмаз lipstick=помада perfume@body+tales=духи

  doctor@jobs=врач cook@jobs=повар pilot=пилот artist=художник clown=клоун astronaut=космонавт
  teacher@jobs=учитель firefighter@jobs=пожарный waiter=официант dentist=стоматолог
  plumber=сантехник sailor=моряк soldier=солдат poet=поэт farmer=фермер hunter=охотник spy=шпион
  lawyer=адвокат detective=детектив singer=певец scientist=ученый surgeon=хирург nurse=медсестра
  driver=водитель cowboy=ковбой barber=парикмахер priest=священник
  butcher=мясник gladiator=гладиатор

  bridge=мост tower=башня palace=дворец theatre@arts+places=театр museum=музей
  market@places=рынок pharmacy@places=аптека hospital@places=больница school@places=школа
  library@places=библиотека station@places+transport=вокзал airport=аэропорт fountain=фонтан
  monument@arts+places=памятник lighthouse=маяк tunnel=тоннель tent=палатка
  gate@places+sport=ворота circus@arts+places=цирк cinema@arts+places=кино
  castle@home+places+tales=замок zoo=зоопарк pyramid=пирамида windmill=мельница
  temple=храм monastery=монастырь dome=купол prison=тюрьма factory=завод harbor=гавань
  sauna=баня elevator=лифт

  train@transport=поезд tram@transport=трамвай bus=автобус ship@transport=корабль boat=лодка
  bicycle=велосипед taxi=такси subway@transport=метро traffic-light@transport=светофор
  wheel=колесо engine=мотор anchor=якорь sail@transport=парус oar@sport+transport=весло
  rocket=ракета airplane=самолет helicopter=вертолет truck=грузовик tractor=трактор
  motorcycle=мотоцикл tank=танк wagon=вагон mast=мачта

  compass=компас globe=глобус magnet=магнит telephone=телефон radio@home+science=радио
  screen@science=экран robot=робот battery=батарея antenna=антенна telescope=телескоп
  microscope=микроскоп lens=линза satellite=спутник circle=круг square=квадрат spiral=спираль
  crystal=кристалл metal=металл copper=медь silver=серебро pendulum=маятник skeleton=скелет
  meteor=метеор galaxy=галактика keyboard=клавиатура microphone=микрофон dinosaur=динозавр
  bronze=бронза plastic=пластик

  guitar=гитара drum=барабан violin=скрипка trumpet@arts+home=труба piano=пианино
  song@arts=песня dance@arts=танец trick@arts=фокус ticket@arts+transport=билет book@arts=книга
  pencil=карандаш pen@arts=ручка paint@arts=краска brush@arts+body=кисть
  flute=флейта saxophone=саксофон orchestra=оркестр bell@arts=колокол painting=картина
  statue=статуя marble=мрамор ink=чернила

  ball@sport=мяч dice=кубик doll=кукла medal@sport=медаль chess=шахматы trampoline=батут
  trophy=кубок stadium=стадион target=мишень balloon=шарик arrow=стрела helmet=шлем
  parachute=парашют canoe=каноэ maze=лабиринт ski=лыжи puppet=марионетка athlete=спортсмен
  boxer=боксер camp=лагерь flag=флаг picnic=пикник torch@sport+tales=факел

  pirate=пират knight=рыцарь king@tales=король queen@tales=королева princess@tales=принцесса
  wizard=волшебник dragon=дракон ghost=призрак giant=великан dwarf=гном mermaid=русалка
  crown=корона treasure=клад fairy=фея witch=ведьма vampire=вампир zombie=зомби unicorn=единорог
  angel=ангел sword=меч shield=щит throne=трон mummy=мумия cannon=пушка
  prince@tales=царевич elf@tales=эльф

  chain=цепь suitcase=чемодан letter@=письмо newspaper=газета stamp=марка
  notebook@=тетрадь paper@=бумага glue@=клей stain@=пятно coin@=монета safe@=сейф net@=сеть
  brick=кирпич bride=невеста bubble=пузырь cork=пробка knot=узел ash=пепел dust=пыль smoke=дым

  gift=подарок frost=мороз sleigh=сани garland=гирлянда toy=игрушка tinsel=мишура
  mitten=варежка nutcracker=щелкунчик postcard@christmas26=открытка fireworks@christmas26=фейерверк
  snow-maiden@christmas26+tales=снегурочка fir@christmas26+plants=елка snowman@christmas26=снеговик
  snowflake@christmas26+earth=снежинка snowdrift@christmas26+earth=сугроб
  tangerine@christmas26+food+plants=мандарин popper@christmas26=хлопушка sack@christmas26=мешок
  felt-boot@christmas26+body=валенок fur-coat@christmas26+body=шуба staff@christmas26+tales=посох
  kokoshnik@christmas26+body=кокошник round-dance@christmas26+arts=хоровод
  chimes@christmas26=куранты champagne@christmas26+food=шампанское confetti@christmas26=конфетти
  skates@christmas26+sport=коньки
`);
