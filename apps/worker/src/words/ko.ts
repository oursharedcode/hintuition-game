// SPDX-License-Identifier: AGPL-3.0-only
//
// The Korean list, translated from the English one (D-27). Standard South Korean spelling in
// Hangul, loanwords in their standard form. Every card has two syllable blocks or more: a thing
// whose only everyday name has one (산, 달, 꽃) is left out, because a hint could hide it.
// The entries are explained in `translated.ts`.

import { translated } from './translated.ts';

export const LIST_KO = translated(`
  hill=언덕 cave=동굴 cliff=절벽 valley=계곡 crater=분화구 volcano=화산 lava=용암 glacier=빙하
  iceberg=빙산 lake=호수 pond=연못 puddle=웅덩이 mud=진흙 waterfall=폭포 ocean=바다 reef=산호초
  flood=홍수 continent=대륙 map=지도 globe=지구본 compass=나침반 stone=돌멩이 clay=찰흙
  coal=석탄 sky=하늘 cloud=구름 fog=안개 storm=폭풍 thunder=천둥 lightning=번개
  tornado=토네이도 rainbow=무지개 sunset=노을 planet=행성 comet=혜성 meteor=별똥별
  galaxy=은하수 sun@earth+science=태양 full-moon@earth=보름달 tidal-flat@earth=갯벌
  monsoon@earth=장마 typhoon@earth=태풍

  bamboo=대나무 pine@plants=소나무 branch@plants+food=가지 stem@plants=줄기 leaf=나뭇잎
  root=뿌리 seed=씨앗 grass=잔디 moss=이끼 rose=장미 tulip=튤립 orchid=난초 cactus=선인장
  cotton@plants=목화 mushroom=버섯 garden=정원 greenhouse=온실 rose-of-sharon@plants=무궁화
  cherry-blossom@plants=벚꽃 sunflower@plants=해바라기 autumn-leaves@plants+earth=단풍
  ginkgo@plants+places=은행 ginseng@plants+food=인삼

  bull=황소 donkey=당나귀 goat=염소 pig=돼지 rooster=수탉 egg=달걀 goose=거위 turkey=칠면조
  duck@animals=오리 rabbit=토끼 hamster=햄스터 mouse=생쥐 puppy=강아지 cat@animals=고양이
  fox=여우 wolf=늑대 deer=사슴 beaver=비버 squirrel=다람쥐
  hedgehog=고슴도치 lion=사자 tiger@animals+tales=호랑이 leopard=표범 elephant=코끼리
  giraffe=기린 zebra=얼룩말 camel=낙타 kangaroo=캥거루 panda=판다 gorilla=고릴라
  monkey=원숭이 crocodile=악어 lizard=도마뱀 turtle=거북이 frog=개구리 snail=달팽이
  worm=지렁이 spider=거미 scorpion=전갈 bee=꿀벌 wasp=말벌 mosquito=모기 butterfly=나비
  cicada@animals=매미 eagle=독수리 owl=부엉이 parrot=앵무새 peacock=공작 penguin=펭귄
  swan=백조 crane@animals=두루미 magpie@animals+christmas26=까치 swallow@animals+tales=제비
  nest=둥지 feather=깃털 wing=날개 tail=꼬리 saddle=안장 cage=새장 zoo=동물원
  aquarium=수족관 fish@animals=물고기 whale=고래 shark=상어 seal=물개 octopus=문어
  jellyfish=해파리 crab=꽃게 lobster=바닷가재 shrimp=새우 salmon=연어 mammoth=매머드
  dinosaur=공룡

  bread=식빵 cheese=치즈 milk=우유 sugar=설탕 salt=소금 pepper=후추 mustard=겨자
  ketchup=케첩 vinegar=식초 yogurt=요구르트 soup=수프 salad=샐러드 noodle=국수
  spaghetti=스파게티 pizza=피자 hamburger=햄버거 sandwich=샌드위치 sausage=소시지 toast=토스트
  fried-chicken@food=치킨 cake@food+christmas26=케이크 cookie=쿠키 donut=도넛 waffle=와플
  candy=사탕 chocolate=초콜릿 popcorn=팝콘 juice=주스 wine=와인 champagne=샴페인 menu=메뉴
  restaurant=식당 bakery=빵집 picnic=소풍 apple=사과 banana=바나나 cherry=체리 grape=포도
  lemon=레몬 mango=망고 peach=복숭아 strawberry=딸기 watermelon=수박 coconut=코코넛 almond=아몬드
  olive=올리브 walnut=호두 peanut=땅콩 vanilla=바닐라 cinnamon@plants+food=계피 ginger=생강
  garlic=마늘 onion=양파 potato=감자 carrot=당근 cucumber=오이 cabbage=배추 pumpkin=호박
  sweet-potato@plants+food=고구마 chili@plants+food=고추 tangerine@plants+food+christmas26=감귤
  kimchi@food=김치 gimbap@food=김밥 bibimbap@food=비빔밥 bulgogi@food=불고기
  tteokbokki@food=떡볶이 rice-cake-soup@food+christmas26=떡국 songpyeon@food=송편
  dumpling@food=만두 ramen@food=라면 roast-chestnut@food+christmas26=군밤
  fish-bread@food+christmas26=붕어빵 hotteok@food+christmas26=호떡
  red-bean-porridge@food+christmas26=팥죽

  window=창문 roof=지붕 chimney=굴뚝 ceiling=천장 stairs=계단 balcony=베란다 fence=울타리
  kitchen=부엌 oven=오븐 fridge=냉장고 kettle=주전자 knife=식칼 spoon=숟가락
  chopsticks@home+food=젓가락 bottle=물병 tray=쟁반 napkin=냅킨 basket=바구니 bucket=양동이
  broom=빗자루 sponge=스펀지 soap=비누 shower=샤워기 toilet=화장실 tile=타일 mirror=거울
  wardrobe=옷장 drawer=서랍 shelf=선반 chair=의자 bench=벤치 carpet=카펫 curtain=커튼
  wallpaper=벽지 lamp=램프 chandelier=샹들리에 candle=양초 torch=횃불 fireplace=벽난로
  clock=시계 telephone=전화기 pillow=베개 blanket=담요 cradle=요람
  hammock=해먹 needle=바늘 scissors=가위 hammer=망치 ladder=사다리 pipe=파이프 envelope=봉투
  umbrella=우산 vase=꽃병 apron=앞치마 clothes-iron@home=다리미 ornament=장식 ondol@home=온돌
  quilt@home=이불 crock@home+food=항아리 hand-fan@home+arts=부채 hanok@home+places=한옥
  thatched-house@home+tales=초가집 roof-tile@home=기와

  forehead=이마 eyebrow=눈썹 beard@body+animals=수염 tooth@body+animals=이빨 shoulder=어깨
  elbow=팔꿈치 finger=손가락 thumb=엄지 fist=주먹 knee=무릎 ankle=발목 muscle=근육 lung=허파
  skeleton@body+science+tales=해골 tattoo=문신 hat=모자 helmet=헬멧 glasses=안경
  scarf@body+christmas26=목도리 shirt=셔츠 sweater=스웨터 dress=원피스 coat@body+sport=코트
  costume=의상 uniform@body+jobs+sport=유니폼 belt=벨트 button=단추 zipper=지퍼 pocket=주머니
  sock@body+christmas26=양말 shoe=신발 glove@body+sport+christmas26=장갑 backpack=배낭
  wallet=지갑 ribbon=리본 necklace=목걸이 bracelet=팔찌 pearl=진주 diamond=다이아몬드
  emerald=에메랄드 crown=왕관 veil=면사포 mask=가면 face-mask@body=마스크 lipstick=립스틱
  perfume=향수 razor=면도기 leather=가죽 wool=양털 hanbok@body+christmas26=한복
  rubber-shoes@body=고무신 straw-shoes@body+tales=짚신 hairpin@body=비녀 bag@body=가방
  ring@body=반지

  farmer=농부 hunter=사냥꾼 barber=이발사 nurse=간호사 doctor@jobs=의사 teacher@jobs=선생님
  police-officer@jobs=경찰 firefighter@jobs=소방관 cook@jobs=요리사 fisherman@jobs=어부
  plumber=배관공 lawyer=변호사 detective=탐정 sheriff=보안관 cowboy=카우보이 soldier=군인
  spy=스파이 thief=도둑 bride@jobs=신부 monk@jobs=스님 scientist=과학자 astronaut=우주인
  artist=화가 poet=시인 singer=가수 clown=광대 athlete=운동선수 driver=운전사 pilot=조종사
  sailor=선원 pirate=해적 woman-diver@jobs=해녀 scholar@jobs+tales=선비

  airport=공항 harbor=항구 bridge@places+transport+body=다리 tunnel=터널 gate=대문
  palace=궁전 tomb=무덤 pyramid=피라미드 temple=사원 monastery=수도원 museum=박물관
  factory=공장 prison=감옥 windmill=풍차 lighthouse=등대 fountain@places+science=분수
  playground=놀이터 stadium=경기장 sauna=사우나 camp=캠핑 tent=텐트 elevator=엘리베이터
  barn@places+animals=외양간 school@places=학교 hospital@places=병원 dentist@places+jobs=치과
  market@places=시장 convenience-store@places=편의점 bathhouse@places=찜질방
  karaoke@places+arts=노래방 pagoda@places=석탑

  car@transport=자동차 bus=버스 taxi=택시 truck=트럭 ambulance=구급차 tractor=트랙터 tank=탱크
  motorcycle=오토바이 bicycle=자전거 train@transport=기차 wagon=수레
  carriage@transport+tales=마차 palanquin@transport+tales=가마 wheel=바퀴 engine=엔진
  traffic-light@transport=신호등 airplane=비행기 helicopter=헬리콥터 propeller=프로펠러
  rocket=로켓 parachute=낙하산 boat=보트 mast=돛대 submarine=잠수함
  sleigh@transport+sport+christmas26=썰매

  microscope=현미경 telescope=망원경 lens=렌즈 magnet=자석 battery=건전지 antenna=안테나
  satellite=인공위성 robot=로봇 keyboard@science+arts=키보드 computer@science+home=컴퓨터
  abacus@science=주판 crystal=수정 metal=금속 copper=구리 bronze=청동 gold@science+tales=황금
  plastic=플라스틱 circle=동그라미 square=네모 triangle=세모 cube@science+sport=큐브

  painting=그림 pencil=연필 chalk=분필 ink=잉크 statue=동상 marble=대리석
  puppet=꼭두각시 orchestra=오케스트라 piano=피아노 violin=바이올린 cello=첼로 guitar=기타
  harp=하프 flute=플루트 trumpet=트럼펫 saxophone=색소폰 drum=드럼 bell=방울 microphone=마이크
  film@arts=영화 janggu@arts=장구 gayageum@arts=가야금 pansori@arts=판소리
  mask-dance@arts=탈춤 hanji@arts=한지 pottery@arts+home=도자기

  chess=체스 dice=주사위 doll=인형 toy=장난감 balloon=풍선 flag=깃발 target=과녁 arrow=화살
  trophy=트로피 prize=상품 maze=미로 ski@sport+christmas26=스키 football@sport=축구
  baseball@sport=야구 taekwondo@sport=태권도 ssireum@sport=씨름 archery@sport=양궁
  baduk@sport=바둑 spinning-top@sport=팽이 yut@sport+christmas26=윷놀이
  seesaw-jump@sport+christmas26=널뛰기 kite-flying@sport+christmas26=연날리기

  king@tales=임금 prince=왕자 princess@tales=공주 knight@tales+jobs=기사 shield=방패
  throne=왕좌 treasure=보물 cannon=대포 ninja=닌자 dragon=드래곤 unicorn=유니콘
  mermaid=인어 fairy=요정 angel=천사 witch=마녀 wizard=마법사 giant=거인
  ghost=유령 vampire=뱀파이어 mummy=미라 zombie=좀비 goblin@tales=도깨비
  nine-tailed-fox@tales=구미호 heavenly-maiden@tales=선녀 woodcutter@tales+jobs=나무꾼
  totem-pole@tales+places=장승 dragon-palace@tales+places=용궁

  brick=벽돌 bubble=거품 chain=쇠사슬 cork=코르크 cardboard=골판지 diary=일기 dust=먼지
  hole=구멍 knot=매듭 magazine=잡지 newspaper=신문 parcel=택배 powder=가루 smoke@arts=연기
  stamp=우표 suitcase=캐리어 tourist=관광객

  gift=선물 frost=서리 icicle=고드름 christmas-tree@christmas26=트리 carol@christmas26+arts=캐럴
  reindeer@animals+christmas26=순록 snowman@christmas26=눈사람
  snowflake@christmas26+earth=눈송이 first-snow@christmas26+earth=첫눈
  skates@sport+christmas26=스케이트 sunrise@earth+christmas26=해돋이
  new-year-money@christmas26=세뱃돈
`);
