// SPDX-License-Identifier: AGPL-3.0-only
//
// Word forms, for the bot Hinter alone (BOTS §3, HN-BOT-6): it says no form of a hidden card, nor
// of a part of one. Not "dancing" for DANCE, "sang" for SINGER or "brows" for EYEBROW.
//
// The patterns may go too far, as from "corner" to "corn". That costs a hint that nobody misses,
// where a form that slips through looks like cheating. The Guesser must not guess like this, so it
// has rules of its own (`findWord`).

import { minContained, normalizeWord } from '../rules/hint.ts';
import { formsOf, type BotData } from './data.ts';

/**
 * What tells a form from its plain word, and what the plain word has there instead. The plurals
 * are in `formsOf`. Forms that no ending explains are here for the words on the cards only (found
 * with WordNet, T-6.4), so a new card may need a line. Russian has lists of its own below, and the
 * other languages get theirs with their data (T-7.3).
 */
const FORMS: Record<string, readonly (readonly [RegExp, string])[]> = {
  en: [
    [/(?:ing|ed|en|er|y|ful|ress)$/, ''],
    [/(?:ing|ed|en|er|y|al|ic|ist)$/, 'e'],
    [/(.)\1(?:ing|ed|en|er|y)$/, '$1'],
    [/ie[dr]$/, 'y'],
    [/v(?:ing|ed)$/, 'f'],
    [/(?:ly|ery)$/, ''],
    [/ist$/, 'o'],
    [/cy$/, 'te'],
    [/ular$/, 'le'],

    [/mice$/, 'mouse'],
    [/geese$/, 'goose'],
    [/teeth$/, 'tooth'],
    [/dice$/, 'die'],
    [/s[au]ng$/, 'sing'],
    [/drove$/, 'drive'],
    [/dr(?:ew|awn)$/, 'draw'],
    [/fl(?:ew|own)$/, 'fly'],
    [/fell$/, 'fall'],
    [/rose$/, 'rise'],
    [/lit$/, 'light'],
    [/flor(?:a|al|ist)$/, 'flower'],
    [/galactic$/, 'galaxy'],
    [/gigantic$/, 'giant'],
    [/dental$/, 'dentist'],
    [/surgical$/, 'surgeon'],
    [/propulsion$/, 'propeller'],

    // The same word in another spelling.
    [/yoghurt$/, 'yogurt'],
    [/mommy$/, 'mummy'],
  ],
};

/**
 * A word as the game compares words, and the plain words it may be a form of: "cyclists" gives
 * "cyclist" and "cycle" too. Only words that the bots know count, or "cherry" would give "cher".
 */
export function stemsOf(data: BotData, word: string): string[] {
  const patterns = FORMS[data.lang] ?? [];
  const stems = new Set([normalizeWord(word)]);
  // A word added on the way has its turn too.
  for (const stem of stems) {
    const plain = patterns.map(([form, instead]) => stem.replace(form, instead));
    for (const other of [...formsOf(data.lang, stem), ...plain]) {
      if (data.ids.has(other)) stems.add(other);
    }
  }
  return [...stems];
}

// Russian (T-7.3). A bot says plain words only, so no case of a card's word comes up. What does is
// a word made from it: ЛЕСНОЙ and ЛЕСНИК for ЛЕС, КОШАЧИЙ for КОШКА, ПОДВОДНЫЙ for ВОДА, and a
// word that shares a part with it: ВЕРТОЛЕТ for САМОЛЕТ. Players of Russian word games call such
// words "of one root" and do not allow them. A pair is told by what is left of both words without
// endings, suffixes and prefixes. The patterns are plain lists, so they often cut too much: МЕХ is
// refused beside МЕШОК. See the top of the file for why that is the cheaper mistake.

/**
 * Endings of a plain word, as `normalizeWord` writes them: its й is и. These are of an adjective,
 * of a verb and of a noun made from a verb, and any suffix may come before them.
 */
const RU_OPEN_ENDINGS = 'ться тись ть ти ыи ии ои ая яя ое ее ые ие ье'.split(' ');
/** A noun's own endings, and two that make an adverb of it: ЧАСАМИ, ДУХОМ. */
const RU_NOUN_ENDINGS = 'ия ья ами ом а я о е ь ы и у ю'.split(' ');

/** What makes a noun from another word: ЛЕСНИК from ЛЕС, ДОМИК from ДОМ. */
const RU_NOUN_SUFFIXES = (
  'льник ност енок онок очк ечк ушк юшк ышк ишк ичк енк ник ниц чик щик тел ост ств изн езн изм ' +
  'ист ени ани ищ ик ок ек ец иц ач ак як лк к ц'
).split(' ');
/** The same, where the list would cut a whole word: only when four letters are left of it. */
const RU_RARE_SUFFIXES = 'арь ер ор ун ир ух ин'.split(' ');
/** What makes an adjective or a verb. A noun's own stem has none: КОРОВА is not КОР and ОВ. */
const RU_OTHER_SUFFIXES = (
  'ическ тельн овск евск инск альн ельн ильн оват еват еньк оньк енн онн ичн лив чив еск аст льн ' +
  'ущ ющ ащ ящ ан ян ен ов ев ив ав ин ат ск нн н'
).split(' ');
/** Those of them that come before a suffix of a noun as well: СНЕГОВИК, ЗЕМЛЯНИКА. */
const RU_INNER_SUFFIXES = 'ов ев ян'.split(' ');

/**
 * Words whose root no list finds, by how they start or end. They are here for the words on the
 * cards only, so a new card may need a line. The last lines are the parts of the cards that are
 * joined words: a card is not cut into parts by rule, as a word to say is.
 */
const RU_ODD: readonly (readonly [RegExp, string])[] = [
  [/^льв/u, 'лев'],
  [/^сн(?:ить|овид)/u, 'сон'],
  [/^мш/u, 'мох'],
  [/^заи[чк]/u, 'заяц'],
  [/^коз[ел]/u, 'коз'],
  [/^древ(?:о|ес)/u, 'дерев'],
  [/^врат/u, 'ворот'],
  [/^(?:про)?хлад/u, 'холод'],
  [/^цвес/u, 'цвет'],
  [/^ветв/u, 'вет'],
  [/^яблон/u, 'ябл'],
  [/^белич/u, 'белк'],
  [/^облач/u, 'облак'],
  [/^небес/u, 'неб'],
  [/^пуст[оыа]/u, 'пуст'],
  [/^свеч/u, 'свет'],
  [/^гор(?:чи[цч]|еч)/u, 'горьк'],
  [/^горн/u, 'гор'],
  [/^(?:по|на|пере|у)?кры[тв]/u, 'крыш'],
  [/^светл/u, 'свет'],
  [/^полот(?:н|енц)/u, 'полот'],
  [/^замык/u, 'замок'],
  [/^(?:по|при|у|вы|за|пере|про|до|на|съ|въ|объ|отъ|подъ)?еха[тл]/u, 'езд'],
  [/^патруб/u, 'труб'],
  [/^ложе?ч/u, 'ложк'],
  [/^ремеш/u, 'ремен'],
  [/^тюрем/u, 'тюрьм'],
  [/^чернил/u, 'черн'],
  [/^вели[кч]/u, 'велик'],
  [/^царев/u, 'цар'],
  [/^поэ/u, 'поэт'],
  [/^свя[щт]/u, 'свят'],
  [/^туннел/u, 'тоннел'],
  [/^(?:письм|опис)/u, 'пис'],
  [/^(?:по|рас|за|вы|пере|о)?кра(?:с(?:ит|к[аи]|оч)|ш)/u, 'краск'],
  [/^окрас/u, 'краск'],
  [/^снегур/u, 'снег'],
  [/^морож/u, 'мороз'],
  [/^ночлег/u, 'ночь'],
  [/^уч(?:еб|и[тл]|ен)/u, 'уч'],
  [/^подар/u, 'дар'],

  [/^виноград/u, 'вин'],
  [/^аква/u, 'аква'],
  [/^зоо/u, 'зоо'],
  [/^авто(?!р)/u, 'авто'],
  [/^мото/u, 'мото'],
  [/^микро/u, 'микро'],
  [/^само.../u, 'само'],
  [/^теле(?:фон|скоп|виз|вид|граф|грам|кан|пер|пор|шоу|сер|вед|кам)/u, 'теле'],
  [/^мед(?:сестр|и[кц]|брат|пункт)/u, 'медиц'],
  [/..фон$/u, 'фон'],
  [/..скоп$/u, 'скоп'],
  [/..тека$/u, 'тека'],
  [/...олог$/u, 'олог'],
  [/^водо(?:пад|ем)/u, 'вод'],
  [/^водопад/u, 'пад'],
  [/^вертолет/u, 'верт'],
  [/^вертолет/u, 'лет'],
  [/^светофор/u, 'свет'],
  [/^космонавт/u, 'косм'],
  [/^космонавт/u, 'навт'],
  [/^аэропорт/u, 'аэр'],
  [/^аэропорт/u, 'порт'],
  [/^(?:зоо|аква)парк/u, 'парк'],
  [/^медсестр/u, 'сестр'],
  [/^сантехн/u, 'техн'],
  [/^сан(?:техн|уз|итар)/u, 'санит'],
  [/^осьминог/u, 'ног'],
  [/^единорог/u, 'рог'],
  [/^хоровод/u, 'хор'],
];

/**
 * Words that end or start like a word made from another, and are not: БЕЛКА has nothing of БЕЛЫЙ,
 * nor ЗАВОД of ВОДА. Nothing is cut from them, so that the other word stays free to say. All are
 * cards but the last two, which are words to say beside КОСТЬ and МЕДЬ.
 */
const RU_WHOLE = new Set(
  (
    'песок закат облако собака волк белка бабочка попугаи молоко перец горчица пончик кровать ' +
    'подушка тарелка ложка бутылка полотенце банка полка потолок забор пуговица кольцо локоть ' +
    'палец кость кошелек водитель гладиатор замок зоопарк мельница завод танк метеор танец краска ' +
    'картина пушка невеста королева подарок клубника костер медик'
  ).split(' '),
);

const RU_PREFIXES =
  'пере пред само полу под над при про раз рас без бес воз вос вы за на по от об до из ис со не'.split(
    ' ',
  );

const RU_LAST_VOWELS = /[аеиоуыэюя]+$/u;
/** Ь and Ъ are no sounds of their own: ТЮРЬМА and ТЮРЕМНЫЙ are told without them. */
const SIGNS = /[ьъ]/gu;
const RU_VOWEL = /[аеиоуыэюя]/u;
/**
 * The о or е that comes and goes before a word's last consonant: ОГОНЬ and ОГНЕННЫЙ, ПЕСОК and
 * ПЕСЧАНЫЙ. It does so before few consonants: БОЛОТО has no БОЛТ. A whole word has fewer still:
 * there is ОКОН in ПОДОКОННИК for ОКНО, and no КОРН in КОРОНА.
 */
const RU_FLEETING = /([^аеиоуыэюя])(?:[ое]([кнлр]ь?|[вт]ь)|е(ц))$/u;
const RU_FLEETING_WHOLE = /([^аеиоуыэюя])(?:[ое]([клр]ь?|[нвт]ь)|е(ц))$/u;
/** A part of a joined word has three letters or more, and a vowel before a consonant: not the ЧКА
 * of БАБОЧКА. */
const RU_PART = 3;
const RU_SYLLABLE = /[аеиоуыэюя][^аеиоуыэюя]/u;
/** The roots of two letters. Any other one says too little. */
const RU_SHORT = new Set(['ел', 'еж', 'ус', 'уч']);

/** What a stem is: the word with no more than a noun's ending off, or with a suffix of a noun
 * off, or with the ending or a suffix of an adjective or a verb off. */
const [WHOLE, MADE, OPEN] = [0, 1, 2];

/**
 * The sounds that take turns at the end of a root, in a word made from another: НОГА and НОЖКА,
 * УХО and УШКО. Ч stands for К in РУЧКА and for Ц in ПТИЧКА.
 */
function otherSounds(stem: string): string[] {
  const start = stem.slice(0, -1);
  if (stem.endsWith('ж')) return [`${start}г`];
  if (stem.endsWith('ш')) return [`${start}х`];
  if (stem.endsWith('ч')) return [`${start}к`, `${start}ц`];
  return [];
}

/**
 * What a Russian word may be made from: the word, then what is left without an ending, a prefix
 * and one suffix after another. With `parts`, a joined word gives its two parts as well: ВОД and
 * ПАД for ВОДОПАД. Empty for a language without such lists.
 */
export function rootsOf(lang: string, word: string, parts = false): string[] {
  if (lang !== 'ru') return [];
  const plain = normalizeWord(word);
  const cut = !RU_WHOLE.has(plain);
  const found = new Map<string, number>();
  // What is left of a word made from another may end in a vowel of that word: УЧИ of УЧИТЕЛЬ.
  // The vowel that ends a whole word is its own: РАДИО has no РАД.
  const add = (stem: string, kind: number): void => {
    for (const root of kind === WHOLE ? [stem] : [stem, stem.replace(RU_LAST_VOWELS, '')]) {
      if (root.length >= 2) found.set(root, Math.max(kind, found.get(root) ?? WHOLE));
    }
  };
  const addWord = (whole: string): void => {
    add(whole, WHOLE);
    for (const ending of cut ? RU_OPEN_ENDINGS : []) {
      // A verb has a vowel before its ТЬ, and КОСТЬ has none.
      const rest = whole.slice(0, -ending.length);
      if (whole.endsWith(ending) && (ending[0] !== 'т' || RU_VOWEL.test(rest.slice(-1))))
        add(rest, OPEN);
    }
    for (const ending of RU_NOUN_ENDINGS) {
      // A word to say that ends in О may be made from an adjective: СНЕЖНО. No card is.
      const kind = cut && parts && ending === 'о' ? OPEN : WHOLE;
      if (whole.endsWith(ending)) add(whole.slice(0, -ending.length), kind);
    }
  };
  const cutPrefixes = (): void => {
    for (const [stem, kind] of cut ? [...found] : []) {
      for (const prefix of RU_PREFIXES) {
        const rest = stem.slice(prefix.length);
        if (stem.startsWith(prefix) && rest.replace(SIGNS, '').length >= 3) add(rest, kind);
      }
    }
  };
  addWord(plain);
  cutPrefixes();
  for (const [stem] of cut && parts ? [...found] : []) {
    for (let at = RU_PART; at + RU_PART < stem.length; at++) {
      const [first, second] = [stem.slice(0, at), stem.slice(at + 1)];
      if (stem[at] !== 'о' && stem[at] !== 'е') continue;
      if (!RU_SYLLABLE.test(first) || !RU_SYLLABLE.test(second)) continue;
      add(first, WHOLE);
      addWord(second);
    }
  }
  // The second part of a joined word may have a prefix of its own: ЗАПИСЬ in АУДИОЗАПИСЬ.
  if (parts) cutPrefixes();
  // A stem found on the way has its turn too: a Map gives its new members to a loop over it.
  for (const [stem, kind] of found) {
    if (stem.length >= 4)
      add(stem.replace(kind === WHOLE ? RU_FLEETING_WHOLE : RU_FLEETING, '$1$2$3'), kind);
    if (!cut) continue;
    const without = (suffix: string, least: number, left: number): void => {
      if (stem.endsWith(suffix) && stem.length >= suffix.length + least)
        add(stem.slice(0, -suffix.length), left);
    };
    for (const suffix of RU_NOUN_SUFFIXES) without(suffix, 2, MADE);
    for (const suffix of RU_RARE_SUFFIXES) without(suffix, 4, MADE);
    for (const suffix of kind === MADE ? RU_INNER_SUFFIXES : []) without(suffix, 2, OPEN);
    for (const suffix of kind === OPEN ? RU_OTHER_SUFFIXES : []) without(suffix, 2, OPEN);
    // ДРУЖБА, РЕЗЬБА.
    if (/[жь]б$/u.test(stem)) add(stem.slice(0, -1), MADE);
    for (const other of kind === WHOLE ? [] : otherSounds(stem)) add(other, kind);
  }
  // A root from the list is a root already: nothing more is cut from it.
  const odd = RU_ODD.filter(([shape]) => shape.test(plain)).map(([, root]) => root);
  const roots = [...found.keys(), ...odd].map((root) => root.replace(SIGNS, ''));
  const whole = (root: string): boolean =>
    RU_VOWEL.test(root) && (root.length > 2 || RU_SHORT.has(root));
  return [...new Set(roots.filter(whole))];
}

/**
 * A check for one board: is a word a form of one of these cards, or of what a card starts or ends
 * with? The middle of a card says nothing: "earrings" is a fair hint for PEARL.
 */
export function formOfCard(data: BotData, cards: readonly string[]): (word: string) => boolean {
  const plain = cards.map(normalizeWord);
  const cardStems = new Set(cards.flatMap((card) => stemsOf(data, card)));
  const shortest = minContained(data.lang);
  const onCard = (stem: string): boolean =>
    cardStems.has(stem) ||
    (stem.length >= shortest && plain.some((card) => card.startsWith(stem) || card.endsWith(stem)));

  const cardRoots = new Set(cards.flatMap((card) => rootsOf(data.lang, card)));
  const madeFromCard = (word: string): boolean =>
    rootsOf(data.lang, word, true).some((root) => cardRoots.has(root));
  return (word) => stemsOf(data, word).some(onCard) || madeFromCard(word);
}
