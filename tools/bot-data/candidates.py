# SPDX-License-Identifier: AGPL-3.0-only
"""Card word candidates for English (BOTS §2.2 steps 1 and 2, T-6.2).

Takes wordfreq's English ranks 1,500 to 25,000 and drops, with a count for each reason, what can
never be a card. What is left goes to the curation pass, which is done by hand and logged in
apps/worker/src/words/cards.log.md.

    pip install wordfreq==3.1.1 nltk==3.9.1      (in a venv outside the repo)
    python candidates.py <offensive-words.txt> <folder for nltk data> > candidates.tsv
"""

import re
import sys
from collections import Counter

import nltk
from wordfreq import top_n_list

FIRST, LAST = 1_500, 25_000
SHORTEST, LONGEST = 3, 10  # BOTS allows 12 letters; words.test.ts allows 10, to fit a phone's card
# WordNet's own topic of a noun: only things that can be seen, drawn or acted out.
PICTURABLE = {
    "animal", "artifact", "body", "food", "object", "person", "phenomenon", "plant", "shape",
    "substance",
}


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8", newline="\n")
    offensive_file, data = sys.argv[1:3]
    nltk.data.path.insert(0, data)
    nltk.download("wordnet", download_dir=data, quiet=True)
    from nltk.corpus import wordnet as wn

    with open(offensive_file, encoding="utf-8") as f:
        offensive = {line.strip().lower() for line in f if line.strip()}

    ranked = top_n_list("en", LAST)
    common = set(ranked)
    dropped: Counter[str] = Counter()
    kept = []

    for rank, word in enumerate(ranked[FIRST - 1 :], FIRST):
        if not re.fullmatch(r"[a-z]+", word):
            dropped["not letters only (numbers, apostrophes, accents)"] += 1
            continue
        if not SHORTEST <= len(word) <= LONGEST:
            dropped[f"shorter than {SHORTEST} or longer than {LONGEST} letters"] += 1
            continue
        if word in offensive:
            dropped["offensive"] += 1
            continue
        base = wn.morphy(word, wn.NOUN)
        if base != word and base in common:
            dropped["another form of a word in the list"] += 1
            continue
        nouns = [
            (sum(lemma.count() for lemma in s.lemmas() if lemma.name() == word), s)
            for s in wn.synsets(word, wn.NOUN)
            if any(lemma.name() == word for lemma in s.lemmas())  # a name has a capital
        ]
        if not nouns:
            dropped["not a noun (function words, names, verbs, adjectives)"] += 1
            continue
        topics = [s.lexname().split(".")[1] for _, s in nouns]
        if not PICTURABLE & set(topics[:3]):
            dropped["no picturable meaning among the first three"] += 1
            continue
        noun_uses = sum(n for n, _ in nouns)
        other_uses = sum(
            lemma.count()
            for s in wn.synsets(word)
            if s.pos() != "n"
            for lemma in s.lemmas()
            if lemma.name() == word
        )
        if other_uses > 2 * noun_uses + 2:
            dropped["mostly used as a verb or an adjective"] += 1
            continue
        kept.append((rank, word, topics[0], len(nouns)))

    print("rank\tword\ttopic\tmeanings")
    for row in kept:
        print(*row, sep="\t")
    total = LAST - FIRST + 1
    print(f"{total} ranks, {len(kept)} candidates; dropped:", file=sys.stderr)
    for reason, n in dropped.most_common():
        print(f"  {n:>6}  {reason}", file=sys.stderr)


if __name__ == "__main__":
    main()
