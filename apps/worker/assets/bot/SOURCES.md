# Sources of the bots' word data

Each folder here is one language, made by `tools/bot-data/build.py`. What is in the files:
`docs/BOTS.md` §2.4.

**Licence.** The data is made from the fastText word vectors, so the files in the language folders
are under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), not under the AGPL like
the code. What was changed: about 21,000 English and 44,500 Russian words were kept, their vectors
went from 300 numbers to 128 small whole ones, and the words closest to each card were listed. In
Russian, what the grammar of a word explains was taken out of its vector first, and a word and its
forms were given the mean of their vectors.

| Source | Version | Used for | Licence |
| ------ | ------- | -------- | ------- |
| [fastText word vectors for 157 languages](https://fasttext.cc/docs/en/crawl-vectors.html), E. Grave, P. Bojanowski, P. Gupta, A. Joulin and T. Mikolov, 2018 | `cc.en.300.vec.gz` of 2019-01-18, the first 200,000 rows | the words, how common they are, and how close they are to each other | CC BY-SA 3.0 |
| [LDNOOBW](https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words), Shutterstock | file `en`, commit 4638b97 (2020-07-13) | dropping offensive words | CC BY 4.0 |
| [WordNet](https://wordnet.princeton.edu/), Princeton University | 3.0, through NLTK 3.9.1 | English: telling ordinary words from names and web words | WordNet licence |
| The same fastText word vectors | `cc.ru.300.vec.gz` of 2019-01-18, the first 200,000 rows and 14 later words | Russian: the same | CC BY-SA 3.0 |
| The same LDNOOBW list | file `ru`, commit 4638b97 (2020-07-13) | Russian: dropping offensive words | CC BY 4.0 |
| [OpenCorpora](https://opencorpora.org/) dictionary | 0.92, revision 417150, through [pymorphy3](https://github.com/no-plagiarism/pymorphy3) 2.0.6 (MIT) | Russian: telling the plain form of a word from its other forms, and the grammar of each form | CC BY-SA 3.0 |

What the agent took out or let in by hand is in `tools/bot-data/<lang>.words.txt`.
