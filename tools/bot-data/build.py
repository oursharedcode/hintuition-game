# SPDX-License-Identifier: AGPL-3.0-only
"""What the bots know about the words of one language (BOTS §2.3 and §2.4, T-6.1, T-7.3).

Reads the fastText words, most common first, and keeps those that can be a hint, the card words
that come later, and the well-known names. Then works out which words are closest to each card, and
writes it all to apps/worker/assets/bot/<lang>/. Run again on the same computer, it gives the same
files. English and Russian so far: another language needs its own rules for an ordinary word
(`RULES`), its own letters and its own list of words decided by hand, and one whose words have
many forms needs its grammar too (`GRAMMAR`).

    pip install numpy==2.5.5 nltk==3.9.1        (in a venv outside the repo)
    python -m nltk.downloader -d <cache>/nltk wordnet
    pip install pymorphy3==2.0.6 pymorphy3-dicts-ru==2.4.417150.4580142      (for Russian)
    BOT_DATA_CACHE=<cache> python build.py en
    BOT_DATA_CACHE=<cache> python build.py ru --list      (only prints what it would decide)

It also needs the offensive-word list in <cache>/lists/ldnoobw-<lang>.txt. SOURCES.md beside the
output says where each source comes from.
"""

import hashlib
import json
import re
import subprocess
import sys
from collections import Counter, defaultdict
from collections.abc import Callable
from pathlib import Path

import numpy as np

from fetch import cache, fetch

WORDS = 20_000  # English keeps this many words, and then only the cards and the words listed by hand
# Every word that the rules keep in these rows was read by hand (<lang>.words.txt), and none after.
READ = {"en": 41_000, "ru": 100_000}
# Russian has a row for every case of a noun. A form that is not the plain word is kept, so that a
# bot understands it, only in these first rows.
FORM_ROWS = 60_000
LETTERS = {"en": "[a-z]", "ru": "[а-яё]"}
DIMENSION = 128
NEIGHBOURS = 1_500

HERE = Path(__file__).parent
REPO = HERE.parent.parent

# What a rule answers for a word: "say", "hear" or "drop", and why it is dropped.
Rule = Callable[[str, int], tuple[str, str]]


def card_words(lang: str) -> list[str]:
    """The cards, asked from the game's own code."""
    code = (
        "import { WORD_LISTS } from './apps/worker/src/words/index.ts';"
        f"console.log(WORD_LISTS['{lang}'].words.join('\\n'))"
    )
    node = ["node", "--input-type=module", "-e", code]
    out = subprocess.run(node, cwd=REPO, stdout=subprocess.PIPE, encoding="utf-8", check=True)
    return out.stdout.split("\n")[:-1]


def by_hand(lang: str) -> tuple[dict[str, str], dict[str, list[str]]]:
    """The words of <lang>.words.txt, each with "drop", "hear", "say" or "name". And the cards of
    its "like" lines, each with the words that it takes its numbers from."""
    decided, like = {}, {}
    for line in (HERE / f"{lang}.words.txt").read_text(encoding="utf-8").splitlines():
        if line.startswith("  ") and decision == "like":
            card, *others = line.split()
            like[card] = others
        elif line.startswith("  "):
            decided |= dict.fromkeys(line.split(), decision)
        elif line and not line.startswith("#"):
            decision = line.split(":")[0]
    return decided, like


def banned_terms() -> list[str]:
    """Extra words to drop, read from a script that not every copy of the repo has. Where it is
    missing, no word is dropped for them."""
    check = REPO / "scripts" / "check-ip-terms.mjs"
    if not check.exists():
        return []
    script = check.read_text(encoding="utf-8")
    return [a + b for a, b in re.findall(r"\['(.+?)', '(.+?)'\]", script)]


def english(row_of: dict[str, int], decided: dict[str, str]) -> Rule:
    """Says yes to a WordNet word with a small first letter, or to a form of one. Another word is
    a name when it is more common with a capital, and otherwise a word that bots only hear."""
    import nltk

    nltk.data.path.insert(0, str(cache() / "nltk"))
    from nltk.corpus import wordnet as wn

    small = {name for s in wn.all_synsets() for name in s.lemma_names() if name.islower()}

    def rule(word: str, row: int) -> tuple[str, str]:
        if any(wn.morphy(word, part) in small for part in "nvar"):
            return "say", ""
        if row_of.get(word.capitalize(), row) < row:
            return "drop", "a name: more common with a capital, and not in WordNet"
        return "hear", ""

    return rule


def russian(row_of: dict[str, int], decided: dict[str, str]) -> Rule:
    """A bot says the plain form of a word alone: who or what (кошка), which (белый), to do what
    (летать) and how (быстро). It hears the other forms of a word that is kept (кошки, белая), and
    the little words of grammar. The dictionary tells which is which.

    A word that is taken out by hand goes with all its forms. A word that the dictionary lacks is
    dropped, unless it is listed by hand: most of them are scraps of web pages.
    """
    import pymorphy3

    morph = pymorphy3.MorphAnalyzer()
    decided = {word.replace("ё", "е"): decision for word, decision in decided.items()}
    names = {"Name", "Surn", "Patr", "Geox", "Orgn", "Trad"}
    odd = {"Abbr", "Erro", "Dist", "Slng", "Init", "Apro"}
    grammar = {"NPRO", "PREP", "CONJ", "PRCL", "INTJ", "NUMR", "PRED", "COMP"}

    def is_plain(tag) -> bool:
        if odd & tag.grammemes:
            return False
        if tag.POS == "NOUN":
            return "nomn" in tag and ("sing" in tag or "Pltm" in tag)
        if tag.POS == "ADJF":
            return {"nomn", "masc", "sing"} <= tag.grammemes
        return tag.POS in ("INFN", "ADVB")

    def rule(word: str, row: int) -> tuple[str, str]:
        known = [p for p in morph.parse(word) if p.is_known and not names & p.tag.grammemes]
        plain_words = {p.normal_form.replace("ё", "е") for p in known}
        if any(decided.get(plain) == "drop" for plain in plain_words):
            return "drop", "a form of a word taken out by hand"
        if not known:
            if row_of.get(word.capitalize(), row) < row:
                return "drop", "a name: more common with a capital"
            return "drop", "not in the dictionary (or only as a name)"
        # A reading that is rare, as лет for лёт, does not make a word plain.
        if sum(p.score for p in known if is_plain(p.tag)) >= 0.02:
            # Only the word itself is heard by hand, in either spelling: чёрт with черт. Its other
            # readings are other words: скала is not скал.
            return ("hear" if decided.get(word.replace("ё", "е")) == "hear" else "say"), ""
        if any(p.tag.POS in grammar or "Apro" in p.tag for p in known) and row < READ["ru"]:
            return "hear", ""
        if row < FORM_ROWS:
            return "hear", ""
        return "drop", "a rarer form of a word"

    return rule


RULES = {"en": english, "ru": russian}

# The grammar of a Russian word, which `level` takes out of its numbers: its part of speech, its
# gender, number and case, and the tense and person of a verb. What a word means stays in: whether
# it names a living thing, and whether the action of a verb is finished.
GRAMMAR = {
    "ru": "NOUN ADJF ADJS COMP VERB INFN PRTF PRTS GRND NUMR ADVB NPRO PRED PREP CONJ PRCL INTJ "
    "masc femn neut sing plur nomn gent datv accs ablt loct pres past futr 1per 2per 3per impr"
}


def read_grammar(lang: str, words: list[str]) -> tuple[np.ndarray, list[str | None]]:
    """What the dictionary says of each word of the file.

    First a row of numbers: how likely the word has each part of the grammar, and a last 1 for
    every word. Then the plain word that it is a form of, with Е for Ё, when it is a form of one
    word alone or nearly so: кошки of кошка, and none for стали, which is сталь or стать.
    """
    import pymorphy3

    morph = pymorphy3.MorphAnalyzer()
    parts = GRAMMAR[lang].split()
    ordinary = re.compile(f"{LETTERS[lang]}+(-{LETTERS[lang]}+)*")
    x = np.zeros((len(words), len(parts) + 1))
    x[:, -1] = 1
    plain_of: list[str | None] = []
    for i, word in enumerate(words):
        readings = morph.parse(word)
        for reading in readings:
            x[i, [j for j, part in enumerate(parts) if part in reading.tag]] += reading.score
        plain = Counter()
        for reading in readings if ordinary.fullmatch(word) else []:
            if reading.is_known:
                plain[reading.normal_form.replace("ё", "е")] += reading.score
        best = max(plain, key=plain.get, default=None)
        plain_of.append(best if best and plain[best] >= 0.9 * sum(plain.values()) else None)
    return x, plain_of


def level(lang: str, vectors: np.ndarray, rows: list[int], x: np.ndarray) -> None:
    """Takes out of the numbers of every word what its grammar explains.

    fastText learns a word from the words around it and from its own letters, and in Russian both
    tell its gender and case: two nouns in -а stand closer than a noun in -а and one that ends in
    a consonant, whatever they mean. Left in, that makes a bot link РЕКА with ПЕЩЕРА and РАДУГА.
    Each part of the grammar has one direction among the kept words, and that is taken off every
    word that has it. What the part of speech alone explains is put back: a noun stays nearer to
    the nouns than to the verbs, as in English, but to all nouns alike. Every word leaves with the
    same length, 1, for the means that `gather` takes.
    """
    speech = [j for j, part in enumerate(GRAMMAR[lang].split()) if part.isupper()] + [-1]
    kept = vectors[rows].astype(np.float64)
    share = np.linalg.lstsq(x[rows], kept, rcond=None)[0]
    share[speech] -= np.linalg.lstsq(x[rows][:, speech], kept, rcond=None)[0]
    for start in range(0, len(vectors), 20_000):
        vectors[start : start + 20_000] -= x[start : start + 20_000] @ share
    vectors /= np.linalg.norm(vectors, axis=1, keepdims=True)


def gather(
    words: list[str],
    vectors: np.ndarray,
    rows: list[int],
    plain_of: list[str | None],
    fixed: dict[str, np.ndarray],
) -> None:
    """Gives a word and its forms one set of numbers: the mean of them all, once `level` has run.

    Russian text has a row for each case of a noun, so what the file knows of one word is spread
    over its forms, and the plain form alone knows less than an English word does. All rows of the
    file count, also the forms that are too rare to be kept. A form that may be one of two words
    keeps its own numbers. `fixed` has the numbers of the cards that are given theirs by hand, and
    their forms get those.
    """
    forms = defaultdict(list)
    for row, plain in enumerate(plain_of):
        if plain is not None:
            forms[plain].append(row)
    mean = dict(fixed)
    for row in rows:
        plain = words[row].replace("ё", "е")
        if plain in forms and plain not in mean:
            mean[plain] = vectors[sorted({row, *forms[plain]})].astype(np.float64).mean(axis=0)
    for row in rows:
        plain = words[row].replace("ё", "е")
        if plain not in mean:
            plain = plain_of[row]
        if plain in mean:
            vectors[row] = mean[plain] / np.linalg.norm(mean[plain])


def choose(
    lang: str, words: list[str], cards: list[str], decided: dict[str, str], listing: bool
) -> tuple[list[int], list[int], set[str]]:
    """The rows of the words to keep, those of the names, and all that a bot never says."""
    row_of = {word: row for row, word in enumerate(words)}
    if unmet := [word for word in decided if word not in row_of]:
        sys.exit(f"Listed by hand, but not in the vector file: {unmet}")
    names = sorted(row_of[word] for word in decided if decided[word] == "name")
    named = {words[row].lower() for row in names}
    if len(named) < len(names):
        count = Counter(words[row].lower() for row in names)
        sys.exit(f"Two names are one word in small letters: {[w for w in count if count[w] > 1]}")
    wanted = {*cards, *(word for word in decided if decided[word] in ("hear", "say"))}
    offensive = {*(cache() / "lists" / f"ldnoobw-{lang}.txt").read_text("utf-8").splitlines()}
    banned = banned_terms()
    rule = RULES[lang](row_of, decided)
    shape = re.compile(LETTERS[lang] + "{2,20}")
    dropped: Counter[str] = Counter()
    rows, unsaid = [], set()

    for row, word in enumerate(words):
        late = len(rows) >= WORDS if lang == "en" else row >= READ[lang]
        if late and word not in wanted:
            continue
        if word.lower() in named:
            decision, reason = "drop", "a form of a name (the names are added after this)"
        elif word in decided:
            decision = decided[word]
            reason = "taken out by hand"
        elif not shape.fullmatch(word):
            decision, reason = "drop", "not 2 to 20 small letters (capitals, numbers, signs)"
        elif word in offensive:
            decision, reason = "drop", "on the offensive-word list"
        elif any(term in word for term in banned):
            decision, reason = "drop", "an extra word to drop"
        else:
            decision, reason = rule(word, row)

        if listing and (decision != "drop" or reason.startswith("not in the dictionary")):
            print(decision, row, word)
        if decision == "drop":
            dropped[reason] += 1
            continue
        if decision == "hear":
            unsaid.add(word)
        rows.append(row)
        if lang == "en" and len(rows) == WORDS and row >= READ[lang]:
            sys.exit(f"Row {row:,} is needed, but only {READ[lang]:,} were read by hand.")

    if listing:
        sys.exit()
    for reason, count in dropped.most_common():
        print(f"{count:7,} dropped: {reason}")
    kept = {words[row] for row in rows}
    print(f"{len(kept):7,} kept, of which {len(unsaid):,} are never said by a bot")
    if lang == "en":
        print(f"{rows[WORDS - 1] + 1:7,} rows were needed for the first {WORDS:,}")
    print(f"{len(names):7,} names are understood too, and never said")
    if lost := [card for card in cards if card not in kept or card in unsaid]:
        sys.exit(f"A bot must know these cards and be able to say them: {lost}")
    return rows, names, unsaid | named


def unit(x: np.ndarray) -> np.ndarray:
    """The same directions, each with length 1."""
    return x / np.linalg.norm(x, axis=1, keepdims=True)


def shrink(vectors: np.ndarray, plain: np.ndarray | None = None) -> np.ndarray:
    """128 whole numbers for each word: the main directions, then length 127.

    The directions are those of the `plain` words, when they are given. Russian keeps many forms of
    one word, and directions found among all of them would tell the cases apart, not the meanings.
    """
    x = vectors.astype(np.float64)
    sample = x if plain is None else x[plain]
    mean = sample.mean(axis=0)
    x -= mean
    sample = x if plain is None else sample - mean
    axes = np.linalg.eigh(sample.T @ sample)[1][:, : -DIMENSION - 1 : -1]  # the largest come last
    axes *= np.sign(axes[np.abs(axes).argmax(axis=0), np.arange(DIMENSION)])  # it may flip them
    return np.rint(127 * unit(x @ axes)).astype(np.int8)


def fit(names: np.ndarray, vectors: np.ndarray, small: np.ndarray, cards: np.ndarray) -> np.ndarray:
    """128 whole numbers for each name, which keep it as close to every card as its 300 are.

    `shrink` keeps what sets ordinary words apart, and that loses much of a name. A bot compares a
    name with the cards only, so the numbers are fitted to the cards. Half of what all names share
    is taken off first: with all of it left in, "continent" is the closest card to nearly every
    country, and with none of it some guesses are odd.
    """
    names, vectors = names.astype(np.float64), vectors.astype(np.float64)
    name = unit(names - names.mean(axis=0) / 2)
    card = unit(vectors[cards] - vectors.mean(axis=0))
    x = np.linalg.lstsq(small[cards] / 127, card @ name.T, rcond=None)[0].T
    return np.rint(127 * unit(x)).astype(np.int8)


def closest(vectors: np.ndarray, cards: np.ndarray, said: np.ndarray):
    """For each card, the 1,500 closest of the words a bot may say, and how close: at most 127."""
    whole = vectors.astype(np.int32)
    dots = whole[cards] @ whole[said].T
    best = np.argsort(-dots, axis=1, kind="stable")[:, :NEIGHBOURS]
    sims = np.rint(np.take_along_axis(dots, best, axis=1) / 127)
    return said[best], np.minimum(sims, 127)


def sources(lang: str, rows: int) -> dict[str, str]:
    """Where the words and the rules of a language come from, for its manifest."""
    found = {
        "fastText": f"cc.{lang}.300.vec.gz (2019-01-18), the first {rows:,} rows",
        "LDNOOBW": f"file {lang}, commit 4638b97 (2020-07-13)",
    }
    if lang == "en":
        import nltk

        return found | {"WordNet": f"3.0, through NLTK {nltk.__version__}"}
    import pymorphy3

    late = rows - min(rows, 200_000)
    found["fastText"] = found["fastText"].replace(f"{rows:,} rows", f"200,000 rows and {late} later words")
    meta = pymorphy3.MorphAnalyzer().dictionary.meta
    revision = f"{meta['source_version']}, revision {meta['source_revision']}"
    return found | {"OpenCorpora": f"dictionary {revision}, through pymorphy3 {pymorphy3.__version__}"}


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    lang = sys.argv[1]
    cards = card_words(lang)
    decided, like = by_hand(lang)
    words, vectors = fetch(lang, [*cards, *(word for others in like.values() for word in others)])
    if unmet := [word for line in like.items() for word in (line[0], *line[1]) if word not in words]:
        sys.exit(f"On a 'like' line, but not in the vector file: {unmet}")
    rows, names, unsaid = choose(lang, words, cards, decided, "--list" in sys.argv)
    if lang in GRAMMAR:
        x, plain_of = read_grammar(lang, words)
        level(lang, vectors, rows, x)
    stand_ins = {
        card: vectors[[words.index(word) for word in others]].mean(axis=0)
        for card, others in like.items()
    }
    if lang in GRAMMAR:
        gather(words, vectors, rows, plain_of, stand_ins)
    else:
        for card, numbers in stand_ins.items():
            vectors[words.index(card)] = numbers
    vocab = [words[row].lower() for row in rows + names]
    if len(vocab) > 65_535:
        sys.exit(f"{len(vocab):,} words: a word's line must fit in 16 bits (BOTS §2.4).")
    id_of = {word: i for i, word in enumerate(vocab)}
    card_ids = np.array(sorted(id_of[card] for card in cards))
    said = np.array([i for i, word in enumerate(vocab) if word not in unsaid])
    small = shrink(vectors[rows], None if lang == "en" else said)
    ids, sims = closest(small, card_ids, said)
    if names:
        small = np.vstack([small, fit(vectors[names], vectors[rows], small, card_ids)])

    files = {
        "vocab.txt": "".join(f"{word}\n" for word in vocab).encode(),
        "unsaid.txt": "".join(f"{word}\n" for word in vocab if word in unsaid).encode(),
        "vectors.i8": small.tobytes(),
        "neighbours.bin": card_ids.astype("<u2").tobytes()
        + ids.astype("<u2").tobytes()
        + sims.astype(np.int8).tobytes(),
    }
    manifest = {
        "language": lang,
        "words": len(vocab),
        "unsaid": len(unsaid),
        "names": len(names),
        "cards": len(cards),
        "dimension": DIMENSION,
        "neighbours": NEIGHBOURS,
        "sources": sources(lang, len(words)),
        "sha256": {name: hashlib.sha256(data).hexdigest() for name, data in files.items()},
    }
    files["manifest.json"] = (json.dumps(manifest, indent=2) + "\n").encode()

    folder = REPO / "apps" / "worker" / "assets" / "bot" / lang
    folder.mkdir(parents=True, exist_ok=True)
    for name, data in files.items():
        (folder / name).write_bytes(data)
        print(f"{len(data):11,} bytes  {name}")

    print("\nThe words closest to 15 cards, without the forms of the card's own word:")
    for card in cards[:: len(cards) // 15][:15]:
        near = ids[np.searchsorted(card_ids, id_of[card])]
        print(f"  {card}: {', '.join([vocab[i] for i in near if card[:5] not in vocab[i]][:10])}")


if __name__ == "__main__":
    main()
