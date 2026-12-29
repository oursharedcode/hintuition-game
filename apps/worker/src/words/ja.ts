// SPDX-License-Identifier: AGPL-3.0-only
//
// The Japanese list, translated from the English one (D-27). Each card is written as it is in
// everyday Japanese: kanji where that is usual, katakana for loanwords and for the animals and
// plants usually written so, hiragana where that is the norm; two to six characters, so a thing
// whose only word is one kanji (山, 月, 犬) has no card. The entries are explained in `translated.ts`.

import { translated } from './translated.ts';

export const LIST_JA = translated(`
  volcano=火山 lava=溶岩 crater=クレーター canyon=峡谷 cave=洞窟 glacier=氷河 iceberg=氷山
  puddle=水たまり flood=洪水 continent=大陸 map=地図 globe=地球儀 compass=コンパス
  stone=石ころ clay=粘土 coal=石炭 sky=大空 lightning=稲妻 tornado=竜巻 sunset=夕日
  planet=惑星 comet=彗星 meteor=流れ星 galaxy=銀河 sun@earth=太陽 desert@earth=砂漠
  beach@earth+places=砂浜 reef=サンゴ礁 desert-island@earth+tales=無人島 typhoon@earth=台風
  hot-spring@earth+places=温泉 crescent@earth=三日月 full-moon@earth=満月
  autumn-leaves@earth+plants=紅葉

  leaf=葉っぱ root=根っこ grass=芝生 moss=コケ forest=森林 wood=木材 garden=庭園
  greenhouse=温室 wheat=小麦 rose=バラ tulip=チューリップ cactus=サボテン mushroom=キノコ
  holly=ヒイラギ sunflower@plants=ひまわり dandelion@plants=タンポポ hanami@plants=花見
  bonsai@plants+arts=盆栽

  puppy=子犬 kitten@animals=子猫 piglet@animals+tales=子豚 sheep=ヒツジ goat=ヤギ donkey=ロバ
  chicken@animals=ニワトリ duck@animals=アヒル turkey@animals+food+christmas26=七面鳥
  rabbit=ウサギ mouse=ネズミ hamster=ハムスター squirrel=リス beaver=ビーバー
  fox@animals+tales=キツネ raccoon-dog@animals+tales=タヌキ wolf=オオカミ deer=シカ bear@animals=クマ
  lion=ライオン leopard=ヒョウ elephant=ゾウ giraffe=キリン zebra=シマウマ camel=ラクダ
  kangaroo=カンガルー panda=パンダ gorilla=ゴリラ monkey=サル crocodile=ワニ lizard=トカゲ
  snake=ヘビ frog=カエル turtle=カメ snail=カタツムリ worm=ミミズ spider=クモ ant@animals=アリ
  bee=ミツバチ wasp=スズメバチ butterfly=チョウ beetle@animals=カブトムシ dragonfly@animals=トンボ
  bird=小鳥 eagle=ワシ owl=フクロウ parrot=オウム peacock=クジャク penguin=ペンギン swan=白鳥
  crane@animals=ツル crow@animals=カラス feather=羽根 tail=しっぽ goldfish@animals=金魚
  zoo=動物園 aquarium=水族館 cage=ケージ
  whale=クジラ dolphin=イルカ shark=サメ seal=アザラシ octopus@animals+food=タコ jellyfish=クラゲ
  crab=カニ shrimp=エビ lobster=ロブスター salmon=サケ mammoth=マンモス dinosaur=恐竜

  bread=パン cheese=チーズ milk=牛乳 egg=たまご honey=はちみつ jam=ジャム sugar=砂糖
  vinegar=お酢 pepper=コショウ mustard=からし ketchup=ケチャップ yogurt=ヨーグルト soup=スープ
  salad=サラダ noodle=ラーメン spaghetti=スパゲッティ pizza=ピザ hamburger=ハンバーガー
  sandwich=サンドイッチ sausage=ソーセージ toast=トースト cake@food+christmas26=ケーキ
  cookie=クッキー donut=ドーナツ waffle=ワッフル candy=あめ玉 chocolate=チョコレート vanilla=バニラ
  popcorn=ポップコーン ice-cream@food=アイス tea=お茶 coffee@food=コーヒー juice=ジュース
  wine=ワイン menu=メニュー restaurant=レストラン picnic=ピクニック rice=お米
  soy-sauce@food=しょうゆ curry@food=カレー sushi@food=寿司 tempura@food=天ぷら
  rice-ball@food=おにぎり miso-soup@food=みそ汁 natto@food=納豆 tofu@food=豆腐 bento@food=弁当
  apple=リンゴ banana=バナナ cherry=さくらんぼ grape=ブドウ lemon=レモン mango=マンゴー
  peach=モモ strawberry=イチゴ watermelon=スイカ mandarin@food+plants+christmas26=みかん
  coconut=ココナッツ olive=オリーブ almond=アーモンド walnut=クルミ peanut=ピーナッツ
  ginger=ショウガ garlic=ニンニク onion=タマネギ potato=ジャガイモ carrot=ニンジン
  cucumber=キュウリ cabbage=キャベツ pumpkin=カボチャ bean=大豆

  roof=屋根 tile=タイル ceiling=天井 stairs=階段 balcony=ベランダ fence=フェンス kitchen=台所
  oven=オーブン fridge=冷蔵庫 kettle=やかん knife=包丁 spoon=スプーン fork@home=フォーク
  chopsticks@home+food=お箸 bottle=ペットボトル tray=お盆 basket=かご bucket=バケツ
  broom@home+tales=ほうき brush@home=ブラシ sponge=スポンジ soap=石けん shower=シャワー
  bath@home=お風呂 toilet=トイレ pipe=パイプ
  wardrobe=タンス drawer=引き出し shelf=本棚 chair=椅子 table@home=テーブル bench=ベンチ
  bed@home=ベッド mattress=マットレス futon@home=布団 blanket=毛布 hammock=ハンモック
  carpet@home+tales=じゅうたん curtain=カーテン wallpaper=壁紙 lamp@home+tales=ランプ
  chandelier=シャンデリア lantern=提灯 torch=懐中電灯 candle=ろうそく fireplace=暖炉 chimney=煙突
  clock=時計 telephone=電話 tv@home+science=テレビ door@home=ドア key@home=カギ
  clothes-iron@home=アイロン scissors=ハサミ hammer=金づち shovel=スコップ ladder=はしご
  envelope=封筒 vase=花瓶 apron=エプロン kotatsu@home+christmas26=こたつ shoji@home=障子

  chin=あご forehead=おでこ eyebrow=眉毛 throat=のど elbow=ひじ thumb=親指
  fist=げんこつ knee=ひざ ankle=足首 stomach=お腹 heart@body=心臓 muscle=筋肉 skull=ドクロ
  skeleton=ガイコツ beard=ひげ
  hat=帽子 helmet=ヘルメット glasses=メガネ mask=マスク scarf@body+christmas26=マフラー
  shirt=シャツ sweater=セーター dress=ワンピース veil=ベール coat=コート costume=衣装 uniform=制服
  kimono@body=着物 cotton@body=木綿 wool=ウール button=ボタン zipper=ファスナー pocket=ポケット
  belt=ベルト sock@body+christmas26=靴下 boot@body+christmas26=長靴 glove=手袋 mitten=ミトン
  backpack=リュック school-bag@body=ランドセル bag@body=カバン wallet=財布 ribbon=リボン
  necklace=ネックレス bracelet=ブレスレット ring@body=指輪 pearl=真珠 diamond=ダイヤ
  emerald=エメラルド crown=王冠 lipstick=口紅 perfume=香水

  farmer=農家 hunter=猟師 fisherman@jobs=漁師 butcher=肉屋 barber=床屋 waiter=ウェイター
  plumber=配管工 carpenter@jobs=大工 nurse=看護師 doctor@jobs=医師 dentist=歯医者
  surgeon=外科医 cook@jobs=料理人 teacher@jobs=先生 police-officer@jobs=警察官
  firefighter@jobs=消防士 lawyer=弁護士 detective=探偵 cowboy=カウボーイ sheriff=保安官 soldier=兵士
  spy=スパイ thief=泥棒 priest=神父 monk@jobs=お坊さん scientist=科学者 astronaut=宇宙飛行士
  artist=画家 poet=詩人 singer=歌手 clown=ピエロ athlete=選手 boxer=ボクサー pilot=パイロット
  driver=運転手 sailor=船乗り sumo-wrestler@jobs+sport=力士 samurai@jobs+tales=武士 pirate=海賊

  airport=空港 tunnel=トンネル castle=お城 palace=宮殿 tomb=お墓 pyramid=ピラミッド
  temple=お寺 shrine@places=神社 torii@places=鳥居 mosque=モスク church@places+christmas26=教会
  arch=アーチ dome=ドーム tower=タワー museum=博物館 theatre@arts+places=劇場 cinema@arts+places=映画館
  circus@arts+places=サーカス factory=工場 prison=刑務所 windmill=風車 lighthouse=灯台
  fountain=噴水 playground=公園 stadium=スタジアム sauna=サウナ camp=キャンプ tent=テント
  elevator=エレベーター school@places=学校 market@places=市場 hospital@places=病院
  library@places=図書館 convenience-store@places+food=コンビニ food-stall@places+food=屋台

  car@transport=自動車 taxi=タクシー truck=トラック bus=バス ambulance=救急車
  fire-engine@transport=消防車 tractor=トラクター tank=戦車 motorcycle=バイク bicycle=自転車
  saddle@transport=サドル skateboard=スケボー traffic-light@transport=信号 train@transport=電車
  bullet-train@transport=新幹線 carriage@transport+tales=馬車 wheel=車輪 engine=エンジン
  airplane=飛行機 helicopter=ヘリコプター propeller=プロペラ rocket=ロケット parachute=パラシュート
  boat=ボート canoe=カヌー submarine=潜水艦 mast=マスト anchor=イカリ sleigh=そり

  microscope=顕微鏡 telescope=望遠鏡 lens=レンズ magnet=磁石 battery=電池
  light-bulb@science+home=電球 antenna=アンテナ satellite=衛星 robot=ロボット
  computer@science=パソコン smartphone@science=スマホ keyboard=キーボード microphone=マイク
  pendulum=振り子 crystal=水晶 metal=金属 plastic=プラスチック square=四角
  triangle=三角 spiral=うずまき

  painting=絵画 paintbrush@arts=絵筆 pencil=鉛筆 chalk=チョーク ink=インク
  statue=銅像 marble=大理石 picture-book@arts=絵本 manga@arts=漫画 origami@arts=折り紙
  calligraphy@arts=書道 orchestra=オーケストラ piano=ピアノ violin=バイオリン cello=チェロ
  guitar=ギター harp=ハープ flute=フルート trumpet=トランペット saxophone=サックス
  horn@arts=ホルン drum=太鼓 bell=ベル dance@arts=踊り karaoke@arts=カラオケ kabuki@arts=歌舞伎

  chess=チェス shogi@sport=将棋 dice=サイコロ doll=人形 balloon=風船 flag=国旗
  prize=賞品 trophy=トロフィー medal@sport=メダル whistle@sport=ホイッスル ski=スキー
  skates@sport+christmas26=スケート trampoline=トランポリン swing@sport=ブランコ
  slide@sport+places=すべり台 maze=迷路 arrow=弓矢 hide-and-seek@sport=かくれんぼ
  kendama@sport=けん玉 ball@sport=ボール sumo@sport=相撲 karate@sport=空手 baseball@sport=野球
  soccer@sport=サッカー sports-day@sport=運動会 fireworks@sport=花火 bubble@sport=シャボン玉
  toy=おもちゃ

  king@tales=王様 queen@tales=女王 prince=王子 princess@tales=お姫様 knight=騎士 throne=王座
  treasure=宝物 chest@home+tales=宝箱 cannon=大砲 ninja=忍者 katana@tales=日本刀
  dragon=ドラゴン unicorn=ユニコーン mermaid=人魚 fairy=妖精 angel=天使 witch=魔女
  wizard=魔法使い wand@tales=ステッキ dwarf=小人 giant=巨人 ghost=幽霊 vampire=吸血鬼
  mummy=ミイラ zombie=ゾンビ yokai@tales=妖怪 kappa@tales=河童 beckoning-cat@home+tales=招き猫
  elf=エルフ

  brick=レンガ cardboard=段ボール bride=花嫁 chain=チェーン knot=結び目 cork=コルク diary=日記
  dust=ほこり magazine=雑誌 newspaper=新聞 letter@=手紙 stamp=切手 parcel=小包
  suitcase=スーツケース tourist=観光客

  gift=プレゼント ornament=オーナメント tinsel=モール wreath=リース
  pine-cone@plants+christmas26=松ぼっくり christmas-tree@christmas26=ツリー
  reindeer@animals+christmas26=トナカイ snowman@christmas26=雪だるま
  snowball-fight@christmas26+sport=雪合戦 snow-hut@christmas26+earth=かまくら
  blizzard@christmas26+earth=吹雪 icicle=つらら cinnamon=シナモン chestnut@food+christmas26=甘栗
  roast-chicken@christmas26+food=チキン
  new-year-card@christmas26=年賀状 pine-decoration@christmas26+plants=門松
  mirror-mochi@christmas26+food=鏡餅 osechi@christmas26+food=おせち zoni@christmas26+food=お雑煮
  new-year-money@christmas26=お年玉 shrine-visit@christmas26+places=初詣
  new-year-soba@christmas26+food=年越しそば lucky-bag@christmas26=福袋
  battledore@christmas26+sport=羽子板 kite@sport+christmas26=凧あげ
  spinning-top@christmas26+sport=こま karuta@christmas26+sport=かるた
  lion-dance@christmas26+arts=獅子舞 fortune-slip@christmas26=おみくじ
`);
