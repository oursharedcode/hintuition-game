// SPDX-License-Identifier: AGPL-3.0-only
//
// The Bengali list, translated from the English one (D-27). Everyday nouns of standard colloquial
// Bengali (চলিত) that read the same in Bangladesh and West Bengal, in the singular; where the two
// spell a word differently the list takes the -আ form (তুলা, জুতা). See `translated.ts`.

import { translated } from './translated.ts';

export const LIST_BN = translated(`
  mountain=পাহাড় cave=গুহা volcano=আগ্নেয়গিরি lava=লাভা pond=পুকুর mud=কাদা waterfall=ঝরনা
  ocean=সমুদ্র river@earth=নদী wave@earth=ঢেউ flood=বন্যা island@earth=দ্বীপ
  desert@earth=মরুভূমি map=মানচিত্র compass=কম্পাস stone=পাথর clay=মাটি sand@earth=বালু
  coal=কয়লা sky=আকাশ cloud=মেঘ fog@earth+christmas26=কুয়াশা rain@earth=বৃষ্টি
  dew@earth+christmas26=শিশির snow=তুষার ice@earth+christmas26=বরফ winter@earth+christmas26=শীত
  storm=ঝড় lightning@earth+science=বিদ্যুৎ rainbow=রংধনু sun@earth+science=সূর্য moon=চাঁদ
  planet=গ্রহ comet=ধূমকেতু meteor=উল্কা star=তারা earth@earth+science=পৃথিবী
  galaxy=ছায়াপথ continent=মহাদেশ valley=উপত্যকা lake=হ্রদ

  tree=গাছ branch@plants+food=ডাল leaf=পাতা root=শিকড় seed=বীজ grass=ঘাস moss=শ্যাওলা
  flower=ফুল fruit@plants+food=ফল thorn@plants=কাঁটা rose=গোলাপ lotus@plants=পদ্ম
  water-lily@plants=শাপলা hibiscus@plants=জবা cactus=ক্যাকটাস mushroom=মাশরুম forest=জঙ্গল
  wood=কাঠ garden=বাগান cotton=তুলা jute@plants=পাট wheat=গম paddy@plants+food=ধান
  casuarina@plants+christmas26=ঝাউ neem@plants=নিম henna@plants+body=মেহেদি pine=পাইন

  apple=আপেল banana@plants+food=কলা grape=আঙুর lemon=লেবু mango=আম watermelon=তরমুজ
  coconut=নারকেল peanut=বাদাম jackfruit@plants+food=কাঁঠাল guava@plants+food=পেয়ারা olive=জলপাই
  papaya@plants+food=পেঁপে pineapple@plants+food=আনারস ginger=আদা garlic=রসুন onion=পেঁয়াজ
  potato=আলু carrot=গাজর cucumber=শসা cabbage=বাঁধাকপি pumpkin=কুমড়া
  eggplant@plants+food=বেগুন tomato@plants+food=টমেটো corn@plants+food=ভুট্টা bean=শিম
  mustard@plants+food=সরিষা turmeric@plants+food=হলুদ pepper@plants+food=মরিচ

  bread=রুটি milk=দুধ butter@food=মাখন yogurt=দই honey=মধু jam@food+transport=জ্যাম
  sugar=চিনি salt=লবণ noodle=নুডলস pizza=পিৎজা hamburger=বার্গার cake@food+christmas26=কেক
  cookie=বিস্কুট candy=লজেন্স chocolate=চকলেট ice-cream@food=আইসক্রিম coffee@food=কফি
  restaurant=রেস্তোরাঁ bakery=বেকারি picnic@food+sport+christmas26=পিকনিক egg=ডিম rice=ভাত
  raw-rice@food=চাল meat@food=মাংস fish@animals+food=মাছ hilsa@animals+food=ইলিশ shrimp=চিংড়ি

  rasgulla@food=রসগোল্লা sandesh@food=সন্দেশ rice-pudding@food=পায়েস
  rice-cake@food+christmas26=পিঠা jaggery@food+christmas26=গুড় khichuri@food=খিচুড়ি
  biryani@food=বিরিয়ানি samosa@food=শিঙাড়া puffed-rice@food=মুড়ি fuchka@food=ফুচকা
  pickle@food=আচার date-palm@plants+food+christmas26=খেজুর

  horse=ঘোড়া donkey=গাধা cow@animals=গরু bull=ষাঁড় goat=ছাগল sheep=ভেড়া rabbit=খরগোশ mouse=ইঁদুর
  cat@animals=বিড়াল dog@animals=কুকুর fox=শিয়াল wolf=নেকড়ে deer@animals+christmas26=হরিণ
  bear@animals=ভালুক bat@animals=বাদুড় lion=সিংহ tiger=বাঘ leopard=চিতা elephant=হাতি
  trunk@animals=শুঁড় giraffe=জিরাফ zebra=জেব্রা camel=উট monkey=বানর crocodile=কুমির
  lizard=টিকটিকি snake=সাপ turtle=কচ্ছপ frog=ব্যাঙ snail=শামুক worm=কেঁচো spider=মাকড়সা
  bee=মৌমাছি wasp=বোলতা mosquito=মশা butterfly=প্রজাপতি ant@animals=পিঁপড়া

  bird=পাখি eagle=ঈগল owl=পেঁচা parrot=টিয়া peacock=ময়ূর penguin=পেঙ্গুইন crow@animals=কাক
  pigeon@animals=পায়রা sparrow@animals=চড়ুই duck@animals=হাঁস rooster=মোরগ chicken=মুরগি
  crane@animals=বক feather=পালক wing=ডানা paw=থাবা tail=লেজ cage=খাঁচা
  zoo=চিড়িয়াখানা whale=তিমি dolphin=ডলফিন shark=হাঙর crab=কাঁকড়া oyster=ঝিনুক dinosaur=ডাইনোসর

  house@home+places=বাড়ি door@home=দরজা window=জানালা wall@home=দেয়াল floor@home=মেঝে
  roof=ছাদ stairs=সিঁড়ি ladder=মই balcony=বারান্দা fence=বেড়া kitchen=রান্নাঘর knife=ছুরি
  bonti@home=বঁটি spoon=চামচ plate@home=থালা bowl@home=বাটি glass@home=গ্লাস pot@home=হাঁড়ি
  pitcher@home=কলসি bottle=বোতল basket=ঝুড়ি bucket=বালতি broom=ঝাড়ু brush=ব্রাশ soap=সাবান
  towel@home+body=তোয়ালে toilet=টয়লেট mirror=আয়না comb@home+body=চিরুনি wardrobe=আলমারি
  chair=চেয়ার table@home=টেবিল bed@home=খাট mat@home=মাদুর carpet@home+tales=গালিচা
  curtain=পর্দা oil-lamp@home+tales=প্রদীপ lantern=লণ্ঠন candle=মোমবাতি torch=টর্চ
  chimney=চিমনি clock=ঘড়ি telephone=টেলিফোন fridge=ফ্রিজ fan@home=পাখা pillow=বালিশ mattress=তোশক
  blanket@home+christmas26=কম্বল quilt@home+christmas26=লেপ sheet@home+body+christmas26=চাদর
  cradle@home+sport=দোলনা needle=সুচ thread@home=সুতা scissors=কাঁচি hammer=হাতুড়ি
  shovel=কোদাল axe@home=কুড়াল rope@home=দড়ি stick@home=লাঠি envelope=খাম umbrella=ছাতা
  key@home=চাবি lock@home=তালা box@home=বাক্স clothes-iron@home=ইস্ত্রি kettle=কেটলি

  head@body=মাথা hair@body=চুল eye@body=চোখ nose=নাক mouth=মুখ lip@body=ঠোঁট tongue=জিভ
  tooth=দাঁত chin=থুতনি forehead=কপাল eyebrow=ভুরু neck@body=ঘাড় throat=গলা shoulder=কাঁধ
  elbow=কনুই finger=আঙুল fingernail@body=নখ chest-body@body=বুক knee=হাঁটু ankle=গোড়ালি
  stomach=পেট heart@body=হৃদয় lung=ফুসফুস brain@body+science=মগজ blood@body=রক্ত bone=হাড়
  skull=খুলি skeleton=কঙ্কাল beard=দাড়ি mustache=গোঁফ tattoo=উল্কি

  hat@body+christmas26=টুপি helmet=হেলমেট glasses=চশমা scarf@body+christmas26=মাফলার
  shirt=শার্ট dress=ফ্রক trousers@body=প্যান্ট sweater@body+christmas26=সোয়েটার coat=কোট
  sari@body=শাড়ি lungi@body=লুঙ্গি panjabi@body=পাঞ্জাবি shawl@body+plants+christmas26=শাল
  belt=বেল্ট button=বোতাম pocket=পকেট sock@body+christmas26=মোজা shoe=জুতা veil=ঘোমটা
  glove@body+sport+christmas26=দস্তানা bag@body=ব্যাগ ribbon=ফিতা bracelet=চুড়ি ring@body=আংটি
  earring@body=দুল anklet@body+arts=নূপুর bindi@body=টিপ pearl=মুক্তা diamond=হীরা
  crown=মুকুট mask=মাস্ক lipstick=লিপস্টিক perfume=আতর razor=ক্ষুর leather=চামড়া wool=পশম

  farmer=কৃষক hunter=শিকারি butcher=কসাই barber=নাপিত nurse=নার্স doctor@jobs=ডাক্তার
  cook@jobs=রাঁধুনি teacher@jobs=শিক্ষক police-officer@jobs=পুলিশ lawyer=উকিল
  detective=গোয়েন্দা soldier=সৈনিক spy=গুপ্তচর thief=চোর bandit@jobs+tales=ডাকাত
  priest=পুরোহিত scientist=বিজ্ঞানী astronaut=নভোচারী artist=শিল্পী poet=কবি
  writer@jobs+arts=লেখক singer=গায়ক actor@jobs+arts=অভিনেতা clown=জোকার athlete=খেলোয়াড়
  driver=ড্রাইভার pilot=পাইলট sailor=নাবিক boatman@jobs+transport=মাঝি fisherman@jobs=জেলে
  mechanic@jobs=মিস্ত্রি potter@jobs=কুমার blacksmith@jobs=কামার tailor@jobs=দর্জি cobbler@jobs=মুচি
  gardener@jobs+plants=মালি guard@jobs=দারোয়ান cowherd@jobs+tales=রাখাল pirate=জলদস্যু

  school@places=স্কুল market@places=বাজার shop@places=দোকান hospital@places=হাসপাতাল
  library@places=পাঠাগার hotel@places=হোটেল bank@places=ব্যাংক office@places=অফিস
  village@places=গ্রাম city@places=শহর road@places+transport=রাস্তা park@places=পার্ক
  fair@places+christmas26=মেলা ghat@places+transport=ঘাট field@places+sport=মাঠ harbor=বন্দর
  bridge=সেতু tunnel=সুড়ঙ্গ gate=গেট castle=দুর্গ palace=প্রাসাদ tomb=কবর pyramid=পিরামিড
  temple=মন্দির mosque=মসজিদ church@places+christmas26=গির্জা tower=টাওয়ার museum=জাদুঘর
  stage@arts+places=মঞ্চ cinema@arts+places=সিনেমা circus@arts+places=সার্কাস
  station@places+transport=স্টেশন factory=কারখানা prison=কারাগার lighthouse=বাতিঘর
  stadium=স্টেডিয়াম tent=তাঁবু elevator=লিফট pandal@places=প্যান্ডেল
  ferris-wheel@sport+places=নাগরদোলা fountain=ফোয়ারা

  car@transport=গাড়ি bus=বাস taxi=ট্যাক্সি truck=ট্রাক ambulance=অ্যাম্বুলেন্স tank=ট্যাংক
  motorcycle=বাইক bicycle=সাইকেল rickshaw@transport=রিকশা metro@transport=মেট্রো wheel=চাকা
  engine=ইঞ্জিন train@transport=ট্রেন wagon=বগি ticket@transport=টিকিট airplane=বিমান
  helicopter=হেলিকপ্টার rocket=রকেট boat=নৌকা ship@transport=জাহাজ launch@transport=লঞ্চ
  raft@transport+tales=ভেলা anchor=নোঙর mast=মাস্তুল oar@transport=বৈঠা chariot=রথ

  microscope=মাইক্রোস্কোপ telescope=টেলিস্কোপ magnet=চুম্বক battery=ব্যাটারি robot=রোবট
  keyboard@science+arts=কিবোর্ড camera@science+arts=ক্যামেরা radio@science+home=রেডিও
  television@science+home=টিভি thermometer@science=থার্মোমিটার iron@science=লোহা copper=তামা
  metal=ধাতু silver=রুপা gold@science+body=সোনা plastic=প্লাস্টিক glass-material@science+home=কাচ
  rubber@science=রাবার medicine@science+body=ওষুধ circle=বৃত্ত triangle=ত্রিভুজ antenna=অ্যান্টেনা

  painting=ছবি paintbrush@arts=তুলি pencil=পেনসিল pen@arts=কলম ink=কালি paper@arts=কাগজ
  book@arts=বই story@arts+tales=গল্প statue=মূর্তি marble@arts+sport=মার্বেল
  alpana@arts+home=আলপনা piano=পিয়ানো violin=বেহালা guitar=গিটার sitar@arts=সেতার
  tabla@arts=তবলা harmonium@arts=হারমোনিয়াম ektara@arts=একতারা flute@arts+sport=বাঁশি
  drum=ঢোল conch@arts+tales=শঙ্খ bell=ঘণ্টা dance@arts=নাচ drama@arts=নাটক
  microphone=মাইক্রোফোন

  chess=দাবা dice=পাশা ludo@sport=লুডু cards@sport=তাস carrom@sport=ক্যারম
  doll@sport+arts=পুতুল balloon=বেলুন flag=পতাকা target=নিশানা prize=পুরস্কার medal@sport=পদক
  net@sport=জাল maze=গোলকধাঁধা arrow=তির bow@sport+tales=ধনুক football@sport=ফুটবল
  cricket@sport=ক্রিকেট kabaddi@sport=কাবাডি badminton@sport=ব্যাডমিন্টন kite=ঘুড়ি
  hide-and-seek@sport=লুকোচুরি swimming@sport=সাঁতার toy=খেলনা trophy=ট্রফি parachute=প্যারাশুট

  king@tales=রাজা queen@tales=রানি prince=রাজপুত্র princess@tales=রাজকন্যা sword=তলোয়ার
  shield=ঢাল treasure=গুপ্তধন chest@home+tales=সিন্দুক cannon=কামান dragon=ড্রাগন
  mermaid=মৎস্যকন্যা fairy=পরি angel=দেবদূত witch=ডাইনি wizard=জাদুকর spell@tales=মন্ত্র
  dwarf=বামন giant=দৈত্য demon@tales=রাক্ষস ghost=ভূত mummy=মমি winged-horse@tales=পক্ষিরাজ

  ash=ছাই brick=ইট bride=কনে wedding@=বিয়ে bubble=বুদবুদ diary=ডায়েরি dust=ধুলা hole=গর্ত
  knot=গিঁট newspaper=পত্রিকা parcel=পার্সেল powder=পাউডার smoke=ধোঁয়া suitcase=সুটকেস
  tourist=পর্যটক chain=শিকল letter@=চিঠি money@=টাকা

  gift=উপহার christmas@christmas26=বড়দিন fireworks@christmas26=আতশবাজি garland=মালা
  tinsel=রাংতা sky-lantern@christmas26=ফানুস fire@home+christmas26=আগুন
  light@home+christmas26=আলো
`);
