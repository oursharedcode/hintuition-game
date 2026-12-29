// SPDX-License-Identifier: AGPL-3.0-only
//
// The Hebrew list, translated from the English one (D-27), with Israeli words and Hanukkah. Full
// spelling without niqqud, singular and without the article, three letters or more; a geresh is ׳
// (U+05F3). A word used only in the plural or dual stays so (שמיים, משקפיים). The entries are
// explained in `translated.ts`.

import { translated } from './translated.ts';

export const LIST_HE = translated(`
  hill=גבעה canyon@earth+places=קניון cave=מערה cliff=צוק crater=מכתש valley=עמק lava=לבה
  glacier=קרחון lake=אגם pond@earth+places+sport=בריכה puddle=שלולית waterfall=מפל
  stream@earth=נחל ocean=אוקיינוס flood=שיטפון reef=שונית continent=יבשת stone=אבן mud=בוץ
  map@earth+home=מפה globe=גלובוס compass=מצפן clay=חימר coal=פחם sky=שמיים cloud=ענן
  fog=ערפל snow=שלג frost=כפור storm=סערה thunder=רעם lightning=ברק tornado=טורנדו
  rainbow@earth+sport+places=קשת sunset=שקיעה moon=ירח comet=שביט meteor=מטאור galaxy=גלקסיה
  star=כוכב sun@earth=שמש rain@earth=גשם desert@earth=מדבר beach@earth+places=חוף
  heatwave@earth=חמסין winter@earth+christmas26=חורף

  tree-trunk@plants=גזע branch=ענף leaf=עלה root=שורש seed@plants+science=גרעין grass=דשא
  flower=פרח rose=ורד tulip=צבעוני anemone@plants=כלנית cactus=קקטוס sabra@plants+food=צבר
  bamboo=במבוק palm@plants=דקל pine=אורן fir@christmas26+plants=אשוח moss=טחב
  pinecone@plants+christmas26=אצטרובל mushroom=פטרייה forest=יער garden=גינה greenhouse=חממה
  orchard@plants+places=פרדס vineyard=כרם cotton=כותנה wheat=חיטה

  horse=סוס donkey=חמור goat=תיש sheep=כבשה cow@animals=פרה pig=חזיר rooster=תרנגול
  chicken=עוף goose=אווז duck@animals=ברווז rabbit=ארנב hamster=אוגר mouse@animals+science=עכבר
  cat@animals=חתול dog@animals=כלב fox=שועל wolf=זאב bear@animals=דוב squirrel=סנאי
  hedgehog=קיפוד deer@animals+christmas26=אייל gazelle@animals=צבי ibex@animals=יעל lion=אריה
  tiger=טיגריס leopard=נמר elephant=פיל trunk@animals=חדק giraffe=ג׳ירפה zebra=זברה camel=גמל
  kangaroo=קנגורו panda=פנדה gorilla=גורילה monkey=קוף crocodile=תנין lizard=לטאה snake=נחש
  frog=צפרדע snail=חילזון worm=תולעת spider=עכביש scorpion=עקרב bee=דבורה wasp=צרעה
  mosquito=יתוש butterfly=פרפר bird=ציפור pigeon@animals=יונה hoopoe@animals=דוכיפת eagle=נשר
  owl=ינשוף parrot=תוכי peacock=טווס penguin=פינגווין swan=ברבור feather=נוצה wing=כנף
  paw=כפה tail=זנב horn=קרן cage=כלוב aquarium=אקווריום saddle=אוכף whale=לווייתן
  dolphin=דולפין shark=כריש octopus=תמנון jellyfish=מדוזה oyster=צדפה salmon=סלמון
  dinosaur=דינוזאור mammoth=ממותה egg@animals+food+earth=ביצה

  bread=לחם pita@food=פיתה challah@food=חלה matzah@food=מצה cheese=גבינה labneh@food=לבנה
  milk=חלב yogurt=יוגורט honey=דבש jam=ריבה sugar=סוכר salt@food+jobs+transport=מלח
  pepper=פלפל mustard=חרדל ketchup=קטשופ vinegar=חומץ tahini@food=טחינה hummus@food=חומוס
  falafel@food=פלאפל shawarma@food=שווארמה shakshuka@food=שקשוקה bourekas@food=בורקס
  schnitzel@food=שניצל soup=מרק salad=סלט rice=אורז spaghetti=ספגטי pizza=פיצה
  hamburger=המבורגר sandwich=כריך sausage=נקניק toast=טוסט barbecue@food+home=מנגל
  cake=עוגה cookie=עוגייה donut@food+christmas26=סופגנייה candy@food+christmas26=ממתק
  chocolate=שוקולד ice-cream@food=גלידה popcorn=פופקורן juice=מיץ coffee@food+places=קפה
  wine=יין champagne@food+christmas26=שמפניה menu=תפריט restaurant=מסעדה bakery=מאפייה
  picnic=פיקניק apple=תפוח banana=בננה cherry=דובדבן grape=ענב lemon=לימון mango=מנגו
  strawberry=תות watermelon=אבטיח melon@food+plants+places=מלון
  orange@food+plants=תפוז pomegranate@food+plants=רימון date@food+plants=תמר coconut=קוקוס
  olive=זית almond=שקד walnut=אגוז peanut=בוטן chestnut=ערמון vanilla=וניל cinnamon=קינמון
  garlic=שום onion=בצל ginger=זנגביל potato=תפוד carrot=גזר cucumber=מלפפון
  tomato@food+plants=עגבנייה cabbage=כרוב pumpkin=דלעת bean=שעועית lens@science+food=עדשה

  door@home=דלת window=חלון shutter@home=תריס stairs=מדרגות balcony=מרפסת fence=גדר
  mezuzah@home=מזוזה kitchen=מטבח oven=תנור fridge=מקרר kettle=קומקום table@home=שולחן
  plate@home=צלחת cup@home=ספל fork@home=מזלג knife=סכין spoon=כפית jar=צנצנת bottle=בקבוק
  tray=מגש napkin=מפית barrel=חבית basket=סלסלה bucket=דלי broom=מטאטא brush@home=מברשת
  sponge=ספוג soap=סבון shower=מקלחת toilet=אסלה tile=אריח mirror=מראה wardrobe=ארון
  drawer=מגירה shelf=מדף chair=כיסא bench=ספסל bed@home=מיטה cradle=עריסה pillow=כרית
  blanket=שמיכה mattress=מזרן hammock=ערסל carpet=שטיח curtain=וילון wallpaper=טפט apron=סינר
  chandelier=נברשת lamp=מנורה lantern=פנס torch=לפיד fireplace=קמין chimney=ארובה clock=שעון
  telephone=טלפון air-conditioner@home=מזגן clothes-iron@home=מגהץ key@home=מפתח needle=מחט
  hammer=פטיש ladder=סולם pipe=צינור envelope=מעטפה umbrella=מטרייה vase=אגרטל ceiling=תקרה

  head@body=ראש eye@body=עין ear@body=אוזן tongue=לשון chin=סנטר forehead=מצח eyebrow=גבה
  beard=זקן mustache=שפם throat=גרון shoulder=כתף elbow=מרפק finger=אצבע thumb=אגודל
  fist@body+sport=אגרוף leg=רגל knee=ברך ankle=קרסול stomach=בטן lung=ריאה muscle=שריר
  bone=עצם skull=גולגולת skeleton=שלד tattoo=קעקוע hat=כובע helmet=קסדה glasses=משקפיים
  scarf=צעיף shirt=חולצה sweater=סוודר dress=שמלה coat=מעיל costume=תחפושת uniform=מדים
  belt=חגורה button=כפתור pocket=כיס zipper=רוכסן sock@body+christmas26=גרב shoe=נעל
  sandal@body=סנדל flip-flop@body=כפכף glove@body+sport+christmas26=כפפה backpack=תרמיל
  bag@body=תיק wallet=ארנק ribbon@body+arts+christmas26=סרט chain@body+home+christmas26=שרשרת
  necklace@body+arts=מחרוזת bracelet=צמיד ring@body=טבעת pearl=פנינה diamond=יהלום crown=כתר
  veil=הינומה mask=מסכה lipstick=שפתון perfume=בושם leather=עור wool=צמר

  doctor@jobs=רופא nurse=אחות surgeon=מנתח teacher@jobs=מורה farmer=חקלאי hunter=צייד
  fisherman@jobs=דייג butcher@jobs+arts=קצב waiter=מלצר plumber=שרברב carpenter@jobs=נגר
  driver=נהג pilot=טייס police-officer@jobs=שוטר firefighter@jobs=כבאי soldier=חייל
  detective=בלש thief=גנב judge@jobs+sport=שופט lifeguard@jobs+sport=מציל priest=כומר
  scientist=מדען astronaut=אסטרונאוט artist=אמן poet=משורר singer=זמר clown=ליצן
  athlete=ספורטאי boxer=מתאגרף gladiator=גלדיאטור pirate=פיראט cowboy=קאובוי sheriff=שריף

  city@places=עיר street@places=רחוב market@places=שוק grocery@places+food=מכולת
  kibbutz@places=קיבוץ moshav@places=מושב barn=רפת harbor=נמל bridge=גשר tunnel=מנהרה
  gate@places+sport=שער castle=טירה palace=ארמון tower=מגדל tomb=קבר pyramid=פירמידה
  temple=מקדש altar=מזבח mosque=מסגד church@places+christmas26=כנסייה monastery=מנזר
  dome@places+body=כיפה museum=מוזיאון cinema@arts+places=קולנוע factory=מפעל prison=כלא
  windmill=טחנה fountain=מזרקה stadium=אצטדיון sauna=סאונה camp=מחנה tent=אוהל elevator=מעלית

  car@transport=מכונית taxi=מונית bus=אוטובוס truck=משאית ambulance=אמבולנס tractor=טרקטור
  tank=טנק motorcycle=אופנוע bicycle=אופניים scooter@transport=קורקינט wheel=גלגל engine=מנוע
  traffic-light@transport=רמזור train@transport=רכבת wagon=קרון airplane=מטוס
  helicopter=מסוק parachute=מצנח spaceship@transport+science=חללית boat=סירה canoe=קאנו
  ship@transport=ספינה submarine=צוללת anchor=עוגן mast=תורן chariot=מרכבה sleigh=מזחלת

  microscope=מיקרוסקופ telescope=טלסקופ satellite=לוויין magnet=מגנט battery=סוללה
  antenna=אנטנה robot=רובוט computer@science=מחשב keyboard=מקלדת microphone=מיקרופון
  pendulum=מטוטלת crystal=גביש metal=מתכת iron@science=ברזל copper=נחושת silver=כסף
  bronze@science+sport=ארד gold@science=זהב plastic=פלסטיק circle=עיגול square=ריבוע
  triangle=משולש cube@science+sport=קובייה

  painting=ציור paintbrush@arts=מכחול pencil=עיפרון statue@arts+jobs=פסל marble=שיש
  mosaic=פסיפס puppet=מריונטה book@arts+jobs=ספר song@arts=שיר
  orchestra=תזמורת choir@arts+christmas26=מקהלה piano=פסנתר violin=כינור cello=צ׳לו
  guitar=גיטרה harp=נבל flute=חליל trumpet=חצוצרה saxophone=סקסופון drum=תוף
  darbuka@arts=דרבוקה shofar@arts=שופר bell=פעמון

  ball@sport+christmas26=כדור medal@sport=מדליה trophy=גביע prize=פרס flag=דגל target=מטרה
  chess=שחמט doll=בובה toy=צעצוע balloon=בלון kite=עפיפון maze=מבוך trampoline=טרמפולינה
  matkot@sport=מטקות surfboard@sport=גלשן ski=מגלשיים skates@sport+christmas26=מחליקיים
  spinning-top@sport+christmas26=סביבון trip@sport=טיול bonfire@sport=מדורה

  king@tales=מלך princess@tales=נסיכה knight=אביר sword=חרב shield@tales+sport=מגן
  cannon=תותח treasure=אוצר dragon=דרקון fairy=פיה angel=מלאך witch=מכשפה wizard=קוסם
  wand@tales+arts=שרביט dwarf=גמד giant=ענק elf=שדון ghost@tales+earth=רוח vampire=ערפד
  mummy=מומיה zombie=זומבי ninja=נינג׳ה golem@tales=גולם

  bride=כלה bubble=בועה cork@home+transport=פקק dust=אבק ash=אפר knot=קשר newspaper=עיתון
  magazine=מגזין parcel=חבילה stamp=בול cardboard=קרטון crane=מנוף smoke=עשן suitcase=מזוודה
  tourist=תייר diary=יומן

  gift=מתנה ornament=קישוט fireworks@christmas26=זיקוקים hanukkiah@christmas26=חנוכייה
  latke@christmas26+food=לביבה oil@christmas26+food=שמן
`);
