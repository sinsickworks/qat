# What it costs

Milliseconds for one call of the hook, from start to end. Measured on 30 December 2026 on GitHub's own machines, all three in [one run](https://github.com/Yousofalali/qat/actions/runs/52680521043), Node 22.24. Files of 4 kB, 100 to a folder. Middle of 7 turns.

| Files | System | First look | When you ask | When the agent answers |
|---|---|---|---|---|
| 1,000 | Linux | 56 | 49 | 70 |
| | macOS | 82 | 68 | 100 |
| | Windows | 233 | 126 | 166 |
| 10,000 | Linux | 196 | 137 | 195 |
| | macOS | 597 | 196 | 268 |
| | Windows | 1,409 | 410 | 529 |
| 50,000 | Linux | 843 | 501 | 716 |
| | macOS | 8,554 | 967 | 1,106 |
| | Windows | 5,913 | 1,605 | 1,904 |

The machines: Linux, 4 cores Intel Xeon 6973P-C. macOS, 3 cores Apple M1 (virtual). Windows, 4 cores AMD EPYC 7763. Starting Node alone takes 18, 52 and 47 ms of each number.

It varies with the machine. In [the run before](https://github.com/Yousofalali/qat/actions/runs/52679702809) Linux had an older processor and took 67 and 96 ms for 1,000 files.

The first look reads every file. After that only files that changed are read again. Above 60,000 files the hook does nothing and says so.

Measure it on your own computer: `node js/scripts/cost.mjs`.
