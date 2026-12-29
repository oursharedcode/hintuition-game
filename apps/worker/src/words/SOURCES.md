# Sources of the English card list

Used offline by `tools/bot-data/candidates.py` to choose words. None of these files is in the repo
or in the game. Credited on the game's Credits page (HN-IP-6).

| Source | Version | Used for | Licence |
| ------ | ------- | -------- | ------- |
| [wordfreq](https://github.com/rspeer/wordfreq), Robyn Speer | 3.1.1 (PyPI) | how common a word is | code Apache-2.0, data CC BY-SA 4.0; asks for credit to SUBTLEX, by Marc Brysbaert et al. |
| [LDNOOBW](https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words), Shutterstock | file `en`, commit 4638b97 (2020-07-13) | dropping offensive words | CC BY 4.0 |
| [WordNet](https://wordnet.princeton.edu/), Princeton University | 3.0, through NLTK 3.9.1 | telling nouns from other words, and things from ideas | WordNet licence |
