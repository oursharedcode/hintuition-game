# SPDX-License-Identifier: AGPL-3.0-only
"""The raw word vectors of one language (BOTS §2.1, T-6.1), kept in the cache folder.

fastText's file is over 1 GB, and its rows are sorted by how common the word is, so this reads the
first 200,000 rows from the net and hangs up. The folder is named by BOT_DATA_CACHE.
"""

import gzip
import os
import sys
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


def fetch(lang: str) -> tuple[list[str], np.ndarray]:
    """The words, most common first, and a row of 300 numbers for each."""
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
    return words_file.read_text(encoding="utf-8").split("\n"), np.load(vectors_file)


if __name__ == "__main__":
    words, vectors = fetch(sys.argv[1])
    print(f"{len(words):,} words, {vectors.shape}; the first: {' '.join(words[:12])}")
