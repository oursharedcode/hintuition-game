// SPDX-License-Identifier: AGPL-3.0-only
//
// Which English card words are in each theme (HN-PLAY-9, D-28). A word may be in several, and the
// few that are in none are dealt only from the whole list. The other languages' words take their
// themes from here (`translated.ts`).

import type { Theme } from '@hintuition/shared';
import { split } from './split.ts';

export const THEMES_EN: Record<Theme, readonly string[]> = {
  animals: split(`
    aquarium beaver bee bird bull butterfly cage camel chicken crab crocodile deer dinosaur dolphin
    donkey eagle egg elephant feather fox frog giraffe goat goose gorilla hamster hedgehog horn
    horse jellyfish kangaroo leopard lion lizard lobster mammoth monkey mosquito mouse nest octopus
    owl oyster panda parrot paw peacock penguin pig puppy rabbit rooster saddle salmon scorpion seal
    shark sheep shrimp snail snake spider squirrel swan tail tiger trunk turkey turtle wasp whale
    wing wolf worm zebra zoo
  `),
  plants: split(`
    almond bamboo bean branch cabbage cactus carrot cherry chestnut cinnamon coconut cotton cucumber
    flower forest garden garlic ginger grape grass greenhouse holly leaf lemon mango mistletoe moss
    mushroom olive onion orchid peach peanut pine potato pumpkin root rose seed strawberry tree
    trunk tulip vanilla vineyard walnut watermelon wheat wood wreath
  `),
  food: split(`
    almond apple bakery banana bean bread cabbage cake candy carrot champagne cheese cherry chestnut
    chicken chocolate cinnamon coconut cookie cucumber donut egg garlic ginger grape hamburger honey
    jam juice ketchup lemon lobster mango menu milk mushroom mustard noodle olive onion oyster peach
    peanut pepper picnic pizza popcorn potato pumpkin restaurant rice salad salmon salt sandwich
    sausage shrimp soup spaghetti strawberry sugar tea toast turkey vanilla vinegar waffle walnut
    watermelon wheat wine yogurt
  `),
  home: split(`
    apron balcony barrel basket bench blanket bottle broom brush bucket candle carpet ceiling chair
    chandelier chimney clock cradle curtain drawer envelope fence fireplace fridge garland hammer
    hammock iron jar kettle kitchen knife ladder lamp lantern mattress mirror napkin needle
    nutcracker ornament oven pillow pipe roof scissors shelf shovel shower soap sponge spoon stairs
    telephone tile tinsel toilet torch tray umbrella vase wallpaper wardrobe window
  `),
  body: split(`
    ankle apron backpack beard belt bone bracelet button chin coat costume cotton crown diamond
    dress elbow emerald eyebrow finger fist forehead glasses glove hat helmet knee leather leg
    lipstick lung mask mitten mouth muscle mustache necklace nose pearl perfume pocket razor ribbon
    scarf shirt shoe shoulder skeleton skull sock stomach sweater tattoo throat thumb tongue tooth
    umbrella uniform veil wallet wool zipper
  `),
  jobs: split(`
    artist astronaut athlete barber boxer butcher clown cowboy dentist detective driver farmer
    gladiator hunter lawyer nurse pilot pirate plumber poet priest sailor scientist sheriff singer
    soldier spy surgeon thief uniform waiter
  `),
  places: split(`
    airport altar aquarium arch bakery balcony barn bridge camp castle dome elevator factory
    fountain garden gate greenhouse harbor lighthouse monastery mosque museum palace playground
    prison pyramid restaurant sauna stadium temple tent tomb tower tunnel vineyard windmill zoo
  `),
  transport: split(`
    airplane airport ambulance anchor bicycle boat bridge bus canoe chariot driver elevator engine
    harbor helicopter mast motorcycle parachute pilot propeller rocket saddle sailor skateboard
    sleigh submarine tank taxi tractor truck tunnel wagon wheel wing
  `),
  earth: split(`
    canyon cave clay cliff cloud coal comet compass continent crater flood fog forest frost galaxy
    glacier globe hill iceberg icicle lake lava lightning map meteor moon mountain mud ocean planet
    pond puddle rainbow reef sky snow star stone storm sunset swamp thunder tornado valley volcano
    waterfall
  `),
  science: split(`
    antenna astronaut battery bronze circle comet copper crystal cube dinosaur engine galaxy iron
    keyboard lens magnet metal meteor microphone microscope moon pendulum planet plastic robot
    rocket satellite scientist silver skeleton spiral square star telephone telescope triangle
  `),
  arts: split(`
    artist bell brush cello chalk clay costume drum flute guitar harp horn ink marble mask
    microphone mosaic museum orchestra painting pencil piano poet puppet saxophone singer statue
    tattoo trumpet violin
  `),
  sport: split(`
    arrow athlete backpack balloon bicycle boxer camp canoe chess dice doll flag glove helmet kite
    maze parachute picnic playground prize puppet skateboard ski stadium target tent toy trampoline
    trophy
  `),
  tales: split(`
    angel arrow broom cannon castle chariot crown dragon dwarf elf fairy ghost giant gladiator
    knight maze mermaid mirror mummy ninja palace pirate prince shield skull sword throne tomb
    treasure unicorn vampire witch wizard zombie
  `),
  christmas26: split(`
    angel bell candle chestnut chimney cinnamon cookie elf fireplace frost garland gift holly icicle
    mistletoe mitten nutcracker ornament pine ribbon sleigh snow star tinsel toy wreath
  `),
};
