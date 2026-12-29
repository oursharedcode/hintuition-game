// SPDX-License-Identifier: AGPL-3.0-only
//
// The Cantonese list for Hong Kong, translated from the English one (D-27). Each card is the word
// Hongkongers say and write for the thing (巴士, 雪櫃, 薯仔), in Traditional characters of the Hong
// Kong forms, two to four of them: a card of one character would block too many hints. The
// entries are explained in `translated.ts`.

import { translated } from './translated.ts';

export const LIST_YUE = translated(`
  hill=山丘 cave=山洞 cliff=懸崖 peak@earth+places=山頂 valley=山谷 canyon=峽谷 volcano=火山
  lava=熔岩 iceberg=冰山 glacier=冰川 icicle=冰柱 lake=湖泊 pond=池塘 puddle=水氹 mud=爛泥
  clay=黏土 waterfall=瀑布 flood=洪水 ocean=海洋 island@earth=海島 beach@earth+places=沙灘
  desert@earth=沙漠 map=地圖 globe=地球儀 compass=指南針 stone=石頭 sky=天空 cloud=白雲 fog=大霧
  storm=風暴 typhoon@earth=颱風 thunder=雷聲 lightning=閃電 tornado=龍捲風 rainbow=彩虹
  sunset=日落 sun@earth=太陽 moon=月光 planet=行星 comet=彗星 meteor=流星 galaxy=銀河 star=星星
  snowflake@christmas26+earth=雪花

  tree=樹木 tree-trunk@plants=樹幹 branch=樹枝 leaf=樹葉 root=樹根 seed=種子 grass=草地 moss=青苔
  bamboo=竹子 flower=鮮花 rose=玫瑰 tulip=鬱金香 orchid=蘭花 bauhinia@plants=紫荊花
  banyan@plants=榕樹 cactus=仙人掌 mushroom=蘑菇 forest=森林 wood=木頭 garden=花園 wreath=花環
  cotton=棉花 wheat=小麥 pine=松樹 christmas-tree@christmas26+plants=聖誕樹

  horse=馬匹 donkey=驢仔 bull=公牛 goat=山羊 sheep=綿羊 pig=豬仔 wild-boar@animals=野豬
  rooster=雞公 duck@animals=鴨仔 turkey@animals+food+christmas26=火雞 rabbit=兔仔 hamster=倉鼠
  mouse=老鼠 puppy=狗仔 cat@animals=貓仔 fox=狐狸 wolf=野狼 deer=梅花鹿
  reindeer@animals+christmas26=馴鹿 squirrel=松鼠 hedgehog=刺蝟 lion=獅子 tiger=老虎
  leopard=花豹 elephant=大象 trunk@animals=象鼻 giraffe=長頸鹿 zebra=斑馬 camel=駱駝
  kangaroo=袋鼠 koala@animals=樹熊 panda=熊貓 gorilla=大猩猩 monkey=馬騮 crocodile=鱷魚
  lizard=蜥蜴 python@animals=蟒蛇 turtle=烏龜 frog=青蛙 snail=蝸牛 worm=蚯蚓 spider=蜘蛛
  bee=蜜蜂 wasp=黃蜂 butterfly=蝴蝶 bird=雀鳥 eagle=老鷹 owl=貓頭鷹 parrot=鸚鵡 peacock=孔雀
  penguin=企鵝 swan=天鵝 pigeon@animals=白鴿 mahjong@sport+animals=麻雀 nest=鳥巢 feather=羽毛
  wing=翅膀 tail=尾巴 horn@animals=牛角 cage=雀籠 zoo=動物園 aquarium=水族館 whale=鯨魚
  dolphin=海豚 seal=海豹 shark=鯊魚 octopus=八爪魚 jellyfish=水母 crab=螃蟹 lobster=龍蝦
  oyster=生蠔 salmon=三文魚 dinosaur=恐龍

  bread=麵包 cheese=芝士 milk=牛奶 yogurt=乳酪 egg=雞蛋 honey=蜜糖 jam=果醬 sugar=砂糖
  candy=糖果 pepper=胡椒 mustard=芥辣 ketchup=茄汁 soy-sauce@food=豉油 soup=老火湯 salad=沙律
  rice=白飯 spaghetti=意粉 cart-noodles@food=車仔麵 wonton@food=雲吞 fish-ball@food=魚蛋
  hotpot@food=火鍋 dim-sum@food=點心 shrimp-dumpling@food=蝦餃 siu-mai@food=燒賣
  char-siu@food=叉燒 roast-goose@food=燒鵝 pizza=薄餅 hamburger=漢堡包 sandwich=三文治
  sausage=腸仔 toast=多士 pineapple-bun@food=菠蘿包 egg-tart@food=蛋撻 waffle=格仔餅 cake=蛋糕
  cookie=曲奇 donut=冬甩 gingerbread@food+christmas26=薑餅 candy-cane@food+christmas26=拐杖糖
  mooncake@food=月餅 rice-ball@food+christmas26=湯圓 sweet-soup@food=糖水 chocolate=朱古力
  ice-cream@food=雪糕 popcorn=爆谷 milk-tea@food=奶茶 herbal-tea@food=涼茶 tea@plants+food=茶葉
  coffee@food=咖啡 juice=果汁 wine=紅酒 champagne=香檳 menu=餐牌 tea-house@food+places=茶樓
  cha-chaan-teng@food+places=茶餐廳 food-stall@food+places=大排檔 bakery=餅店 picnic=野餐
  apple=蘋果 banana=香蕉 cherry=車厘子 grape=提子 lemon=檸檬 mango=芒果 peach=水蜜桃
  strawberry=士多啤梨 watermelon=西瓜 lychee@plants+food=荔枝 coconut=椰子 olive=橄欖
  almond=杏仁 walnut=合桃 peanut=花生 chestnut=栗子 bean=紅豆 vanilla=雲呢拿 cinnamon=玉桂
  ginger=生薑 garlic=蒜頭 onion=洋葱 potato=薯仔 sweet-potato@plants+food=番薯 carrot=紅蘿蔔
  cucumber=青瓜 cabbage=椰菜 choy-sum@plants+food=菜心 pumpkin=南瓜

  window=窗門 curtain=窗簾 door@home=大門 key@home=鎖匙 roof=屋頂 rooftop@home+places=天台
  ceiling=天花板 wallpaper=牆紙 tile=階磚 stairs=樓梯 balcony=露台 fence=圍欄 chimney=煙囱
  fireplace=壁爐 heater@home+christmas26=暖爐 kitchen=廚房 apron=圍裙 oven=焗爐 fridge=雪櫃
  air-conditioner@home=冷氣 television@home+science=電視 kettle=水煲 knife=菜刀 spoon=匙羹
  chopsticks@home+food=筷子 cup@home=茶杯 bottle=水樽 bucket=水桶 broom=掃把 soap=番梘
  sponge=海綿 toothbrush@home+body=牙刷 shower=花灑 toilet=廁所 mirror=鏡子 wardrobe=衣櫃
  drawer=櫃桶 shelf=書架 table@home=餐枱 chair=椅子 bench=長櫈 sofa@home=梳化 mattress=床褥
  pillow=枕頭 blanket=毛氈 carpet=地氈 cradle=搖籃 lamp=枱燈 chandelier=吊燈 torch=電筒
  lantern=燈籠 candle=蠟燭 clock=時鐘 telephone=電話 clothes-iron@home=熨斗 napkin=紙巾
  scissors=鉸剪 hammer=鎚仔 pipe=喉管 envelope=信封 umbrella=雨傘 vase=花樽

  forehead=額頭 eyebrow=眼眉 eye@body=眼睛 nose=鼻哥 lip@body=嘴唇 tooth=牙齒 chin=下巴
  beard=鬍鬚 throat=喉嚨 shoulder=膊頭 elbow=手踭 hand@body=手掌 finger=手指 thumb=拇指
  fist=拳頭 knee=膝頭 ankle=腳眼 stomach=肚腩 heart@body=心臟 muscle=肌肉 bone=骨頭
  skull=骷髏頭 skeleton=骨骼 tattoo=紋身 straw-hat@body=草帽 helmet=頭盔 glasses=眼鏡
  mask=面具 scarf@body+christmas26=頸巾 shirt=恤衫 sweater@body+christmas26=冷衫 coat=大褸
  down-jacket@body+christmas26=羽絨 dress=連身裙 cheongsam@body=旗袍 costume=戲服
  uniform=制服 belt=皮帶 button=鈕扣 zipper=拉鏈 pocket=褲袋 stocking@body+christmas26=聖誕襪
  shoe@body+sport=波鞋 glove=手套 backpack=背囊 bag@body=手袋 wallet=銀包 ribbon=絲帶
  necklace=頸鏈 bracelet=手鏈 ring@body=戒指 pearl=珍珠 diamond=鑽石 crown=皇冠 lipstick=唇膏
  perfume=香水 razor=鬚刨 wool=羊毛 leather=皮革

  farmer=農夫 hunter=獵人 butcher=屠夫 cook@jobs=廚師 waiter=侍應 hawker@jobs=小販
  barber=理髮師 plumber=水喉匠 doctor@jobs=醫生 dentist=牙醫 nurse=護士 teacher@jobs=老師
  police-officer@jobs=警察 firefighter@jobs=消防員 lawyer=律師 detective=偵探 cowboy=牛仔
  soldier=士兵 spy=間諜 thief=賊仔 priest=神父 scientist=科學家 astronaut=太空人 artist=畫家
  poet=詩人 singer=歌手 clown=小丑 athlete=運動員 boxer=拳手 jockey@jobs+sport=騎師
  driver=司機 pilot=機師 sailor=水手

  school@places=學校 library@places=圖書館 museum=博物館 hospital@places=醫院
  church@places+christmas26=教堂 temple=廟宇 castle=城堡 palace=皇宮 tomb=墳墓 pyramid=金字塔
  tower=鐵塔 lighthouse=燈塔 gate=鐵閘 bridge=大橋 tunnel=隧道 airport=機場 harbor=港口
  pier@places+transport=碼頭 station@places+transport=車站 elevator=升降機 market@places=街市
  corner-shop@places=士多 estate@places+home=屋邨 factory=工廠 prison=監獄 windmill=風車
  fountain=噴水池 playground=遊樂場 stadium=球場 cinema@arts+places=戲院 camp=營地 tent=帳篷

  car@transport=私家車 taxi=的士 bus=巴士 minibus@transport=小巴 tram@transport=電車
  metro@transport=地鐵 train@transport=火車 wagon=車卡 cable-car@transport=纜車 truck=貨車
  ambulance=救護車 tank=坦克 bicycle=單車 skateboard=滑板 wheel=車轆
  traffic-light@transport=紅綠燈 engine=引擎 airplane=飛機 helicopter=直升機 rocket=火箭
  parachute=降落傘 ferry@transport=渡輪 boat=艇仔 dragon-boat@transport+sport=龍舟
  canoe=獨木舟 submarine=潛水艇 sleigh=雪橇

  microscope=顯微鏡 telescope=望遠鏡 lens=鏡頭 magnet=磁石 battery=電池 antenna=天線
  satellite=衞星 robot=機械人 computer@science=電腦 keyboard=鍵盤 microphone=咪高峰 crystal=水晶
  glass@science+home=玻璃 metal=金屬 steel@science=鋼鐵 gold@science=黃金 silver=白銀
  plastic=塑膠 circle=圓形 square=正方形 triangle=三角形

  painting=油畫 ink-brush@arts=毛筆 pencil=鉛筆 chalk=粉筆 ink=墨水 statue=雕像 marble=雲石
  mosaic=馬賽克 puppet=木偶 comics@arts=漫畫 film@arts=電影 song@arts=歌曲
  cantonese-opera@arts=粵劇 lion-dance@arts+sport=舞獅 orchestra=樂團 piano=鋼琴 violin=小提琴
  cello=大提琴 harp=豎琴 guitar=結他 flute=長笛 trumpet=喇叭 saxophone=色士風 drum=大鼓 bell=鈴鐺

  football@sport=足球 kung-fu@sport+arts=功夫 ski@sport+christmas26=滑雪 trampoline=彈床
  swing@sport=韆鞦 kite=紙鷂 balloon=氣球 toy=玩具 doll=公仔 jigsaw@sport=砌圖 chess=象棋
  playing-cards@sport=啤牌 dice=骰仔 maze=迷宮 arrow=弓箭 flag=國旗 whistle@sport=銀雞
  prize=獎品 trophy=獎盃 medal@sport=金牌

  king@tales=國王 queen@tales=皇后 prince=王子 princess@tales=公主 throne=王座 knight=騎士
  sword=寶劍 shield=盾牌 treasure=寶藏 chest@home+tales=寶箱 cannon=大炮 pirate=海盜
  ninja=忍者 dragon=火龍 unicorn=獨角獸 mermaid=美人魚 fairy=仙女 angel=天使 elf=精靈
  witch=女巫 wizard=巫師 wand@tales=魔法棒 dwarf=小矮人 giant=巨人 ghost=幽靈 vampire=吸血鬼
  hopping-corpse@tales=殭屍 zombie=喪屍 mummy=木乃伊

  bride=新娘 cardboard=紙皮 chain=鐵鏈 diary=日記 dust=灰塵 magazine=雜誌 newspaper=報紙
  stamp=郵票 suitcase=行李箱 tourist=遊客 brick=磚頭 scaffolding@=竹棚 neon@places=霓虹燈
  red-packet@=利是

  gift=禮物 christmas-card@christmas26=聖誕卡 garland=燈飾 ornament=掛飾 snowman@christmas26=雪人
  fireworks@christmas26=煙花
`);
