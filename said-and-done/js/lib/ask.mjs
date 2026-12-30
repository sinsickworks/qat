// Asks a person on this computer and waits for the signed answer.
//
// A small server on localhost shows one page and closes. The page is opened in
// the person's own browser. Only a signature that fits the question lets a yes
// through; a no goes through at once.

import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { askPage } from './ask-page.mjs';
import { qatHome } from './keys.mjs';
import { challengeOf, whoSaid } from './person.mjs';

const personFile = () => path.join(qatHome(), 'person.json');

/** The person of this computer: name, public key and the site it is for. Nothing secret, the key itself stays in the device. */
export function me() {
  try {
    return JSON.parse(fs.readFileSync(personFile(), 'utf8'));
  } catch {
    return null;
  }
}

function remember(person) {
  fs.mkdirSync(path.dirname(personFile()), { recursive: true, mode: 0o700 });
  fs.writeFileSync(personFile(), `${JSON.stringify(person, null, 2)}\n`, { mode: 0o600 });
}

/** Opens an address in the browser of this person. QAT_BROWSER is a program that gets the address instead. */
function open(address) {
  const [program, ...args] = process.env.QAT_BROWSER
    ? [process.env.QAT_BROWSER, address]
    : process.platform === 'win32' ? ['rundll32', 'url.dll,FileProtocolHandler', address]
    : process.platform === 'darwin' ? ['open', address]
    : ['xdg-open', address];
  const child = spawn(program, args, { stdio: 'ignore', detached: true, windowsHide: true });
  child.on('error', () => {});
  child.unref();
}

/**
 * @param {object} question what is asked. It is signed together with the answer.
 * @param {{who: string, name?: string, seconds?: number, lang?: 'en' | 'ar', exactly?: boolean}} options
 * @returns {Promise<{question: object, said: 'yes' | 'no', signature: object | null} | null>} null when nobody answered
 */
export function askPerson(question, { who, name, seconds = 300, lang, exactly }) {
  const person = me() ?? { name: name || process.env.USER || process.env.USERNAME || 'me' };
  const secret = crypto.randomBytes(16).toString('hex');
  const challenges = Object.fromEntries(['no', 'yes'].map((said) => [said, challengeOf(question, said).toString('base64url')]));
  let stopped = null;

  return new Promise((resolve, reject) => {
    const server = http.createServer(async (request, response) => {
      const reply = (status, body = '', type = 'text/plain') => response.writeHead(status, {
        'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store', 'x-frame-options': 'DENY',
        'content-security-policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
      }).end(body);
      if (request.url !== `/${secret}`) return reply(404);
      if (request.method === 'GET') return reply(200, askPage({ question, who, person, challenges, to: `/${secret}`, lang, exactly }), 'text/html');
      if (request.method !== 'POST') return reply(405);
      try {
        const chunks = [];
        for await (const chunk of request) chunks.push(chunk);
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        if (body.person) {
          Object.assign(person, { id: body.person.id, key: body.person.key, rp_id: 'localhost' });
          remember(person);
          return reply(204);
        }
        const answer = { question, said: body.said === 'yes' ? 'yes' : 'no', signature: body.signature };
        if (!answer.signature) {
          if (answer.said === 'yes') return reply(400);
          stopped = answer; // A no without a signature stops. The signature has half a minute to follow.
          reply(204);
          setTimeout(() => finish(stopped), 30000).unref();
          return;
        }
        if (!whoSaid(answer, [person]).by) return reply(400);
        reply(204);
        finish(answer);
      } catch (error) {
        reply(400);
        if (!(error instanceof SyntaxError)) reject(error);
      }
    });
    const finish = (answer) => {
      clearTimeout(limit);
      server.close(() => resolve(answer));
      server.closeAllConnections();
    };
    const limit = setTimeout(() => finish(stopped), seconds * 1000);
    server.on('error', reject);
    server.listen(0, 'localhost', () => open(`http://localhost:${server.address().port}/${secret}`));
  });
}
