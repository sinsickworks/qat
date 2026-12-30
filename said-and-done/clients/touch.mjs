#!/usr/bin/env node
// Stands in for a person at the page: a real Chrome with a virtual passkey device.
//
//   QAT_BROWSER=clients/touch.mjs   the program calls it with the address
//   TOUCH=no | yes | no-finger      what this person does
//
// Chrome makes and checks everything as with a real device (WebAuthn over the
// DevTools protocol). Only the finger is missing, so it is set by hand here.

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

export const CHROME = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((file) => file && fs.existsSync(file));

export async function touch(address, does = 'no') {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qat-chrome-'));
  const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  try {
    const debug = await new Promise((resolve, reject) => {
      let text = '';
      chrome.stderr.on('data', (chunk) => {
        text += chunk;
        const found = /DevTools listening on (ws:\S+)/.exec(text);
        if (found) resolve(found[1]);
      });
      chrome.on('exit', () => reject(new Error(`Chrome stopped: ${text.slice(-400)}`)));
    });
    const socket = new WebSocket(debug);
    await new Promise((resolve, reject) => Object.assign(socket, { onopen: resolve, onerror: reject }));
    let last = 0;
    const open = new Map();
    socket.onmessage = ({ data }) => {
      const { id, result, error } = JSON.parse(data);
      if (open.has(id)) open.get(id)[error ? 1 : 0](error ? new Error(error.message) : result);
    };
    const call = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
      open.set(++last, [resolve, reject]);
      socket.send(JSON.stringify({ id: last, method, params, sessionId }));
    });
    const { targetInfos } = await call('Target.getTargets');
    const { sessionId } = await call('Target.attachToTarget', { targetId: targetInfos.find((one) => one.type === 'page').targetId, flatten: true });
    const page = (method, params) => call(method, params, sessionId);
    const run = async (expression) => {
      const { result, exceptionDetails } = await page('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
      return result.value;
    };
    const until = async (expression) => {
      for (let i = 0; i < 200; i++) {
        if (await run(expression).catch(() => false)) return;
        await wait(50);
      }
      throw new Error(`waited ten seconds for ${expression}. The page says: ${await run('document.body.innerText')}`);
    };

    await page('WebAuthn.enable');
    await page('WebAuthn.addVirtualAuthenticator', { options: {
      protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true,
      isUserVerified: does !== 'no-finger', automaticPresenceSimulation: true,
    } });
    await page('Page.navigate', { url: address });
    await until('document.getElementById("first") !== null');
    const seen = [];
    if (await run('!document.getElementById("first").hidden')) {
      await run('document.getElementById("me").click()');
      await until('!document.getElementById("second").hidden || document.getElementById("note").textContent');
    }
    seen.push(await run('document.getElementById("what").textContent'));
    await run(`document.getElementById("${does === 'yes' ? 'yes' : 'no'}").click()`);
    await until('!document.getElementById("third").hidden || document.getElementById("note").textContent');
    seen.push(await run('document.getElementById("end").textContent || document.getElementById("note").textContent'));
    socket.close();
    return seen;
  } finally {
    const gone = new Promise((resolve) => chrome.once('exit', resolve));
    chrome.kill();
    await gone;
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(new URL(import.meta.url).pathname)) {
  const seen = await touch(process.argv[2], process.env.TOUCH);
  if (process.env.TOUCH_LOG) fs.appendFileSync(process.env.TOUCH_LOG, `${JSON.stringify(seen)}\n`);
}
