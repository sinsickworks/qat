# The ten seconds, recorded

| | |
|---|---|
| `ten-seconds.cast` | one real run, as the terminal gave it (asciinema v2). Play it with `asciinema play ten-seconds.cast` |
| `ten-seconds.svg` | the same words as one moving picture |
| `ten-seconds-phone.svg` | the same again for narrow screens, without the last three lines |

Make them again:

```
python3 record.py --shown "npx qat-proof" ten-seconds.cast node ../js/bin/qat-proof.mjs
python3 draw.py ten-seconds.cast ten-seconds.svg
python3 draw.py ten-seconds.cast ten-seconds-phone.svg --columns 42 --without look once always
```

The words, their order and their colors come from the run. The run takes about a third of a second, so the pauses in the picture are ours: [`draw.py`](draw.py) lists every one of them.
