// SPDX-License-Identifier: AGPL-3.0-only
//
// The Ukrainian list, translated from the English one (D-27), with words of Ukraine's own world
// added. Nominative singular, or the plural where a thing has no singular (двері, шахи); the
// apostrophe is ’ (м’яч). The entries are explained in `translated.ts`.

import { translated } from './translated.ts';

export const LIST_UK = translated(`
  mountain=гора hill=пагорб cave=печера cliff=скеля volcano=вулкан lava@earth+home=лава
  lake=озеро pond=ставок puddle=калюжа swamp=болото waterfall=водоспад ocean=океан
  iceberg=айсберг map@earth+sport=карта globe=глобус compass=компас stone=камінь clay=глина
  coal=вугілля sky=небо cloud=хмара fog=туман storm=шторм thunder=грім
  lightning@earth+body=блискавка tornado=смерч rainbow=веселка moon=місяць planet=планета
  comet=комета galaxy=галактика star=зірка valley=долина sun@earth=сонце island@earth=острів
  desert@earth=пустеля sand@earth=пісок river@earth=ріка sea@earth=море rain@earth=дощ
  steppe@earth=степ fire@earth+home=вогонь field@earth+plants=поле canyon=каньйон
  continent=материк crater=кратер flood=повінь glacier=льодовик meteor=метеор

  tree=дерево trunk@plants=стовбур branch=гілка leaf=листок root=корінь seed@plants+food=насіння
  grass=трава moss=мох flower=квітка rose=троянда tulip=тюльпан cactus=кактус mushroom=гриб
  forest=ліс garden=сад wreath=вінок wheat=пшениця pine=сосна mistletoe=омела
  fir@christmas26+plants=ялинка oak@plants=дуб willow@plants=верба viburnum@plants=калина
  sunflower@plants=соняшник poppy@plants+food=мак bean=квасоля cabbage=капуста carrot=морква
  cherry=вишня chestnut@plants+food=каштан cinnamon=кориця cucumber=огірок garlic=часник
  grape=виноград lemon=лимон onion=цибуля peach=персик potato=картопля pumpkin=гарбуз
  strawberry=полуниця walnut=горіх watermelon=кавун beet@plants+food=буряк almond=мигдаль
  bamboo=бамбук coconut=кокос ginger=імбир greenhouse=теплиця mango=манго olive=оливка
  orchid=орхідея peanut=арахіс vanilla=ваніль

  horse=кінь donkey=віслюк bull=бик goat@animals+christmas26=коза sheep=вівця pig=свиня
  rooster=півень chicken=курка goose=гуска turkey=індик rabbit=кролик hamster=хом’як mouse=миша
  puppy=цуценя cat@animals=кіт dog@animals=собака cow@animals=корова bear@animals=ведмідь
  fish@animals+food=риба fox=лисиця wolf=вовк deer@animals+christmas26=олень beaver=бобер
  squirrel=білка hedgehog=їжак hare@animals=заєць lion=лев tiger=тигр elephant=слон
  trunk@animals=хобот giraffe=жирафа zebra=зебра camel=верблюд panda=панда monkey=мавпа
  crocodile=крокодил lizard=ящірка snake=змія turtle=черепаха frog=жаба snail=равлик
  worm=черв’як spider=павук bee=бджола mosquito=комар butterfly=метелик bird=птах eagle=орел
  owl=сова parrot=папуга peacock=павич penguin=пінгвін swan=лебідь stork@animals=лелека
  nightingale@animals=соловей nest=гніздо feather=перо wing=крило paw=лапа tail=хвіст egg=яйце
  cage=клітка zoo=зоопарк saddle=сідло whale=кит dolphin=дельфін shark=акула octopus=восьминіг
  jellyfish=медуза kangaroo=кенгуру dinosaur=динозавр aquarium=акваріум crab=краб gorilla=горила
  leopard=леопард mammoth=мамонт scorpion=скорпіон seal=тюлень oyster=устриця salmon=лосось
  shrimp=креветка

  bread=хліб cheese=сир milk=молоко honey=мед jam=варення sugar=цукор salt=сіль pepper=перець
  soup=суп salad=салат pizza=піца sandwich=канапка sausage=ковбаса toast=тост cake=торт
  cookie=печиво donut=пончик candy=цукерка chocolate=шоколад tea=чай juice=сік
  champagne@food+christmas26=шампанське restaurant=ресторан bakery=пекарня picnic=пікнік
  apple=яблуко banana=банан rice=рис borshch@food=борщ varenyk@food=вареник salo@food=сало
  dumpling@food=галушка loaf@food=паляниця sour-cream@food=сметана pie@food=пиріг
  pancake@food=млинець coffee@food=кава hamburger=гамбургер ketchup=кетчуп menu=меню
  mustard=гірчиця noodle=локшина popcorn=попкорн spaghetti=спагеті vinegar=оцет waffle=вафля
  yogurt=йогурт

  window=вікно roof=дах stairs=сходи balcony=балкон fence=паркан kitchen=кухня oven=піч
  knife=ніж spoon=ложка fork@home=виделка cup@home=чашка jar=банка bottle=пляшка tray=таця
  barrel=бочка basket=кошик bucket=відро broom=мітла brush@home=щітка sponge=губка soap=мило
  toilet=туалет tile=плитка mirror=дзеркало wardrobe=шафа drawer=шухляда shelf=полиця
  table@home=стіл bed@home=ліжко door@home=двері key@home=ключ carpet=килим curtain=фіранка
  wallpaper=шпалери chandelier=люстра lamp=лампа lantern=ліхтар candle=свічка torch=смолоскип
  fireplace=камін chimney=димар clock=годинник telephone=телефон pillow=подушка blanket=ковдра
  cradle=колиска needle=голка scissors=ножиці hammer=молоток shovel=лопата ladder=драбина
  pipe@home+arts=труба crane@home=кран umbrella=парасолька vase=ваза apron=фартух
  fridge=холодильник clothes-iron@home=праска towel@home=рушник hut@home+places=хата
  jug@home=глечик chest@home+tales=скриня envelope=конверт mattress=матрац napkin=серветка

  nose=ніс mouth=рот tongue=язик tooth=зуб forehead=чоло eyebrow=брова throat=горло
  shoulder=плече finger=палець fist=кулак leg=нога knee=коліно stomach=живіт muscle=м’яз
  bone=кістка skeleton=скелет heart@body=серце head@body=голова beard=борода mustache=вуса
  braid@body+home=коса hat=капелюх cap@body=шапка helmet=шолом glasses=окуляри scarf=шарф
  kerchief@body=хустка shirt=сорочка embroidered-shirt@body+arts=вишиванка sweater=светр
  dress=сукня coat=пальто costume=костюм veil=фата belt=пояс button=ґудзик pocket=кишеня
  sock=шкарпетка shoe=черевик boot@body=чобіт glove@body+sport+christmas26=рукавичка
  backpack=наплічник wallet=гаманець ribbon=стрічка necklace=намисто bracelet=браслет
  ring@body=каблучка pearl=перлина diamond=діамант crown=корона mask=маска perfume=парфуми
  leather=шкіра wool=вовна chin=підборіддя elbow=лікоть lipstick=помада lung=легеня razor=бритва
  tattoo=татуювання emerald=смарагд uniform=форма

  farmer=фермер hunter=мисливець butcher=м’ясник barber=перукар waiter=офіціант surgeon=хірург
  dentist=стоматолог doctor@jobs=лікар cook@jobs=кухар teacher@jobs=вчитель
  firefighter@jobs=пожежник lawyer=адвокат detective=детектив soldier=солдат cowboy=ковбой
  plumber=сантехнік spy=шпигун thief=злодій priest=священник scientist=науковець
  astronaut=космонавт artist=художник poet=поет singer=співак clown=клоун athlete=спортсмен
  driver=водій pilot=пілот sailor=моряк blacksmith@jobs+tales=коваль potter@jobs+arts=гончар
  beekeeper@jobs=пасічник mail-carrier@jobs=листоноша cossack@jobs+tales=козак
  bard@jobs+arts=кобзар shepherd@jobs+christmas26=пастух boxer=боксер gladiator=гладіатор
  sheriff=шериф

  airport=аеропорт harbor=гавань bridge=міст tunnel=тунель gate=брама
  castle@places+tales+home=замок palace=палац pyramid=піраміда temple=храм church@places=церква
  monastery=монастир museum=музей theatre@arts+places=театр cinema@arts+places=кіно
  circus@arts+places=цирк station@places+transport=вокзал factory=фабрика prison=в’язниця
  barn=хлів windmill=вітряк lighthouse=маяк fountain=фонтан playground=майданчик stadium=стадіон
  camp=табір tent=намет tower=вежа elevator=ліфт school@places=школа market@places=ринок
  village@places=село well@places+home=криниця altar=вівтар dome=купол sauna=сауна tomb=гробниця

  car@transport+science=машина taxi=таксі truck=вантажівка bus=автобус tractor=трактор tank=танк
  motorcycle=мотоцикл bicycle=велосипед traffic-light@transport=світлофор train@transport=потяг
  cart@transport=віз airplane=літак helicopter=гелікоптер rocket=ракета boat=човен
  ship@transport=корабель anchor=якір mast=щогла carriage@transport+tales=карета sleigh=сани
  engine=двигун wheel=колесо canoe=байдарка propeller=пропелер skateboard=скейтборд wagon=вагон

  microscope=мікроскоп telescope=телескоп magnet=магніт battery@science+home=батарея
  satellite=супутник robot=робот microphone=мікрофон keyboard=клавіатура pendulum=маятник
  metal=метал iron@science=залізо silver=срібло gold@science=золото circle=коло square=квадрат
  triangle=трикутник dice@sport+science=кубик computer@science=комп’ютер antenna=антена
  bronze=бронза lens=лінза plastic=пластик spiral=спіраль

  painting=картина paintbrush@arts=пензель pencil=олівець chalk=крейда ink=чорнило statue=статуя
  orchestra=оркестр piano=піаніно violin=скрипка guitar=гітара flute=флейта drum=барабан
  bell=дзвоник song@arts=пісня book@arts=книжка dance@arts=танець bandura@arts=бандура
  sopilka@arts=сопілка easter-egg@arts=писанка tale@arts+tales=казка cello=віолончель harp=арфа
  marble=мармур mosaic=мозаїка saxophone=саксофон

  chess=шахи doll@sport+arts=лялька balloon@sport+christmas26=кулька flag=прапор prize=приз
  trophy=кубок medal@sport=медаль ski=лижі trampoline=батут swing@sport=гойдалка maze=лабіринт
  arrow=стріла ball@sport=м’яч toy=іграшка skates@sport+christmas26=ковзани target=мішень
  parachute=парашут spinning-top@sport=дзиґа

  king@tales=король prince=принц princess@tales=царівна knight=лицар sword=меч shield=щит
  throne=трон treasure=скарб cannon=гармата pirate=пірат mummy=мумія zombie=зомбі dragon=дракон
  unicorn=єдиноріг mermaid=русалка fairy=фея angel=янгол witch=відьма wizard=чарівник dwarf=гном
  giant=велетень ghost=привид vampire=вампір sabre@tales=шабля forest-nymph@tales=мавка
  ninja=ніндзя

  ash=попіл brick=цегла bride=наречена bubble=бульбашка chain=ланцюг diary=щоденник dust=пил
  magazine=журнал newspaper=газета stamp=марка suitcase=валіза hryvnia@=гривня wedding@=весілля
  cardboard=картон cork=корок knot=вузол parcel=посилка powder=порошок

  gift=подарунок garland=гірлянда ornament=прикраса frost=мороз hoarfrost@earth+christmas26=іній
  icicle=бурулька nutcracker=лускунчик tinsel=мішура snowman@christmas26=сніговик
  snowflake@christmas26+earth=сніжинка snowdrift@christmas26+earth=замет
  blizzard@christmas26+earth=хуртовина winter@earth+christmas26=зима kutia@christmas26+food=кутя
  uzvar@christmas26+food=узвар nativity-play@christmas26+arts=вертеп
  carol@christmas26+arts=колядка new-year-carol@christmas26+arts=щедрівка
  sheaf@christmas26=дідух festive-bread@christmas26+food=калач
  gingerbread@christmas26+food=пряник tangerine@christmas26+food+plants=мандарин
  fireworks@christmas26=феєрверк postcard@christmas26=листівка party-popper@christmas26=хлопавка
  manger@christmas26=ясла
`);
