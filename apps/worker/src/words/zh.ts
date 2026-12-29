// SPDX-License-Identifier: AGPL-3.0-only
//
// The Chinese list, in Simplified characters and mainland usage, translated from the English one
// (D-27). Every card is two to four Han characters: the everyday two-character word where there
// is one (月亮, 老虎), and no card for a thing whose only natural name is a single character.
// The entries are explained in `translated.ts`.

import { translated } from './translated.ts';

export const LIST_ZH = translated(`
  mountain=山峰 canyon=峡谷 valley=山谷 cave=山洞 cliff=悬崖 volcano=火山 lava=岩浆 glacier=冰川
  iceberg=冰山 lake=湖泊 pond=池塘 puddle=水坑 swamp=沼泽 mud=泥巴 waterfall=瀑布 ocean=海洋
  flood=洪水 map=地图 globe=地球仪 compass=指南针 stone=石头 coal=煤炭 sky=天空 cloud=云朵
  storm=暴风雨 thunder=雷声 lightning=闪电 tornado=龙卷风 rainbow=彩虹 sunset=夕阳 moon=月亮
  planet=行星 comet=彗星 meteor=流星 galaxy=银河 star=星星 sun@earth=太阳 desert@earth=沙漠
  island@earth=海岛 river@earth=河流 beach@earth+places=沙滩 typhoon@earth=台风

  tree=大树 branch=树枝 leaf=树叶 seed=种子 moss=青苔 flower=鲜花 rose=玫瑰 tulip=郁金香
  orchid=兰花 cactus=仙人掌 bamboo=竹子 mushroom=蘑菇 forest=森林 wood=木头 garden=花园
  greenhouse=温室 wreath=花环 holly=冬青 cotton=棉花 wheat=小麦 pine=松树 lotus@plants=荷花
  peony@plants=牡丹

  bull=公牛 cow@animals=奶牛 goat=山羊 sheep=绵羊 pig=小猪 donkey=毛驴 rooster=公鸡 goose=大鹅
  duck@animals=鸭子 turkey@animals+food+christmas26=火鸡 rabbit=兔子 mouse=老鼠 hamster=仓鼠
  puppy=小狗 cat@animals=猫咪 fox=狐狸 wolf@animals+tales=大灰狼 deer=梅花鹿
  reindeer@animals+christmas26=驯鹿 squirrel=松鼠 hedgehog=刺猬 lion=狮子 tiger=老虎 leopard=豹子
  elephant=大象 giraffe=长颈鹿 zebra=斑马 camel=骆驼 kangaroo=袋鼠 panda=熊猫 gorilla=大猩猩
  monkey=猴子 crocodile=鳄鱼 lizard=蜥蜴 frog=青蛙 turtle=乌龟 snail=蜗牛 worm=蚯蚓 spider=蜘蛛
  scorpion=蝎子 ant@animals=蚂蚁 bee=蜜蜂 wasp=黄蜂 mosquito=蚊子 butterfly=蝴蝶 bird=小鸟
  eagle=老鹰 owl=猫头鹰 parrot=鹦鹉 peacock=孔雀 penguin=企鹅 swan=天鹅 crane@animals+tales=仙鹤
  nest=鸟巢 feather=羽毛 wing=翅膀 paw=爪子 tail=尾巴 cage=笼子 zoo=动物园 aquarium=水族馆
  whale=鲸鱼 dolphin=海豚 shark=鲨鱼 seal=海豹 octopus=章鱼 jellyfish=水母 crab=螃蟹 lobster=龙虾
  shrimp=大虾 oyster=生蚝 salmon=三文鱼 goldfish@animals=金鱼 dinosaur=恐龙 egg=鸡蛋

  bread=面包 toast=吐司 cheese=奶酪 milk=牛奶 honey=蜂蜜 jam=果酱 ketchup=番茄酱 sugar=白糖
  salt=食盐 pepper=胡椒 yogurt=酸奶 salad=沙拉 noodle=面条 rice=米饭 pizza=披萨 hamburger=汉堡
  sandwich=三明治 sausage=香肠 cake=蛋糕 cookie=饼干 donut=甜甜圈 candy=糖果 chocolate=巧克力
  popcorn=爆米花 tea=茶叶 juice=果汁 wine=红酒 menu=菜单 restaurant=餐厅 picnic=野餐
  apple@plants+food+christmas26=苹果 banana=香蕉 cherry=樱桃 grape=葡萄 lemon=柠檬 mango=芒果
  peach=桃子 strawberry=草莓 watermelon=西瓜 coconut=椰子 olive=橄榄 walnut=核桃 almond=杏仁
  peanut=花生 chestnut=栗子 cinnamon=肉桂 vanilla=香草 ginger=生姜 garlic=大蒜 onion=洋葱
  potato=土豆 carrot=胡萝卜 cucumber=黄瓜 cabbage=白菜 pumpkin=南瓜 bean=豆子
  chili@plants+food=辣椒 tomato@plants+food=西红柿 corn@plants+food=玉米
  dumpling@food+christmas26=饺子 steamed-bun@food=包子 tofu@food=豆腐 hot-pot@food=火锅
  mooncake@food=月饼 zongzi@food=粽子 tangyuan@food+christmas26=汤圆
  candied-haws@food+christmas26=糖葫芦 gingerbread@food+christmas26=姜饼 milk-tea@food=奶茶
  coffee@food=咖啡 ice-cream@food=冰淇淋

  window=窗户 roof=屋顶 wallpaper=壁纸 stairs=楼梯 balcony=阳台 fence=篱笆 kitchen=厨房
  oven=烤箱 fridge=冰箱 kettle=水壶 teapot@home=茶壶 knife=菜刀 spoon=勺子 chopsticks@home+food=筷子
  cup@home=杯子 jar=罐子 bottle=瓶子 basket=篮子 bucket=水桶 broom=扫帚 shovel=铲子
  brush@home=刷子 sponge=海绵 soap=肥皂 toilet=卫生间 tile=瓷砖 mirror=镜子 wardrobe=衣柜
  drawer=抽屉 shelf=书架 table@home=桌子 chair=椅子 bench=长椅 sofa@home=沙发 carpet=地毯
  curtain=窗帘 lamp=台灯 chandelier=吊灯 lantern@home+christmas26=灯笼 candle=蜡烛 torch=手电筒
  fireplace=壁炉 chimney=烟囱 clock=时钟 telephone=电话 tv@home+science=电视 pillow=枕头
  blanket=毯子 mattress=床垫 cradle=摇篮 hammock=吊床 scissors=剪刀 hammer=锤子 ladder=梯子
  pipe=水管 key@home=钥匙 envelope=信封 umbrella=雨伞 fan@home+arts=扇子 vase=花瓶 apron=围裙
  ceiling=天花板 clothes-iron@home=熨斗 nutcracker=胡桃夹子

  nose=鼻子 mouth=嘴巴 tongue=舌头 tooth=牙齿 eye@body=眼睛 ear@body=耳朵 hair@body=头发
  chin=下巴 forehead=额头 eyebrow=眉毛 throat=喉咙 shoulder=肩膀 finger=手指 thumb=拇指
  fist=拳头 knee=膝盖 ankle=脚踝 stomach=肚子 heart@body=心脏 muscle=肌肉 bone=骨头
  skeleton@body+tales=骷髅 beard=胡子 razor=剃须刀 tattoo=纹身 hat=帽子 helmet=头盔 glasses=眼镜
  face-mask@body=口罩 veil=面纱 scarf=围巾 shirt=衬衫 sweater=毛衣 dress=连衣裙 qipao@body=旗袍
  coat=外套 trousers@body=裤子 uniform=制服 belt=腰带 button=纽扣 pocket=口袋
  sock@body+christmas26=袜子 shoe=鞋子 glove@body+sport+christmas26=手套 backpack=背包
  wallet=钱包 ribbon=丝带 silk@body=丝绸 necklace=项链 bracelet=手镯 ring@body=戒指
  pearl=珍珠 diamond=钻石 crown=王冠 mask=面具 lipstick=口红 perfume=香水 wool=羊毛
  zipper=拉链

  farmer=农民 hunter=猎人 barber=理发师 waiter=服务员 cook@jobs=厨师 doctor@jobs=医生
  nurse=护士 dentist=牙医 teacher@jobs=老师 police-officer@jobs=警察 lawyer=律师
  detective=侦探 cowboy=牛仔 soldier=士兵 spy=间谍 thief=小偷 monk@jobs+tales=和尚
  plumber=管道工 scientist=科学家 astronaut=宇航员 artist=画家 poet=诗人 singer=歌手
  clown=小丑 athlete=运动员 boxer=拳击手 driver=司机 pilot=飞行员 sailor=水手
  courier@jobs+transport=快递员 pirate=海盗 gladiator=角斗士

  airport=机场 harbor=港口 station@places+transport=车站 bridge=桥梁 tunnel=隧道 gate=大门
  castle=城堡 palace=宫殿 tomb=坟墓 pyramid=金字塔 temple=寺庙 pagoda@places+tales=宝塔
  mosque=清真寺 museum=博物馆 library@places=图书馆 school@places=学校 hospital@places=医院
  supermarket@places+food=超市 cinema@arts+places=电影院 park@places+plants=公园 factory=工厂
  prison=监狱 windmill=风车 lighthouse=灯塔 fountain=喷泉 playground=游乐场 stadium=体育场
  tent=帐篷 elevator=电梯

  car@transport=汽车 taxi=出租车 truck=卡车 bus=公交车 ambulance=救护车 tractor=拖拉机
  tank=坦克 motorcycle=摩托车 bicycle=自行车 skateboard=滑板 wheel=车轮 engine=发动机
  traffic-light@transport=红绿灯 train@transport=火车 high-speed-rail@transport=高铁
  subway@transport=地铁 wagon=车厢 airplane=飞机 helicopter=直升机 propeller=螺旋桨
  parachute=降落伞 rocket=火箭 ship@transport=轮船 canoe=独木舟
  dragon-boat@transport+sport=龙舟 anchor=船锚 submarine=潜水艇 sleigh=雪橇

  microscope=显微镜 telescope=望远镜 lens@science+arts=镜头 magnet=磁铁 battery=电池
  antenna=天线 satellite=卫星 robot=机器人 computer@science=电脑 keyboard=键盘
  mobile@science+home=手机 microphone=话筒 abacus@science=算盘 pendulum=钟摆 crystal=水晶
  metal=金属 iron@science=钢铁 gold@science=黄金 silver=白银 bronze=青铜 plastic=塑料
  circle=圆形 square=正方形 triangle=三角形 cube=立方体

  painting=油画 pencil=铅笔 chalk=粉笔 ink=墨水 writing-brush@arts=毛笔 calligraphy@arts=书法
  paper-cutting@arts=剪纸 porcelain@arts+home=瓷器 statue=雕像 marble=大理石 mosaic=马赛克
  puppet=木偶 opera@arts=戏曲 orchestra=乐队 piano=钢琴 violin=小提琴 cello=大提琴 guitar=吉他
  saxophone=萨克斯 erhu@arts=二胡 flute=笛子 trumpet=小号 drum=架子鼓 bell=铃铛 song@arts=歌曲
  dance@arts=舞蹈 book@arts=书本

  chess=象棋 go@sport=围棋 mahjong@sport=麻将 dice=骰子 doll=洋娃娃 toy=玩具 balloon=气球
  kite=风筝 shuttlecock@sport=毽子 swing@sport=秋千 football@sport=足球 basketball@sport=篮球
  table-tennis@sport=乒乓球 tai-chi@sport=太极 kung-fu@sport=功夫 flag=旗子 target=靶子
  prize=奖品 trophy=奖杯 ski=滑雪板 trampoline=蹦床 maze=迷宫 arrow=弓箭

  king@tales=国王 queen@tales=王后 emperor@tales=皇帝 prince=王子 princess@tales=公主
  knight=骑士 sword=宝剑 shield=盾牌 throne=王座 treasure=宝藏 cannon=大炮 ninja=忍者
  unicorn=独角兽 phoenix@tales=凤凰 mermaid=美人鱼 fairy=仙女 immortal@tales=神仙 angel=天使
  witch=女巫 wizard=巫师 dwarf=小矮人 giant=巨人 monster@tales=妖怪 ghost=幽灵 vampire=吸血鬼
  mummy=木乃伊 zombie=僵尸 elf=精灵

  bride=新娘 bubble=泡泡 dust=灰尘 magazine=杂志 newspaper=报纸 parcel=包裹 smoke=烟雾
  stamp=邮票 suitcase=行李箱 tourist=游客 brick=砖头 chain=铁链 diary=日记 tower-crane@=吊车

  gift=礼物 garland=拉花 fairy-lights@christmas26+home=彩灯 greeting-card@christmas26=贺卡
  christmas-tree@christmas26=圣诞树 snowman@christmas26=雪人 snowball@christmas26+sport=雪球
  snowflake@christmas26+earth=雪花 down-jacket@christmas26+body=羽绒服 fireworks@christmas26=烟花
  firecracker@christmas26=鞭炮 red-envelope@christmas26=红包 spring-couplet@christmas26=春联
`);
