// SPDX-License-Identifier: AGPL-3.0-only
//
// The Persian list, translated from the English one (D-27). Persian of Iran in Persian letters
// (ک and ی, not the Arabic forms), singular, without vowel marks, with a half-space only where the
// spelling needs one, and no two-letter words (پل, گل). Its Christmas26 is also Yalda night. The
// entries are explained in `translated.ts`.

import { translated } from './translated.ts';

export const LIST_FA = translated(`
  mountain=کوه hill=تپه valley=دره canyon=تنگه cave=غار cliff=پرتگاه volcano=آتشفشان lava=گدازه
  lake=دریاچه pond=برکه swamp=باتلاق waterfall=آبشار ocean=اقیانوس flood=سیل river@earth=رودخانه
  island@earth=جزیره desert@earth=کویر stone=سنگ coal=زغال continent=قاره map=نقشه
  globe@earth+food=کره compass=قطب‌نما earthquake@earth=زلزله sky=آسمان cloud=ابر rain@earth=باران
  snow=برف frost=یخبندان icicle=قندیل storm=طوفان thunder=رعد lightning@earth+science=برق
  tornado=گردباد rainbow=رنگین‌کمان sun@earth=خورشید sunset=غروب moon=ماه star=ستاره
  planet=سیاره comet=دنباله‌دار meteor=شهاب galaxy=کهکشان

  tree=درخت tree-trunk@plants+body=تنه branch=شاخه leaf=برگ root=ریشه seed=دانه grass=چمن moss=خزه
  blossom@plants=شکوفه tulip=لاله sunflower@plants=آفتابگردان orchid=ارکیده cactus=کاکتوس
  bamboo=بامبو cypress@plants=سرو plane-tree@plants=چنار palm-tree@plants=نخل pine=کاج
  mushroom=قارچ forest=جنگل wood=چوب garden=باغچه greenhouse=گلخانه vineyard=تاکستان cotton=پنبه
  wheat=گندم

  horse=اسب donkey=الاغ cow@animals=گاو sheep=گوسفند pig=خوک rooster=خروس chicken=مرغ goose=غاز
  turkey=بوقلمون rabbit=خرگوش hamster=همستر mouse=موش cat@animals=گربه fox=روباه wolf=گرگ
  bear@animals=خرس deer@animals+christmas26=گوزن squirrel=سنجاب hedgehog=خارپشت
  lion@animals+food+home=شیر tiger=ببر leopard=پلنگ elephant=فیل trunk@animals=خرطوم
  giraffe=زرافه zebra=گورخر kangaroo=کانگورو camel=شتر panda=پاندا gorilla=گوریل monkey=میمون
  crocodile=تمساح snake=مار frog=قورباغه turtle=لاک‌پشت snail=حلزون worm@animals+body=کرم
  spider=عنکبوت scorpion=عقرب ant@animals=مورچه bee=زنبور butterfly=پروانه mosquito=پشه
  bird=پرنده eagle=عقاب owl=جغد parrot=طوطی peacock=طاووس penguin=پنگوئن nightingale@animals=بلبل
  nest=لانه paw=پنجه cage=قفس zoo=باغ‌وحش aquarium=آکواریوم whale=نهنگ dolphin=دلفین shark=کوسه
  octopus=هشت‌پا crab=خرچنگ oyster=صدف shrimp=میگو dinosaur=دایناسور mammoth=ماموت

  bread=نان lavash@food=لواش cheese=پنیر honey=عسل jam=مربا sugar=شکر salt=نمک pepper=فلفل
  mustard=خردل vinegar=سرکه yogurt=ماست doogh@food=دوغ soup=سوپ salad=سالاد noodle=رشته
  pasta@food=ماکارونی pizza=پیتزا sandwich=ساندویچ sausage=سوسیس kebab@food=کباب cake=کیک
  cookie=بیسکویت donut=دونات candy=آب‌نبات chocolate=شکلات ice-cream@food=بستنی tea=چای
  coffee@food=قهوه juice=آب‌میوه hamburger=همبرگر menu=منو restaurant=رستوران
  pastry-shop@food+places=قنادی picnic=پیک‌نیک apple=سیب banana=موز cherry=گیلاس grape=انگور
  orange@food+plants=پرتقال lemon=لیمو mango=انبه peach=هلو strawberry=توت‌فرنگی
  date-fruit@food+plants=خرما watermelon@plants+food+christmas26=هندوانه coconut=نارگیل olive=زیتون
  almond=بادام walnut=گردو pistachio@food+plants=پسته chestnut=شاه‌بلوط vanilla=وانیل
  ginger=زنجبیل cinnamon=دارچین saffron@food+plants=زعفران barberry@food+plants=زرشک garlic=سیر
  onion=پیاز carrot=هویج cucumber=خیار tomato@food+plants=گوجه eggplant@food+plants=بادمجان
  cabbage=کلم pumpkin=کدو bean=لوبیا rice@food+science=برنج

  window=پنجره roof=پشت‌بام ceiling=سقف stairs=پله balcony=بالکن fence=نرده kitchen=آشپزخانه
  fridge=یخچال stove@home=اجاق kettle=کتری samovar@home=سماور teapot@home=قوری spoon=قاشق
  fork@home=چنگال knife=چاقو tray=سینی bottle=بطری jar=شیشه napkin=دستمال barrel=بشکه
  basket=سبد bucket=سطل broom=جارو brush=برس sponge=اسفنج soap=صابون shower=دوش toilet=توالت
  bath@home+places=حمام tile=کاشی mirror=آینه wardrobe=کمد drawer=کشو chair=صندلی bench=نیمکت
  table@home=میز carpet=قالی curtain=پرده chandelier=لوستر lamp=چراغ lantern=فانوس candle=شمع
  torch=مشعل fireplace=شومینه chimney=دودکش clock=ساعت telephone=تلفن key@home=کلید pillow=بالش
  blanket=پتو mattress=تشک cradle=گهواره needle=سوزن scissors=قیچی hammer=چکش ladder=نردبان
  envelope=پاکت umbrella=چتر vase=گلدان apron=پیش‌بند courtyard-pool@home+places=حوض

  eye@body=چشم eyebrow=ابرو nose=بینی mouth=دهان tongue=زبان tooth=دندان chin=چانه forehead=پیشانی
  face@body=صورت throat=گلو shoulder@body+home=شانه elbow=آرنج finger=انگشت thumb=شست fist=مشت
  knee=زانو ankle=قوزک stomach=شکم heart@body=قلب lung=ریه muscle=عضله bone=استخوان skull=جمجمه
  skeleton=اسکلت mustache=سبیل tattoo=خالکوبی hat=کلاه headscarf@body=روسری glasses=عینک
  scarf=شال‌گردن shirt=پیراهن sweater=پلیور coat=پالتو trousers@body=شلوار belt=کمربند button=دکمه
  pocket=جیب zipper=زیپ sock@body+christmas26=جوراب shoe=کفش glove@body+sport+christmas26=دستکش
  backpack=کوله‌پشتی bag@body=کیف ring@body=حلقه necklace=گردنبند bracelet=دستبند pearl=مروارید
  diamond=الماس emerald=زمرد crown=تاج mask=ماسک lipstick=ماتیک perfume=عطر razor=تیغ
  leather=چرم wool=پشم

  farmer=کشاورز shepherd@jobs=چوپان hunter=شکارچی butcher=قصاب barber=آرایشگر tailor@jobs=خیاط
  carpenter@jobs=نجار plumber=لوله‌کش waiter=گارسون driver=راننده pilot=خلبان sailor=ملوان
  doctor@jobs=دکتر nurse=پرستار surgeon=جراح teacher@jobs=معلم police-officer@jobs=پلیس
  firefighter@jobs=آتش‌نشان lawyer=وکیل detective=کارآگاه sheriff=کلانتر cowboy=کابوی
  soldier=سرباز spy=جاسوس thief=دزد priest=کشیش scientist=دانشمند astronaut=فضانورد
  artist=هنرمند poet=شاعر singer=خواننده clown=دلقک athlete=ورزشکار boxer=بوکسور
  gladiator=گلادیاتور referee@jobs+sport=داور

  airport=فرودگاه harbor=بندر station@places+transport=ایستگاه street@places+transport=خیابان
  village@places=روستا market@places=بازار caravanserai@places=کاروانسرا school@places=مدرسه
  museum=موزه cinema@arts+places=سینما park@places+sport=پارک stadium=ورزشگاه
  zurkhaneh@places+sport=زورخانه sauna=سونا camp=اردو tent@places+sport+body=چادر castle=قلعه
  palace=کاخ tower=برج gate@places+sport=دروازه arch=طاق dome=گنبد mosque=مسجد temple=معبد
  monastery=صومعه tomb=قبر pyramid@places+science=هرم factory=کارخانه prison=زندان barn=انبار
  windmill=آسیاب fountain=فواره elevator=آسانسور tunnel=تونل

  car@transport=ماشین taxi=تاکسی bus=اتوبوس truck=کامیون ambulance=آمبولانس tractor=تراکتور
  tank=تانک engine=موتور bicycle=دوچرخه train@transport=قطار wagon=واگن subway@transport=مترو
  chariot=ارابه saddle=زین sleigh=سورتمه airplane=هواپیما
  helicopter=هلیکوپتر spaceship@transport+science=فضاپیما boat=قایق ship@transport+sport=کشتی
  submarine=زیردریایی anchor=لنگر mast=دکل

  microscope=میکروسکوپ telescope=تلسکوپ lens@science+food=عدسی camera@science+arts=دوربین
  magnet=آهن‌ربا battery=باتری antenna=آنتن robot=ربات computer@science=کامپیوتر keyboard=کیبورد
  microphone=میکروفون crystal=بلور metal=فلز gold@science+body=طلا silver=نقره bronze=برنز
  plastic=پلاستیک circle=دایره square=مربع triangle=مثلث cube=مکعب

  painting=نقاشی paintbrush@arts=قلم‌مو pencil=مداد ink=جوهر calligraphy@arts=خوشنویسی
  statue=مجسمه marble=مرمر book@arts=کتاب poem@arts=شعر song@arts=آهنگ dance@arts=رقص
  orchestra=ارکستر piano=پیانو violin=ویولن guitar=گیتار flute=فلوت
  trumpet=شیپور drum=طبل santur@arts=سنتور kamancheh@arts=کمانچه tonbak@arts=تنبک bell=زنگ

  chess=شطرنج dice=تاس doll=عروسک toy=اسباب‌بازی balloon=بادکنک kite=بادبادک slide@sport=سرسره
  ski=اسکی flag=پرچم target=هدف arrow=تیر prize=جایزه trophy=جام medal@sport=مدال
  whistle@sport=سوت spinning-top@sport=فرفره maze=هزارتو

  king@tales=پادشاه queen@tales=ملکه prince=شاهزاده princess@tales=پرنسس knight=شوالیه
  sword=شمشیر shield=سپر throne@tales+home=تخت treasure=گنج chest@home+tales=صندوق
  cannon@tales+sport=توپ ninja=نینجا dragon=اژدها unicorn=تک‌شاخ fairy=پری angel=فرشته
  witch=ساحره wizard=جادوگر spell@tales=طلسم dwarf=کوتوله giant=غول div@tales=دیو ghost=روح
  vampire=خون‌آشام mummy=مومیایی zombie=زامبی

  ash=خاکستر brick=آجر bubble=حباب cardboard=مقوا chain=زنجیر crane=جرثقیل dust=غبار hole=سوراخ
  knot=گره magazine=مجله newspaper=روزنامه parcel=بسته powder=پودر stamp=تمبر suitcase=چمدان
  tourist=گردشگر

  gift=هدیه garland=ریسه ribbon=روبان winter@christmas26+earth=زمستان
  pomegranate@christmas26+food+plants=انار mixed-nuts@christmas26+food=آجیل
  fortune-telling@christmas26=فال korsi@christmas26+home=کرسی
  heater@christmas26+home=بخاری beet@christmas26+food=لبو fireworks@christmas26=آتش‌بازی
`);
