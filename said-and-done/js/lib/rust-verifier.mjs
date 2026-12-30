// Runs the Rust verifier (crates/qat-verify-wasm), compiled to WebAssembly.
// It is the same file the browser page uses: docs/wasm/qat_verify.wasm.
//
// The module may read standard input, write standard output, look at the clock
// and stop. Nothing else is given to it: no files, no network, no environment.

import fs from 'node:fs';

let compiled;

/** @param {string} text the content of a .qat-proof @returns {{ok: boolean, verdict: string, issues: string[], records: object[]}} */
export function rustVerify(text) {
  compiled ??= new WebAssembly.Module(fs.readFileSync(new URL('../wasm/qat_verify.wasm', import.meta.url)));
  const input = Buffer.from(text);
  const out = [];
  const stopped = Symbol('stopped');
  let read = 0;
  let memory;

  const view = () => new DataView(memory.buffer);
  const slices = (list, count) =>
    Array.from({ length: count }, (_, i) => {
      const at = view().getUint32(list + i * 8, true);
      return new Uint8Array(memory.buffer, at, view().getUint32(list + i * 8 + 4, true));
    });

  const instance = new WebAssembly.Instance(compiled, {
    wasi_snapshot_preview1: {
      fd_read(fd, list, count, result) {
        let total = 0;
        if (fd === 0) {
          for (const slice of slices(list, count)) {
            const size = Math.min(slice.length, input.length - read);
            slice.set(input.subarray(read, read + size));
            read += size;
            total += size;
          }
        }
        view().setUint32(result, total, true);
        return 0;
      },
      fd_write(fd, list, count, result) {
        let total = 0;
        for (const slice of slices(list, count)) {
          if (fd === 1) out.push(Buffer.from(slice));
          total += slice.length;
        }
        view().setUint32(result, total, true);
        return 0;
      },
      environ_sizes_get(count, size) {
        view().setUint32(count, 0, true);
        view().setUint32(size, 0, true);
        return 0;
      },
      environ_get: () => 0,
      clock_time_get(_id, _precision, at) {
        view().setBigUint64(at, BigInt(Math.floor(performance.now() * 1e6)), true);
        return 0;
      },
      proc_exit() {
        throw stopped;
      },
    },
  });
  memory = instance.exports.memory;
  try {
    instance.exports._start();
  } catch (error) {
    if (error !== stopped) throw error;
  }
  return JSON.parse(Buffer.concat(out).toString('utf8'));
}
