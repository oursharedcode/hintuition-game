// SPDX-License-Identifier: AGPL-3.0-only
//
// The Arabic list, translated from the English one (D-27). Modern Standard Arabic without harakat
// or the article, in the singular (fruit, vegetables and grains in their collective form: تفاح,
// بصل; nouns like قاضي keep their final ي), three letters or more. The entries are explained in
// `translated.ts`.

import { translated } from './translated.ts';

export const LIST_AR = translated(`
  mountain=جبل hill=تلة canyon=أخدود cave@earth+tales+christmas26=مغارة crater=فوهة volcano=بركان
  lava=حمم lake=بحيرة pond=بركة swamp=مستنقع mud=طين waterfall=شلال ocean=محيط sea@earth=بحر
  river@earth=نهر island@earth=جزيرة beach@earth+places=شاطئ desert@earth=صحراء
  oasis@earth+places=واحة sand@earth=رمل valley=وادي land@earth=أرض flood=فيضان continent=قارة
  map=خريطة compass=بوصلة stone=حجر coal=فحم coral@earth+animals=مرجان sky=سماء sun@earth=شمس
  moon=قمر crescent@earth=هلال cloud=سحابة fog=ضباب rain@earth+christmas26=مطر wind@earth=ريح
  storm=عاصفة thunder=رعد lightning=برق tornado=إعصار sunset=غروب planet=كوكب comet=مذنب
  meteor=نيزك galaxy=مجرة

  tree@plants+christmas26=شجرة tree-trunk@plants=جذع branch=غصن leaf@plants+arts=ورقة
  root@plants+science=جذر seed=بذرة grass=عشب moss=طحلب flower=زهرة rose=وردة
  jasmine@plants=ياسمين cactus=صبار bamboo=خيزران palm-tree@plants=نخلة mushroom=فطر forest=غابة
  wood=خشب garden=حديقة vineyard=كرم cotton=قطن wheat=قمح

  horse=حصان donkey=حمار bull=ثور cow@animals=بقرة goat=ماعز sheep=خروف rooster=ديك chicken=دجاجة
  goose=إوزة rabbit=أرنب mouse@animals+science=فأرة cat@animals=قطة dog@animals=كلب puppy=جرو
  fox=ثعلب wolf=ذئب gazelle@animals=غزال squirrel=سنجاب hedgehog=قنفذ lion=أسد tiger=نمر
  cheetah@animals=فهد elephant=فيل trunk@animals+home=خرطوم giraffe=زرافة camel=جمل kangaroo=كنغر
  panda=باندا gorilla=غوريلا monkey=قرد crocodile=تمساح lizard=سحلية snake=ثعبان frog=ضفدع
  turtle=سلحفاة snail=حلزون worm=دودة spider=عنكبوت scorpion=عقرب bee=نحلة wasp=دبور
  ant@animals=نملة mosquito=بعوضة butterfly=فراشة bird=عصفور eagle=نسر falcon@animals=صقر owl=بومة
  crow@animals=غراب hoopoe@animals=هدهد parrot=ببغاء peacock=طاووس penguin=بطريق swan=بجعة
  feather@animals+arts=ريشة wing=جناح claw@animals=مخلب tail=ذيل horn@animals=قرن cage=قفص
  egg=بيضة fish@animals+food=سمكة whale=حوت dolphin=دلفين shark=قرش seal=فقمة octopus=أخطبوط
  crab=سلطعون oyster=محارة mammoth=ماموث dinosaur=ديناصور

  bread=خبز cheese=جبن milk=حليب honey=عسل jam=مربى sugar=سكر salt=ملح pepper=فلفل mustard=خردل
  ketchup=كاتشب meat@food=لحم soup=شوربة salad=سلطة rice@food+plants=أرز pasta@food=معكرونة
  pizza=بيتزا hamburger=برغر sandwich=شطيرة sausage=نقانق falafel@food=فلافل fava@food+plants=فول
  hummus@food+plants=حمص shawarma@food=شاورما kebab@food=كباب kunafa@food=كنافة
  chocolate=شوكولاتة tea=شاي coffee@food=قهوة salep@food+christmas26=سحلب juice=عصير
  restaurant=مطعم picnic=نزهة apple=تفاح banana=موز orange@food+plants=برتقال cherry=كرز
  grape=عنب lemon=ليمون mango=مانجو peach=خوخ strawberry=فراولة watermelon=بطيخ
  date@food+plants=تمر fig@food+plants=تين pomegranate@food+plants=رمان olive=زيتون
  almond=لوز walnut=جوز pistachio@food+plants=فستق vanilla=فانيلا ginger=زنجبيل
  mint@food+plants=نعناع thyme@food+plants=زعتر garlic=ثوم onion=بصل tomato@food+plants=طماطم
  potato=بطاطس carrot=جزر cucumber=خيار cabbage=كرنب pumpkin=قرع bean=فاصوليا

  window=نافذة roof=سطح ceiling=سقف stairs=درج balcony=شرفة fence=سياج kitchen=مطبخ oven=فرن
  kettle=غلاية knife=سكين spoon=ملعقة fork@home+plants=شوكة cup@home+food=فنجان bottle=زجاجة
  tray=صينية napkin=منديل barrel=برميل basket@home+sport=سلة bucket=دلو broom=مكنسة sponge=إسفنجة
  soap=صابون bath@home+places+animals=حمام tile@home+tales=بلاط mirror=مرآة
  wardrobe=خزانة chest@home+tales=صندوق table@home+sport=طاولة chair=كرسي bench=مقعد bed@home=سرير
  carpet=سجادة curtain=ستارة chandelier=ثريا lamp@home+tales=مصباح lantern=فانوس torch=شعلة
  incense@home=بخور clock@home+body=ساعة telephone=هاتف pillow=وسادة blanket=بطانية
  cradle@home+christmas26=مهد needle=إبرة scissors=مقص hammer=مطرقة shovel=مجرفة ladder=سلم
  pipe=أنبوب key@home=مفتاح envelope=ظرف umbrella@home+body+sport+transport=مظلة vase=مزهرية
  fridge=ثلاجة clothes-iron@home=مكواة brush=فرشاة

  head@body=رأس face@body=وجه hair@body+arts=شعر eye@body=عين ear@body=أذن nose=أنف tongue=لسان
  chin=ذقن forehead=جبهة eyebrow=حاجب throat=حلق shoulder=كتف elbow=مرفق finger=إصبع thumb=إبهام
  fist=قبضة leg@body+plants=ساق foot@body=قدم knee=ركبة ankle=كاحل stomach=بطن heart@body=قلب
  muscle=عضلة bone=عظمة skull=جمجمة skeleton=هيكل beard=لحية mustache=شارب tattoo=وشم
  henna@body+plants=حناء hat=قبعة fez@body=طربوش keffiyeh@body=كوفية helmet=خوذة glasses=نظارة
  shirt=قميص dress=فستان cloak@body+tales=عباءة veil=طرحة belt=حزام pocket=جيب shoe=حذاء
  wallet=محفظة suitcase@body+transport=حقيبة necklace=قلادة bracelet=سوار ring@body=خاتم
  pearl=لؤلؤة diamond=ماسة emerald=زمرد crown=تاج mask=قناع perfume=عطر razor@body+science=شفرة
  leather=جلد wool=صوف

  farmer=فلاح hunter=صياد butcher=جزار barber=حلاق tailor@jobs=خياط waiter=نادل cook@jobs=طباخ
  plumber=سباك carpenter@jobs=نجار engineer@jobs+science=مهندس nurse=ممرض surgeon=جراح
  doctor@jobs=طبيب teacher@jobs=أستاذ police-officer@jobs=شرطي guard@jobs+sport=حارس
  judge@jobs=قاضي lawyer=محامي detective=محقق soldier=جندي spy=جاسوس thief=سارق priest=كاهن
  scientist@jobs+science+earth=عالم artist=فنان poet=شاعر singer=مغني clown=مهرج athlete=رياضي
  wrestler@jobs+sport=مصارع boxer=ملاكم

  city@places=مدينة airport=مطار station@places+transport=محطة harbor=ميناء bridge=جسر tunnel=نفق
  gate=بوابة castle=قلعة palace=قصر tomb=قبر pyramid=هرم temple=معبد mosque=مسجد
  monastery=دير altar=مذبح dome=قبة museum=متحف theatre@arts+places=مسرح
  cinema@arts+places=سينما school@places=مدرسة hospital@places=مستشفى market@places=سوق
  cafe@places+food=مقهى factory=مصنع prison=سجن barn=حظيرة windmill=طاحونة lighthouse=منارة
  fountain=نافورة stadium=ملعب camp=مخيم tent=خيمة elevator=مصعد tower=برج
  arch@places+sport+tales=قوس

  car@transport=سيارة taxi=تاكسي truck=شاحنة bus=حافلة ambulance=إسعاف tractor=جرار tank=دبابة
  bicycle=دراجة wheel=عجلة driver=سائق train@transport=قطار wagon@transport+tales=عربة
  caravan@transport+tales=قافلة airplane=طائرة helicopter=مروحية propeller@transport+home=مروحة
  pilot=طيار rocket=صاروخ boat=قارب ship@transport=سفينة submarine=غواصة anchor=مرساة mast=صاري
  sailor=بحار saddle=سرج engine=محرك

  microscope=مجهر telescope=تلسكوب lens=عدسة magnet=مغناطيس battery=بطارية
  electricity@science=كهرباء antenna=هوائي robot=روبوت microphone=ميكروفون pendulum=بندول
  crystal=بلورة metal=معدن iron@science=حديد copper=نحاس silver=فضة gold@science+body=ذهب
  bronze=برونز plastic=بلاستيك circle=دائرة square=مربع triangle=مثلث cube=مكعب

  painting=لوحة pencil=قلم chalk=طباشير ink=حبر statue=تمثال marble=رخام mosaic=فسيفساء clay=صلصال
  book@arts=كتاب poem@arts=قصيدة song@arts=أغنية orchestra=أوركسترا piano=بيانو violin=كمان
  guitar=غيتار oud@arts=عود qanun@arts=قانون rababa@arts=ربابة harp=قيثارة flute=ناي
  trumpet=بوق drum=طبل

  chess=شطرنج dice=نرد doll@sport+arts=دمية balloon=بالون ball@sport+science=كرة
  racket@sport=مضرب swing@sport=أرجوحة flag@sport+science=علم target=هدف race@sport=سباق
  champion@sport+tales=بطل prize=جائزة trophy@sport+home=كأس medal@sport=ميدالية
  whistle@sport=صافرة maze=متاهة arrow=سهم

  king@tales=ملك princess@tales=أميرة sultan@tales=سلطان knight=فارس sword=سيف shield=درع
  throne=عرش treasure=كنز cannon=مدفع pirate=قرصان dragon=تنين monster@tales=وحش mermaid=حورية
  fairy=جنية genie@tales=مارد ghoul@tales=غول wizard=ساحر dwarf=قزم giant=عملاق ghost=شبح
  mummy=مومياء ninja=نينجا phoenix@tales=عنقاء

  ash=رماد brick=طوب bride=عروس bubble=فقاعة cardboard@arts=كرتون chain=سلسلة crane=رافعة
  dust=غبار hole=حفرة knot=عقدة magazine=مجلة newspaper=جريدة parcel=طرد smoke=دخان stamp=طابع
  tourist=سائح

  gift=هدية angel=ملاك bell=جرس candle=شمعة star=نجمة ornament=زينة ribbon=شريط wreath=إكليل
  pine=صنوبر toy=لعبة sleigh@transport+sport+christmas26=زلاجة reindeer@christmas26=رنة snow=ثلج
  frost=صقيع cold@earth+christmas26=برد ice@earth+christmas26=جليد winter@earth+christmas26=شتاء
  chimney=مدخنة fireplace=مدفأة coat@body+christmas26=معطف scarf@body+christmas26=وشاح
  glove@body+sport+christmas26=قفاز sock@body+christmas26=جورب feast@christmas26=عيد
  nativity@christmas26=ميلاد church@places+christmas26=كنيسة carol@arts+christmas26=ترنيمة
  party@arts+christmas26=حفلة fireworks@christmas26=مفرقعة calendar@christmas26=تقويم
  cake@food+christmas26=كعكة candy@food+christmas26=حلوى cookie=بسكويت
  maamoul@food+christmas26=معمول chestnut=كستناء hazelnut@plants+food+christmas26=بندق
  cinnamon=قرفة
`);
