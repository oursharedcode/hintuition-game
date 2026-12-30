# SPDX-License-Identifier: AGPL-3.0-only
"""The raw word vectors of one language (BOTS §2.1, T-6.1), kept in the cache folder.

fastText's file is over 1 GB, and its rows are sorted by how common the word is, so this reads the
first 200,000 rows from the net and hangs up. The folder is named by BOT_DATA_CACHE.

A card can be a rarer word than that: Russian keeps a row for every case of a noun, so the plain
form of "jellyfish" comes much later. For such words alone the file is read on, only as far as the
last of them (T-7.3).
"""

import gzip
import os
import sys
from collections.abc import Iterable
from itertools import islice
from pathlib import Path
from urllib.request import urlopen

import numpy as np

URL = "https://dl.fbaipublicfiles.com/fasttext/vectors-crawl/cc.{lang}.300.vec.gz"
ROWS, WIDTH = 200_000, 300


def cache() -> Path:
    if "BOT_DATA_CACHE" not in os.environ:
        sys.exit("Set BOT_DATA_CACHE to a folder outside the repo (BOTS §2).")
    return Path(os.environ["BOT_DATA_CACHE"])


def later(lang: str, wanted: set[str]) -> dict[str, tuple[int, np.ndarray]]:
    """The wanted words that come after the first rows: each one's row and its 300 numbers.

    What was found is kept in a file, and so is what the whole file lacks, so the net is asked
    once for each word.
    """
    found_file = cache() / "fasttext" / f"cc.{lang}.{WIDTH}.later.vec"
    absent_file = cache() / "fasttext" / f"cc.{lang}.{WIDTH}.absent.txt"
    lines = found_file.read_bytes().split(b"\n")[:-1] if found_file.exists() else []
    absent = set(absent_file.read_text("utf-8").split("\n")) if absent_file.exists() else set()
    known = {line.split(b" ", 2)[1].decode("utf-8") for line in lines}

    need = {word.encode("utf-8") for word in wanted - known - absent}
    if need:
        with urlopen(URL.format(lang=lang)) as raw, gzip.open(raw) as rows:
            for row, line in enumerate(islice(rows, ROWS + 1, None), ROWS):
                word = line.split(b" ", 1)[0]
                if word in need:
                    lines.append(b"%d %s" % (row, line.rstrip(b"\n")))
                    need.remove(word)
                    if not need:
                        break
        absent |= {word.decode("utf-8") for word in need}
        found_file.write_bytes(b"".join(line + b"\n" for line in lines))
        absent_file.write_text("\n".join(sorted(absent)), encoding="utf-8", newline="\n")

    found = {}
    for line in lines:
        row, word, numbers = line.split(b" ", 2)
        if word.decode("utf-8") in wanted:
            found[word.decode("utf-8")] = (int(row), np.fromstring(numbers, np.float32, sep=" "))
    return found


def fetch(lang: str, wanted: Iterable[str] = ()) -> tuple[list[str], np.ndarray]:
    """The words, most common first, and a row of 300 numbers for each. A wanted word that the
    first 200,000 rows lack comes after them, when the file has it at all."""
    folder = cache() / "fasttext"
    words_file = folder / f"cc.{lang}.{WIDTH}.words.txt"
    vectors_file = folder / f"cc.{lang}.{WIDTH}.npy"
    if not vectors_file.exists():
        folder.mkdir(parents=True, exist_ok=True)
        words = []
        vectors = np.empty((ROWS, WIDTH), np.float32)
        with urlopen(URL.format(lang=lang)) as raw, gzip.open(raw) as rows:
            next(rows)  # the counts of the whole file
            for i, row in enumerate(islice(rows, ROWS)):
                word, numbers = row.split(b" ", 1)
                words.append(word.decode("utf-8", "replace"))
                vectors[i] = np.fromstring(numbers, np.float32, sep=" ")
        words_file.write_text("\n".join(words), encoding="utf-8", newline="\n")
        np.save(vectors_file, vectors)  # last, since it marks the download as complete
    # Not splitlines(): some words hold a character that Python also takes for a line end.
    words, vectors = words_file.read_text(encoding="utf-8").split("\n"), np.load(vectors_file)

    if late := {*wanted} - {*words}:
        found = sorted(later(lang, late).items(), key=lambda item: item[1][0])
        words += [word for word, _ in found]
        vectors = np.vstack([vectors, *(numbers for _, (_, numbers) in found)])
    return words, vectors


if __name__ == "__main__":
    words, vectors = fetch(sys.argv[1], sys.argv[2:])
    print(f"{len(words):,} words, {vectors.shape}; the first: {' '.join(words[:12])}")
    for word in sys.argv[2:]:
        print(f"  {word}: {'row ' + format(words.index(word), ',') if word in words else 'not there'}")
