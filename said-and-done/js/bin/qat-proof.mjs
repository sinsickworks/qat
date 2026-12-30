#!/usr/bin/env node
import { main } from '../lib/cli.mjs';

main(process.argv.slice(2)).then(
  (code) => {
    process.exitCode = code ?? 0;
  },
  (error) => {
    process.stderr.write(`qat-proof: ${error.message}\n`);
    if (process.env.QAT_DEBUG) process.stderr.write(`${error.stack}\n`);
    process.exitCode = 1;
  },
);
