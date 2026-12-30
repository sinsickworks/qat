# The ten seconds, recorded

| | |
|---|---|
| `ten-seconds.cast` | one real run, as the terminal gave it (asciinema v2). Play it with `asciinema play ten-seconds.cast` |
| `ten-seconds.svg` | the same words as one moving picture |

Make them again:

```
python3 record.py --shown "npx qat-proof" ten-seconds.cast node ../js/bin/qat-proof.mjs
python3 draw.py ten-seconds.cast ten-seconds.svg
```

The words, their order and their colors come from the run. The run takes about a third of a second, so the pauses in the picture are ours: [`draw.py`](draw.py) lists every one of them.
