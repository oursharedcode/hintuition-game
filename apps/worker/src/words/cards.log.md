# How the English card list was made

Task T-6.2, 2026-12-22. Method: `docs/BOTS.md` §2.2. Sources: [SOURCES.md](SOURCES.md). No word
list of any other game was used or looked at.

1. **By script** (`tools/bot-data/candidates.py`): wordfreq's English ranks 1,500 to 25,000, which
   is 23,501 entries. 4,045 candidates were left. Dropped, by the first reason that applied:

   | Entries | Reason |
   | ------: | ------ |
   | 9,439 | not a noun in WordNet: function words, names, verbs, adjectives |
   | 3,568 | no picturable meaning among the noun's first three |
   | 2,952 | another form of a word in the list, such as a plural |
   | 2,536 | shorter than 3 or longer than 10 letters (10 fit a phone's card) |
   | 577 | not letters only |
   | 306 | mostly used as a verb or an adjective |
   | 78 | on the offensive-word list |

2. **By hand** (the agent, reading all 4,045): kept if most people know it, it can be pictured,
   and it is likely to be one word in most languages. A second meaning only decided between two
   equal words (owner, 2026-12-22). **496 words kept, 3,549 turned down**, below.

Not checked yet: that every word is in the bots' vocabulary. That waits for the vectors (Phase 6).

The words were then sorted into the 13 themes of D-28 by hand, in `themes.ts`; 20 are in none.

**Christmas26**, the 14th theme (T-10.1, D-29, 2026-12-22): 17 words added by hand, not by the
script: chestnut, cinnamon, elf, frost, garland, gift, holly, icicle, mistletoe, mitten, nutcracker,
ornament, pine, sleigh, star, tinsel, toy. Nine cards joined it: angel, bell, candle, chimney,
cookie, fireplace, ribbon, snow, wreath. Turned down: reindeer (deer is inside it), snowman and
snowflake (snow), gingerbread (ginger, bread), skate (skateboard), card (cardboard), stocking (a
sock in most languages), Santa and every other name, and words of worship.

## Turned down one by one

The other word of a pair is inside this one, or the other way round:

actor (factory), arm (farmer), baker (bakery), basketball (basket), beer (bee), beetle (bee), bowl
(owl), butter (butterfly), cocktail (tail), corn (popcorn), cow (cowboy), crow (crown), drummer
(drum), ear (beard), engineer (engine), gardener (garden), heel (wheel), lip (lipstick), monk
(monkey), neck (necklace), net (planet), nut (coconut), pancake (cake), pear (pearl), pigeon
(pig), pill (pillow), pineapple (apple), plum (plumber), pot (potato), rain (rainbow), sand
(sandwich), skirt (ski), skyscraper (sky), snowflake (snow), snowman (snow), sparrow (arrow),
straw (strawberry), sunflower (flower), thorn (horn), toothbrush (brush), wheelchair (chair), wind
(window)

Picked at first, then cut:

- alien: also an unkind word for a foreigner
- cabin: several different words elsewhere
- caramel: close to candy
- caravan: a camper in one country, camels in another
- cathedral: close to temple and mosque
- cellar: hard to draw
- cigar: smoking
- cinnamon: close to other spices
- cone: close to pyramid
- corridor: hard to draw
- dune: not known everywhere
- fern: not known everywhere
- ferry: close to boat
- fortress: close to castle
- gravel: close to stone
- grill: close to oven
- hurricane: close to tornado
- kayak: close to canoe
- label: hard to draw
- lagoon: not known everywhere
- magician: the same word as wizard in many languages
- mechanic: translates as several different words
- pebble: close to stone
- pharmacy: a shop, and shops are covered
- portrait: close to painting
- pudding: a different dish in every country
- raft: close to canoe
- referee: close to other sport words
- ruby: close to emerald
- rust: hard to draw
- shepherd: close to sheep
- signal: hard to draw
- surgery: hard to draw
- syringe: medical
- twin: often two words or only a plural elsewhere
- wax: close to candle

## Turned down as a group

**Not for a family game** (sex, drugs, violence, insults): 103 words, not written out here.

**People: a name, a judgement of someone, or a job or role that is not easy to recognise in a picture** (919):

abbot, aboriginal, absentee, accomplice, accountant, accused, activist, actress, adapter, adept,
adjutant, admiral, admirer, adolescent, adult, adventurer, adversary, advertiser, adviser,
advisor, affiliate, affluent, aide, alderman, alto, amateur, amazon, ambassador, amir, analyst,
anarchist, ancestor, announcer, antagonist, apache, apostle, applicant, apprentice, archbishop,
archer, architect, artisan, assistant, astronomer, atheist, attacker, attendant, attorney,
auctioneer, auditor, aunt, auntie, aunty, auxiliary, avatar, babe, babysitter, bachelor, bandit,
banker, bankrupt, bard, barker, baron, baroness, barrister, bartender, bassist, batman, batsman,
batter, bearer, beau, beggar, beginner, believer, belle, benedict, bey, bidder, bilingual,
biologist, bishop, blacksmith, blocker, blogger, bloke, blond, blonde, bobby, bodyguard, bohemian,
bombshell, booker, boomer, booster, borrower, boss, bouncer, bourgeois, bowler, bowman, boyfriend,
brat, bravo, breaker, breeder, brewer, brigadier, broker, brownie, browser, brunette, brute,
buddy, buff, bully, bunny, burgess, burglar, buster, butch, butler, buyer, cad, cadet, calculator,
calif, caller, cameraman, camper, canary, candidate, cantor, capitalist, captive, cardinal,
caretaker, carpenter, carrier, carter, cartwright, carver, cashier, catcher, cavalier, celebrity,
censor, centrist, chairman, challenger, champ, champion, chancellor, chandler, changer, chap,
chaplain, chapman, chased, chaser, chauffeur, cheater, chef, chemist, chosen, christ, citizen,
claimant, classmate, clergyman, cleric, clerk, client, clone, coaster, colleague, collector,
colleen, collier, colonel, columnist, comedian, commandant, commander, commando, commodore,
companion, competitor, compiler, composer, compulsive, comrade, concierge, conductor, conqueror,
consort, constable, consul, consultant, consumer, contender, contestant, contractor, controller,
conveyor, cooper, cop, coroner, corporal, councillor, councilman, counsel, counsellor, counselor,
countess, courier, cousin, coward, cox, craftsman, crank, craven, creator, cricketer, criminal,
critic, crook, crusader, cub, cuckoo, culprit, cummings, curator, custodian, customer, cutler,
cutter, cyborg, cyclist, daddy, dame, dancer, dandy, daredevil, darling, deacon, dealer, dean,
dear, dearest, deb, deceased, defendant, defender, degenerate, deity, delinquent, democrat, demon,
departed, depressive, deputy, descendant, designer, developer, devil, diabetic, dictator, digger,
diner, diplomat, disciple, diva, diver, divinity, doc, dodger, donna, donor, draper, dreamer,
drinker, duchess, dude, duke, dummy, dyer, earl, eater, eccentric, eclectic, economist, editor,
educator, elder, eldest, elf, embodiment, emeritus, emperor, employee, employer, empress, ensign,
enthusiast, envoy, equestrian, examiner, exile, expert, explorer, exporter, extremist, eyewitness,
fanatic, fatty, favourite, fay, fella, fellow, felon, feminist, fiance, fiancee, fielder, fighter,
filmmaker, finalist, finder, finisher, fisher, fisherman, flirt, fodder, foe, follower, fool,
footballer, foreigner, foreman, fossil, fowler, franklin, freak, freelance, freeman, freshman,
fry, fugitive, fullback, fuller, fundraiser, gallant, gambler, gangster, geek, genie, genius,
gent, gentleman, geologist, girlfriend, git, giver, gnome, goalie, goalkeeper, goblin, goddess,
godfather, goldsmith, golfer, goliath, gourmet, governor, grader, graduate, gran, grandchild,
grandma, grandpa, grandson, granger, granny, griffin, groom, guard, guardian, guerrilla, guest,
guitarist, gunner, guru, hack, hacker, handler, hanger, harper, hater, headmaster, healer, heir,
helper, herald, hermit, hero, heroine, hippie, hipster, historian, hitter, hobbit, hog, homeless,
homeowner, hood, host, hostess, housewife, hubby, hulk, hunk, hypocrite, imam, immigrant, immune,
imp, incumbent, infant, informant, inmate, inpatient, insider, inspector, instructor, insured,
insurgent, intern, intruder, invalid, inventor, investor, ironman, janitor, jinx, jock, jockey,
joker, jonah, journalist, jumper, junior, juror, juvenile, keeper, khan, kicker, kin, knockout,
lad, laird, lama, lame, landlord, laureate, learner, lecturer, leftist, lefty, legislator, lender,
letterman, liar, liberal, librarian, lieutenant, linebacker, lineman, listener, literate, lookout,
loser, lover, lulu, lush, mace, macho, madam, madame, madman, maestro, magistrate, maid, maiden,
maker, malik, mama, mamma, marine, maroon, marquis, marshal, marshall, martyr, mascot, mason,
mastermind, mate, mater, maverick, mayor, medalist, mediator, mentor, mercenary, mercer, merchant,
messenger, messiah, midwife, migrant, militant, miller, mimic, miner, minimalist, missionary,
missy, mod, modernist, momma, mommy, monarch, monster, mover, muller, musician, mutant, mutation,
mystic, nan, nanny, narrator, native, naturalist, navigator, negotiator, neighbor, neighbour,
nephew, nerd, newbie, newcomer, niece, nominee, novelist, novice, nun, observer, obsessive,
occult, offender, offspring, ombudsman, operative, opponent, oracle, orderly, organizer, orphan,
outlaw, outpatient, outsider, owner, packer, pagan, painter, pal, papa, paramedic, paranoid,
parent, partisan, partner, pasha, passenger, passer, pastor, patient, patriarch, patriot, patron,
patsy, payer, peasant, pedestrian, performer, phantom, pharmacist, physician, physicist, pianist,
picket, pilgrim, pioneer, piper, pitcher, pivot, pixie, plaintiff, planner, playwright, pol,
policeman, politician, politico, pom, pope, populist, porter, postmaster, potter, powerhouse,
preacher, predator, predictor, premier, prentice, presenter, prey, primate, princess, printer,
prisoner, proctor, prodigy, producer, prof, programmer, promoter, prophet, proponent, proprietor,
prosecutor, protector, provider, provost, proxy, psychic, punk, pupil, purchaser, pursued, quad,
quaker, qualifier, quarry, rabbi, racer, raider, raja, rake, ranger, rapper, reader, realist,
reaper, rebel, recipient, recruiter, rector, redhead, ref, referral, reformer, refugee, regent,
registrar, renegade, rep, reporter, researcher, resident, retailer, reverend, reviewer, rider,
ripper, rival, robber, roc, rocker, rogue, romantic, rookie, roommate, rounder, router, rover,
rowdy, ruler, runner, rustic, sage, saint, salesman, samurai, saver, savior, saviour, sawyer,
scanner, scholar, scholastic, schoolboy, scorer, scout, screw, sculptor, seaman, seasonal,
sectarian, secular, seeker, selector, seller, senator, sender, sentinel, separatist, sergeant,
servant, server, settler, shaker, shaman, sharper, sheikh, sherlock, shocker, shopper, sibling,
sidekick, sinner, siren, sis, sitter, skater, skier, skinner, skipper, slayer, sleeper, slider,
smoker, smoothie, snoop, socialist, solicitor, songwriter, sonny, sophomore, soprano, sorcerer,
soul, sovereign, speaker, specialist, spectator, spectre, spinner, spirit, spoiler, spokesman,
sportsman, spouse, sprinter, sprite, squire, squirt, stalker, statesman, stepfather, stepmother,
steward, stiff, stoic, stoner, stranger, strategist, striker, stylist, subscriber, subsidiary,
subversive, successor, sucker, sultan, superman, superstar, supervisor, supplier, supporter,
surfer, surrogate, surveyor, survivor, swagger, sweetheart, sweetie, swimmer, tackle, taco, taker,
tart, taxpayer, teammate, tease, teaser, technician, teenager, teller, temp, tenant, terminator,
tester, thatcher, theorist, therapist, thinker, throwback, thug, tinker, titan, toaster, toddler,
torpedo, tout, tracer, tracker, trader, trailer, trainee, trainer, traitor, transient, translator,
traveler, traveller, treasurer, tribune, troll, trooper, trustee, tsar, tucker, turner, tutor,
tycoon, tyrant, umpire, uncle, underdog, undertaker, unionist, user, usher, valentine, valet,
vegan, vegetarian, vendor, vet, veteran, veterinary, vicar, victor, viewer, vigilante, villain,
viscount, visionary, visitor, vocalist, voluntary, volunteer, voter, voucher, voyager, waitress,
walker, wally, wannabe, ward, warden, warner, warrior, washer, watchdog, weasel, weaver, werewolf,
wheeler, whistler, widow, wight, winger, winner, witness, wiz, worker, wrestler, wright, writer,
yahoo, yogi, youngster, youth

**Made things: less familiar, a brand or a name, a part of something, two words in many languages, or close to a word that was kept** (905):

aba, abbey, accessory, acoustic, additive, aeroplane, afghan, aggregate, airbus, aircraft,
airfield, airline, airway, aisle, alley, ammo, ammunition, amplifier, android, annex, antibiotic,
antidote, apartment, aperture, apparatus, apparel, appliance, arcade, archive, arctic, ark,
armchair, armor, arms, arsenal, artillery, aspirin, assembly, asylum, attic, attire, auditorium,
auto, automobile, axe, axle, backdrop, backstage, backyard, bag, baggage, bailey, bale, ballast,
ballpark, ballroom, bandage, banjo, banner, barge, barometer, barrier, bars, basement, basin,
bath, bathroom, bathtub, baton, battleship, bayonet, bazaar, bead, beads, bedding, bedroom,
bender, berlin, bethel, bike, billboard, billy, bin, binder, blazer, blender, bling, blouse,
blower, boa, boards, boardwalk, boiler, bolster, bomb, bomber, bones, bonnet, bookshop, bookstore,
boot, booth, botanical, boulevard, bouquet, boutique, bow, boxers, braces, bracing, brad, brake,
brakes, brewery, brig, buck, buckle, buffet, buggy, bullet, bullpen, bumper, bungalow, bunk,
bunker, burner, buzzer, bypass, cab, cabaret, cabinet, cache, cafe, cafeteria, cam, cameo, camo,
cane, canopy, canteen, canvas, cap, capacitor, capitol, capsule, cardigan, cargo, carousel,
carriage, cart, cartridge, carving, cashmere, casing, casino, casket, cassette, casting, castor,
catheter, cellphone, ceramic, chains, chainsaw, chamber, chapel, chateau, chime, chute, cigarette,
circuit, citadel, clarence, clarinet, classic, classroom, cleaner, cleaners, clip, cloak,
clockwork, closet, cloth, clothes, clothing, clubhouse, coating, cockpit, coil, coliseum, collage,
collar, cologne, colors, colours, comb, commodity, commuter, compact, compressor, condo, conduit,
connector, console, consulate, container, convent, converter, cooker, cooler, coop, coping, cord,
cords, corrective, corvette, cosmetic, cosy, cot, cottage, couch, coulter, counter, coupe,
coupling, courthouse, courtroom, courtyard, cozy, crate, crib, crochet, croft, cruiser, cuff,
cupboard, curb, cure, cushion, dagger, dairy, dam, dashboard, davenport, deck, decker, decor,
decoration, deli, denim, deodorant, depot, derby, derrick, desk, destroyer, detector, detour,
detox, device, diagram, dial, diaper, diesel, digs, dirk, disc, dish, dishwasher, disposable,
distillery, ditch, dive, dixie, dock, dolly, domino, doodle, doorstep, doorway, dorm, dormitory,
dose, douche, drawers, dresser, driveway, dryer, dungeon, duplex, dwelling, dynamite, dynamo,
edging, electrode, elevated, embankment, embassy, emblem, enclosure, engraving, entrance,
equatorial, etching, ethernet, exit, export, eyeliner, eyeshadow, fabric, facade, facility,
facing, farm, farmhouse, fax, fencing, fender, fiddle, fife, firearm, fishery, fixture, flagship,
flannel, flap, flaps, flashlight, flask, flats, flooring, floppy, floss, foil, footage, footwear,
fore, forgery, fork, fort, foundry, frame, freeway, freezer, freight, frontal, furnace, furniture,
fuse, gadget, gage, galley, garage, garment, garner, garrison, gateway, gauge, gear, gearbox,
gearing, gem, generator, gig, goggles, gong, gown, graffiti, grange, grate, grating, grenade,
grocery, gunpoint, gutter, gym, gymnasium, hackney, hallway, hamper, handbag, handgun, hangar,
hanging, hank, hardcover, hardware, harem, harness, haven, headphone, headset, heater, hedge,
helm, hem, highway, hijab, hinge, hoe, hogan, hoist, holder, hone, hookup, hoop, hopper,
horseshoe, hose, hospice, hostel, housing, hub, hurdle, hut, hypnotic, idol, implant, import,
incubator, infirmary, ingredient, inn, innovation, instrument, interface, interstate, irons,
jacket, jail, jean, jeep, jersey, jet, jewel, jewellery, jewelry, jigsaw, jimmy, judas, jug,
junction, kat, kennel, kern, kirk, kit, knit, knitting, knob, knuckles, kremlin, kris, kylie, lab,
laboratory, labyrinth, lace, lager, lance, lander, landing, lane, laptop, laser, latch, launcher,
laundry, layer, leash, lei, lever, lifeboat, limo, limousine, linen, lining, links, load, loading,
lobby, locker, locomotive, lodging, loft, loo, loop, lorry, lotion, lounge, louvre, lucifer,
luggage, mac, machete, machinery, mack, madras, magnum, mailbox, makeup, mall, manifold, manor,
marina, marker, marquee, marseille, mart, mascara, masonry, mat, max, maxi, medication, membrane,
metro, mike, mill, milling, mini, miniature, missile, moat, modeling, modem, modernism, montage,
monument, mop, mortar, motel, motif, motor, motorbike, motorway, mound, mouthpiece, mural, muzzle,
netting, nightclub, nozzle, nuke, nursery, orchard, ordnance, ornament, ottoman, outlet, output,
overlay, overload, oxford, padding, paddle, paisley, pan, panel, pantry, pants, paperback,
parkway, parlor, parlour, partition, patio, pave, pavement, pavilion, payload, pedestal, peg, pen,
pendant, penthouse, pew, photograph, pickup, pier, pike, piling, pin, pinnacle, piping, pistol,
piston, pixel, placebo, plaid, plane, plate, platform, plating, platter, playhouse, plug,
plumbing, plush, ply, plywood, podium, poker, pole, pool, porcelain, porch, portal, portfolio,
pottery, potty, pouch, preventive, privy, projectile, projector, prop, pub, puck, pulpit, pump,
purse, quarters, quay, quilt, rack, radar, radial, rag, rail, railing, railroad, rails, railway,
ramp, ranch, ratchet, reactor, receiver, recorder, recording, reel, refill, refinery, regulator,
rein, relic, remake, replica, repository, reset, restroom, reversible, revolver, rib, rifle, rig,
rigging, rings, rink, roadside, roadway, robe, rod, roofing, rooms, rope, rosary, rotary, rotor,
rouge, roundabout, rudder, rug, rung, runway, saber, sack, salon, saloon, sanctuary, sash, satin,
sax, scenery, scooter, scoreboard, scourge, screen, scrubs, scuba, sculpture, seam, seating,
seats, sectional, sedan, segment, seine, seizing, sens, sensor, serge, setup, sewer, shack,
shades, sham, shampoo, shawl, shay, sheath, shell, shelter, shipment, shipyard, shook, shooter,
shortcut, shorts, shotgun, showroom, shrapnel, shrine, shroud, shutter, shuttle, sickle, sidewalk,
siding, sights, silk, simulator, skate, sketch, slab, slate, sled, sleeve, slit, slug, smoother,
snapshot, snippet, sofa, softball, sole, sonar, soundtrack, souvenir, spacecraft, spaceship,
spade, spear, specs, speedway, spoke, springer, stair, staircase, stairway, stall, stalls,
standby, staple, starboard, starship, starter, stays, stein, steps, stereo, stick, stitch,
stocking, stocks, stole, stool, stopping, storey, stove, strap, stretcher, string, stripe,
stronghold, structure, studio, subsection, subway, suit, sunglasses, sunscreen, surface, surrey,
sweatshirt, swimsuit, switch, synagogue, tablet, tails, tam, tammy, tanker, tape, taping, tarot,
tavern, teddy, telegraph, telly, terminal, terrace, terry, textile, theater, theatre, thread,
threads, throttle, throughput, tidy, tie, tights, timer, tire, tobacco, toby, tombstone, tool,
toothpaste, tore, tote, towel, toy, tram, transistor, transit, transport, trap, trapping,
treadmill, trench, trident, trigger, tripod, trivia, trolley, trunks, truss, tub, tube, tubing,
turbine, turnpike, turret, tweed, typewriter, tyre, ulster, urn, vaccine, vat, vault, vehicle,
velvet, veneer, vent, vest, vibes, villa, voodoo, walkway, wand, ware, warehouse, warmer, warship,
watercolor, waterproof, weapon, weaponry, wearable, weave, webcam, weeds, weir, wharf, wick,
wicket, wig, windshield, winery, wire, wiring, woodwork, woof, workings, workplace, workshop,
wrapper, wrapping, wreckage, yacht, zeppelin

**Animals: less familiar, a name, or close to one that was kept** (137):

algae, ani, ant, ape, argentine, bacteria, badger, beak, beef, bison, boar, bot, brent, brit,
britt, buffalo, bug, bulldog, bullock, calf, carcass, cat, cattle, cayman, charger, cheetah,
chick, clam, claw, clegg, cobra, cockroach, colt, cougar, cows, coyote, cricket, das, dobson, doe,
doggy, dove, drake, drone, dug, dun, elk, falcon, fang, feeder, feline, fetus, filly, finch,
firefly, fitch, flea, gator, goldfish, greyhound, grizzly, hare, hart, hawk, hen, hind, hippo,
hogg, hornet, horseback, hound, humans, insect, jaguar, jay, jenny, kitten, lamb, lark, leech,
livestock, liza, mammal, mammalian, mane, mankind, mara, mare, martin, merlin, mina, molly, moose,
moth, mule, mustang, newt, panther, parasite, pathogen, pet, phoebe, piggy, pinto, pony, poultry,
puma, pup, python, raptor, rat, raven, reindeer, reptile, rhino, ridley, robin, rodent, rudd,
saratoga, seaweed, serpent, slater, spawn, stag, stallion, sturgeon, swine, takin, terrier, toad,
tom, tortoise, viper, virus, vulture, wolverine

**Plants: less familiar, a name, or close to one that was kept** (130):

andromeda, aquatic, arbor, asparagus, aspen, bark, basil, beech, benny, biennial, birch,
blackjack, blade, blossom, blueberry, bluegrass, broccoli, bud, bulb, burr, bush, cassie, cedar,
celery, cereal, chestnut, climber, clocks, clover, coco, cod, cole, corolla, cranberry, crop,
cypress, daisy, dak, daphne, elm, embryo, erica, evergreen, falls, fir, foliage, fruit, fuji,
fungus, gemma, grapefruit, harvest, hawthorn, hazel, heath, heather, herb, hickory, holly, hops,
hull, iris, ivy, jasmine, juniper, kali, kernel, kiwi, laurel, lily, linden, ling, lotus,
magnolia, mahogany, maize, mandarin, maple, medic, mei, milo, mulberry, mum, myrtle, napa,
nutshell, oak, ornamental, parsley, perennial, phoenix, pine, pod, pollard, pollen, poppy,
raspberry, redwood, reed, rosemary, rowan, rue, rye, saffron, samba, sang, sesame, shrub,
snowball, soma, soy, spelt, spinach, spruce, squash, sticker, stigma, stump, thistle, thrift,
timothy, trumpets, tuna, tung, veronica, vine, viola, violet, weld, willow

**Food and drink: known in some countries only, a name, or close to one that was kept** (173):

alcohol, ale, avocado, baba, bacon, bagel, barbecue, barley, bartlett, berry, beverage, biscuit,
blackberry, blanc, bologna, bourbon, brandy, brazil, breakfast, brew, brittle, broth, brunch,
bubbly, bun, burger, burrito, carp, catfish, caviar, charlotte, cheddar, cheesecake, chile, chili,
chilli, chilly, chipotle, chips, chow, chuck, cider, cisco, citrus, cocoa, cola, collins,
coloring, colouring, congo, conserve, cracker, crisp, cuisine, cupcake, curry, custard, danish,
dessert, diet, dinner, dough, dressing, duff, eats, edible, eel, eggs, espresso, flour, forage,
fries, fudge, generic, geneva, gin, gluten, graham, gravy, greens, grinder, grouse, grub, gum,
halal, ham, hash, hay, helping, herbal, herring, java, jelly, kosher, lasagna, latte, leftovers,
lemonade, liquor, loaf, lollipop, lunch, luncheon, macon, malt, manhattan, marc, margarita,
martini, mayo, mayonnaise, mead, meal, meat, melon, muffin, murphy, napoleon, oatmeal, orange,
organs, partridge, pasta, pastry, patty, pea, perry, pickle, pie, pollock, pork, potion,
preserves, provisions, quail, ration, roe, rum, salsa, sauce, seafood, seasoning, serving,
shellfish, sherry, shortening, sling, snack, spirits, squid, steak, steamer, stuffing, sub, sup,
supper, sushi, syrup, takeaway, tequila, tofu, tomato, tonic, topping, trout, veg, vegetable,
veggie, vintage, vodka, whiskey, whisky, wiener

**The body: medical, or close to one that was kept** (104):

abdomen, adrenaline, ala, anterior, artery, atrium, belly, bile, braid, brow, buns, canine,
cartilage, chassis, cheek, chest, chromosome, clot, collagen, colon, cortex, costa, duct, enamel,
facial, flesh, forearm, gene, gland, graft, gut, haircut, hairstyle, hamstring, hip, hooks,
hormone, imperial, insulin, intestine, jaw, joint, kidney, knuckle, lap, lat, leaflet, lid,
ligament, limb, liver, lobe, lymph, marcel, marrow, mitt, mohawk, moustache, mucus, nail, nerve,
neuron, nucleus, oculus, optic, orb, organ, palate, palm, pancreas, pathway, pelvis, perm, pinky,
plaque, plasma, receptor, retina, roach, saliva, scalp, serum, shin, sinus, socket, spine, spleen,
sweat, teeth, tendon, thigh, thumbnail, thyroid, tissue, toe, torso, tummy, valve, vein, vessel,
waist, waters, whitehead, wrist

**Nature: less familiar, a name, or close to one that was kept** (110):

abyss, adjunct, agent, ascent, asteroid, bay, bayou, bedrock, ben, berg, binary, bluff, bog,
boulder, brook, calculus, canal, cape, cascade, cavity, chip, col, cosmos, cove, covering, creek,
crust, dale, dell, delta, downhill, electron, estuary, firth, foam, ford, fragment, glen, gorge,
grain, greenwood, grinding, gulf, highland, hillside, incline, inlet, ion, isle, laguna, landfill,
leak, ledge, loch, mainland, maria, marsh, mesa, meteorite, moor, ness, neutron, nova, nugget,
peninsula, photon, piedmont, pit, plateau, proton, pulp, radiator, ravine, remains, requisite,
ridge, rift, riverside, scrap, scraping, seaside, sediment, sheet, shore, shoreline, sierra,
silva, skim, slope, sod, splinter, strait, stream, strip, supernova, tor, trail, tributary,
trough, turf, universe, uphill, vale, variable, warren, waterway, web, wetland, wonderland,
woodland

**Materials: chemical, hard to draw, or close to one that was kept** (249):

abrasive, acetate, acid, acrylic, actin, adamant, adhesive, adobe, alligator, alloy, alum,
aluminium, aluminum, amino, ammonia, anime, antibody, antigen, arsenic, asbestos, asphalt, atom,
balm, benjamin, biomass, bran, brass, buffer, builder, caffeine, calcium, carbon, carbonate,
catalyst, cement, chad, char, charcoal, chemical, chloride, chlorine, chrome, chromium, cobalt,
coke, colour, compost, concrete, coolant, cyanide, debris, detergent, dew, digestive, dioxide,
dirt, dopamine, drier, dye, elixir, emery, enzyme, estrogen, ethanol, ether, fallout, fertilizer,
fiber, fibre, filler, filling, filth, firewood, fleece, flint, fluff, fluid, fluoride, fraction,
freshwater, frost, fuel, fumes, fur, garbage, garnet, gasoline, gel, glucose, goo, granite,
graphite, grease, grit, gunpowder, hardwood, helium, hemp, hydrogen, incense, indigo, infusion,
inhibitor, iodine, isotope, ivory, jade, jasper, junk, kinase, kraft, lac, lactose, lagging,
latex, lighter, lime, limestone, lipid, liquid, lithium, log, lumber, magma, magnesium, manila,
mash, matte, mercury, methane, methyl, mineral, mink, mixture, moderator, molecule, monoxide,
morocco, mould, muck, musk, nebula, nectar, neon, nickel, nicotine, nitrate, nitrogen, nylon,
opal, ore, otter, oxide, oxygen, ozone, packing, pad, palladium, parchment, particle, paste,
paving, peat, peptide, peroxide, pesticide, petrol, petroleum, phosphate, phosphorus, pigment,
plank, plaster, platinum, plutonium, poison, polymer, potassium, precursor, propane, protein,
quartz, raccoon, radical, residue, resin, rinse, rubber, rubbish, rubble, saline, sandstone, sap,
sapphire, scraps, seawater, serotonin, sewage, shale, silica, silicon, silicone, sizing, slag,
slime, sludge, snuff, soda, sodium, sol, solid, solution, solvent, spice, spray, stainless,
starch, steel, steroid, substrate, suede, sulfate, sulfur, sulphur, suspension, tar, thinner,
till, timber, tin, tinder, titanium, toxin, trash, tripoli, tungsten, turquoise, twins, uranium,
vapor, venom, vinyl, vitamin, volatile, wafer, waste, wastewater, yeast, zinc

**Not a thing: an action, a place in general, a measure or an idea, or hard to draw** (641):

abode, ace, adhesion, aerial, affinity, aftermath, alarm, ally, altitude, amber, anatomy, angle,
annoyance, anomaly, antiquity, appendix, arc, arena, armory, armour, array, arrival, assay, atlas,
attachment, attraction, attrition, audio, aurora, authority, automation, autopilot, avenue, axis,
backbone, backing, backlog, backseat, backside, backup, bait, bandwagon, bang, banquet, barb,
barrow, baseball, bass, bastion, batting, beacon, beam, beast, beauty, bent, berth, bias, binding,
biology, blank, blast, bleach, blizzard, blockade, bloom, blueprint, boarding, bolt, bond, border,
bottom, boundary, breach, breath, breeze, brink, brokerage, bulge, bullion, bundle, burden,
bureau, bust, cable, camouflage, canon, cant, carton, cast, chaos, charm, chart, chase, chat,
checkout, chemistry, chevron, choir, chop, chopper, chord, cinema, click, clinch, clinic, clout,
cohesion, column, coma, comma, component, composite, compound, con, connection, constraint,
cooling, copy, coral, cordon, core, corner, corona, corpus, cos, covert, craft, cream, crease,
creation, creature, crescent, crest, crossing, crossover, curiosity, curve, cutoff, cutting,
cyclone, cylinder, cyst, darn, daylight, debacle, decay, delicacy, dent, depiction, depression,
derivative, desktop, destiny, diameter, digit, dime, discharge, disco, disguise, disk, distortion,
document, dominance, dosage, dot, doughnut, downfall, draft, drain, drawing, drizzle, drove,
easter, ebony, ecstasy, edge, element, elements, elves, embroidery, emergency, eminence, emission,
emptiness, endemic, enemy, equator, essence, excavation, existence, expanse, facet, farce, fare,
farmland, fate, feast, feature, fetish, fig, filing, fin, fireball, fireman, firewall, fixing,
flair, flake, flank, flare, flashing, flip, flotation, fluke, flux, flyer, fold, folder, font,
footing, foreground, forte, fortune, forum, foundation, founder, fracture, framework, framing,
fraud, friction, fringe, funnel, gag, gal, gale, gall, gallery, gap, garland, gauntlet, germ,
gill, gimmick, glossy, glow, glowing, gossip, grad, grail, graphics, grave, gravity, grey, grid,
grip, groove, grounds, groundwork, grove, guinea, habit, hail, halo, hangover, harbour, hazard,
haze, header, heading, heap, heating, helix, heller, hemisphere, herpes, hiatus, hive, hobby,
hollow, homer, homestead, honesty, horror, hotspot, humanity, humour, hump, hybrid, hydra, icing,
icon, ideal, ignition, imitation, impedance, impetus, imprint, incidence, incision, inclusion,
indicator, induction, inertia, infrared, inhalation, injection, insulation, intake, intellect,
invention, inventory, inversion, item, jack, jargon, jog, jolly, kale, keel, keystone, kink,
kitty, landscape, lattice, ledger, lettuce, leverage, lien, lifeline, lighting, likeness, liner,
linkage, litter, loophole, lump, mail, mansion, mantle, margin, masking, matrix, mechanism,
medicine, mediocrity, melancholy, memorial, mess, meter, microwave, ministry, mint, mirage, mist,
mixer, module, mold, molding, mole, monsoon, moonlight, motive, mounting, mug, nap, nasal,
necessity, newsroom, niche, nick, node, nonsense, nook, notch, notebook, novel, novelty, nuisance,
nutrition, oasis, objective, oblique, obstacle, omnibus, opener, opera, operator, orphanage,
ounce, outcome, outfit, outpost, oval, overdrive, package, packaging, packet, paddy, palette,
pallet, panorama, pantheon, pap, para, parting, passage, pasture, patch, path, pattern, pawn,
pedal, peeling, pentagon, perimeter, periphery, pest, physique, pic, pillar, pinpoint, pip,
pipeline, plantation, playback, plaza, plume, pointer, poll, pore, port, portion, poster,
presence, pressing, primer, principal, prism, processor, promenade, prominence, proportion,
propulsion, prospect, psyche, publisher, punch, puncture, punt, queue, quid, quirk, radiation,
radius, rainfall, rarity, rattle, ray, rebate, rebirth, recap, recess, recession, rectangle,
reflection, refuge, rejection, relation, relish, reluctance, remedy, reminder, remnant, rent,
reservoir, residence, resistance, resolution, resonance, retainer, riddle, rim, rodeo, roller,
roulette, route, row, rubbing, ruin, rumble, runaway, sac, sake, sample, scattering, scoop, scope,
scotch, screening, scroll, scum, seat, sector, semi, sensation, sequence, setting, sewing, shade,
shaft, shape, shaving, shear, shedding, shielding, shipping, shire, shopping, showcase, shred,
sideline, silhouette, simulation, singleton, slice, slick, slot, smear, snag, snare, snowfall,
soil, spa, spark, spat, specimen, spectacle, spectrum, sphere, spike, sport, spotlight, spur,
stacks, staging, stake, starlight, stem, stew, stint, stoppage, storage, strain, strand,
streaming, strut, stunt, substitute, suction, suite, sunlight, sunrise, sunshine, supplement,
swag, swelling, swirl, symmetry, tab, tablespoon, tag, talent, tandem, tang, tangent, tanner,
taper, tapestry, teal, teaspoon, tee, television, tempest, tenor, terminus, terror, thaw,
threshold, tick, ticking, tier, token, torque, torrent, tot, tracing, tract, traction, trajectory,
transfer, treasury, trey, trimming, turbulence, turnaround, turning, turnout, turnover, twilight,
typhoon, ultrasound, uplift, vacancy, vacuum, van, vector, vegetation, verge, vitality, void,
volleyball, voltage, volume, vortex, wake, warming, washing, wedge, whiff, whipping, whirlwind,
widening, wireless, wit, wrinkle, yak, yard, yarn, zip, zodiac
