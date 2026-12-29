# SPDX-License-Identifier: AGPL-3.0-only
"""What the bots know about the words of one language (BOTS §2.3 and §2.4, T-6.1).

Reads the fastText words, most common first, until 20,000 are kept that can be a hint, and adds the
card words that come later and the well-known names. Then works out which words are closest to each
card, and writes it all to apps/worker/assets/bot/<lang>/. Run again on the same computer, it gives
the same files. English only so far: another language needs its own `ordinary_words`, its own
letters and its own list of words decided by hand.

    pip install numpy==2.5.5 nltk==3.9.1        (in a venv outside the repo)
    python -m nltk.downloader -d <cache>/nltk wordnet
    BOT_DATA_CACHE=<cache> python build.py en

It also needs the offensive-word list in <cache>/lists/ldnoobw-<lang>.txt. SOURCES.md beside the
output says where each source comes from.
"""

import hashlib
import json
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

import nltk
import numpy as np

from fetch import cache, fetch

WORDS = 20_000
READ = 41_000  # every word in these rows was read by hand (<lang>.words.txt), and none after them
DIMENSION = 128
NEIGHBOURS = 1_500

HERE = Path(__file__).parent
REPO = HERE.parent.parent


def card_words(lang: str) -> list[str]:
    """The cards, asked from the game's own code."""
    code = (
        "import { WORD_LISTS } from './apps/worker/src/words/index.ts';"
        f"console.log(WORD_LISTS['{lang}'].words.join('\\n'))"
    )
    node = ["node", "--input-type=module", "-e", code]
    out = subprocess.run(node, cwd=REPO, stdout=subprocess.PIPE, encoding="utf-8", check=True)
    return out.stdout.split("\n")[:-1]


def by_hand(lang: str) -> dict[str, str]:
    """The words of <lang>.words.txt, each with "drop", "hear", "say" or "name"."""
    decided = {}
    for line in (HERE / f"{lang}.words.txt").read_text(encoding="utf-8").splitlines():
        if line.startswith("  "):
            decided |= dict.fromkeys(line.split(), decision)
        elif line and not line.startswith("#"):
            decision = line.split(":")[0]
    return decided


def banned_terms() -> list[str]:
    """Extra words to drop, read from a script that not every copy of the repo has. Where it is
    missing, no word is dropped for them."""
    check = REPO / "scripts" / "check-ip-terms.mjs"
    if not check.exists():
        return []
    script = check.read_text(encoding="utf-8")
    return [a + b for a, b in re.findall(r"\['(.+?)', '(.+?)'\]", script)]


def ordinary_words():
    """A test that says yes to a WordNet word with a small first letter, or to a form of one."""
    nltk.data.path.insert(0, str(cache() / "nltk"))
    from nltk.corpus import wordnet as wn

    small = {name for s in wn.all_synsets() for name in s.lemma_names() if name.islower()}
    return lambda word: any(wn.morphy(word, part) in small for part in "nvar")


def choose(lang: str, words: list[str], cards: list[str]) -> tuple[list[int], list[int], set[str]]:
    """The rows of the words to keep, those of the names, and all that a bot never says."""
    row_of = {word: row for row, word in enumerate(words)}
    decided = by_hand(lang)
    if unmet := [word for word in decided if word not in row_of]:
        sys.exit(f"Listed by hand, but not in the vector file: {unmet}")
    names = sorted(row_of[word] for word in decided if decided[word] == "name")
    named = {words[row].lower() for row in names}
    wanted = {*cards, *(word for word in decided if decided[word] in ("hear", "say"))}
    offensive = {*(cache() / "lists" / f"ldnoobw-{lang}.txt").read_text("utf-8").splitlines()}
    banned = banned_terms()
    ordinary = ordinary_words()
    dropped: Counter[str] = Counter()
    rows, unsaid = [], set()

    for row, word in enumerate(words):
        if len(rows) >= WORDS and word not in wanted:
            continue
        if word.lower() in named:
            decision, reason = "drop", "a form of a name (the names are added after this)"
        elif word in decided:
            decision = decided[word]
            reason = "taken out by hand"
        elif not re.fullmatch(r"[a-z]{2,20}", word):
            decision, reason = "drop", "not 2 to 20 small letters (capitals, numbers, signs)"
        elif word in offensive:
            decision, reason = "drop", "on the offensive-word list"
        elif any(term in word for term in banned):
            decision, reason = "drop", "an extra word to drop"
        elif ordinary(word):
            decision = "say"
        elif row_of.get(word.capitalize(), row) < row:
            decision, reason = "drop", "a name: more common with a capital, and not in WordNet"
        else:
            decision = "hear"

        if decision == "drop":
            dropped[reason] += 1
            continue
        if decision == "hear":
            unsaid.add(word)
        rows.append(row)
        if len(rows) == WORDS and row >= READ:
            sys.exit(f"Row {row:,} is needed, but only {READ:,} were read by hand.")

    for reason, count in dropped.most_common():
        print(f"{count:7,} dropped: {reason}")
    kept = {words[row] for row in rows}
    print(f"{len(kept):7,} kept, of which {len(unsaid):,} are never said by a bot")
    print(f"{rows[WORDS - 1] + 1:7,} rows were needed for the first {WORDS:,}")
    print(f"{len(names):7,} names are understood too, and never said")
    if lost := [card for card in cards if card not in kept or card in unsaid]:
        sys.exit(f"A bot must know these cards and be able to say them: {lost}")
    return rows, names, unsaid | named


def unit(x: np.ndarray) -> np.ndarray:
    """The same directions, each with length 1."""
    return x / np.linalg.norm(x, axis=1, keepdims=True)


def shrink(vectors: np.ndarray) -> np.ndarray:
    """128 whole numbers for each word: the main directions, then length 127."""
    x = vectors.astype(np.float64)
    x -= x.mean(axis=0)
    axes = np.linalg.eigh(x.T @ x)[1][:, : -DIMENSION - 1 : -1]  # the largest come last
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


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    lang = sys.argv[1]
    words, vectors = fetch(lang)
    cards = card_words(lang)
    rows, names, unsaid = choose(lang, words, cards)
    vocab = [words[row].lower() for row in rows + names]
    small = shrink(vectors[rows])
    id_of = {word: i for i, word in enumerate(vocab)}
    card_ids = np.array(sorted(id_of[card] for card in cards))
    said = np.array([i for i, word in enumerate(vocab) if word not in unsaid])
    ids, sims = closest(small, card_ids, said)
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
        "sources": {
            "fastText": f"cc.{lang}.300.vec.gz (2019-01-18), the first {len(words):,} rows",
            "LDNOOBW": f"file {lang}, commit 4638b97 (2020-07-13)",
            "WordNet": f"3.0, through NLTK {nltk.__version__}",
        },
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
