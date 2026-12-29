// SPDX-License-Identifier: AGPL-3.0-only
//
// The English card list (T-6.2, BOTS §2.2), and the base every other list is translated from
// (D-27). Familiar things that can be pictured, and no word inside another. How they were chosen,
// and every word turned down: cards.log.md. Where they came from: SOURCES.md.

import { split } from './split.ts';

export const WORDS_EN: readonly string[] = split(`
  airplane airport almond altar ambulance anchor angel ankle antenna apple apron aquarium arch arrow
  artist ash astronaut athlete backpack bakery balcony balloon bamboo banana barber barn barrel
  basket battery bean beard beaver bee bell belt bench bicycle bird blanket boat bone bottle boxer
  bracelet branch bread brick bride bridge bronze broom brush bubble bucket bull bus butcher
  butterfly button cabbage cactus cage cake camel camp candle candy cannon canoe canyon cardboard
  carpet carrot castle cave ceiling cello chain chair chalk champagne chandelier chariot cheese
  cherry chess chestnut chicken chimney chin chocolate cinnamon circle clay cliff clock cloud clown
  coal coat coconut comet compass continent cookie copper cork costume cotton cowboy crab cradle
  crane crater crocodile crown crystal cube cucumber curtain deer dentist detective diamond diary
  dice dinosaur doll dolphin dome donkey donut dragon drawer dress driver drum dust dwarf eagle egg
  elbow elephant elevator elf emerald engine envelope eyebrow factory fairy farmer feather fence
  finger fireplace fist flag flood flower flute fog forehead forest fountain fox fridge frog frost
  galaxy garden garland garlic gate ghost giant gift ginger giraffe glacier gladiator glasses globe
  glove goat goose gorilla grape grass greenhouse guitar hamburger hammer hammock hamster harbor
  harp hat hedgehog helicopter helmet hill hole holly honey horn horse hunter iceberg icicle ink
  iron jam jar jellyfish juice kangaroo ketchup kettle keyboard kitchen kite knee knife knight knot
  ladder lake lamp lantern lava lawyer leaf leather leg lemon lens leopard lighthouse lightning lion
  lipstick lizard lobster lung magazine magnet mammoth mango map marble mask mast mattress maze menu
  mermaid metal meteor microphone microscope milk mirror mistletoe mitten monastery monkey moon
  mosaic mosque mosquito moss motorcycle mountain mouse mouth mud mummy muscle museum mushroom
  mustache mustard napkin necklace needle nest newspaper ninja noodle nose nurse nutcracker ocean
  octopus olive onion orchestra orchid ornament oven owl oyster painting palace panda parachute
  parcel parrot paw peach peacock peanut pearl pencil pendulum penguin pepper perfume piano picnic
  pig pillow pilot pine pipe pirate pizza planet plastic playground plumber pocket poet pond popcorn
  potato powder priest prince prison prize propeller puddle pumpkin puppet puppy pyramid rabbit
  rainbow razor reef restaurant ribbon rice robot rocket roof rooster root rose saddle sailor salad
  salmon salt sandwich satellite sauna sausage saxophone scarf scientist scissors scorpion seal seed
  shark sheep shelf sheriff shield shirt shoe shoulder shovel shower shrimp silver singer skateboard
  skeleton ski skull sky sleigh smoke snail snake snow soap sock soldier soup spaghetti spider
  spiral sponge spoon spy square squirrel stadium stairs stamp star statue stomach stone storm
  strawberry submarine sugar suitcase sunset surgeon swamp swan sweater sword tail tank target
  tattoo taxi tea telephone telescope temple tent thief throat throne thumb thunder tiger tile
  tinsel toast toilet tomb tongue tooth torch tornado tourist tower toy tractor trampoline tray
  treasure tree triangle trophy truck trumpet trunk tulip tunnel turkey turtle umbrella unicorn
  uniform valley vampire vanilla vase veil vinegar vineyard violin volcano waffle wagon waiter
  wallet wallpaper walnut wardrobe wasp waterfall watermelon whale wheat wheel windmill window wine
  wing witch wizard wolf wood wool worm wreath yogurt zebra zipper zombie zoo
`);
