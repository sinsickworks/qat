// The page on which a person answers. One question, two buttons, and the
// device asks for a finger, a face or a PIN. No library, no network but the
// one address it sends the answer to.

const WORDS = {
  en: {
    dir: 'ltr',
    me: 'This is me',
    meWhy: 'Your device makes a key for you. It uses it only after your finger, your face or your PIN.',
    asks: (who) => `${who} asks`,
    no: 'No',
    yes: 'Yes',
    rule: 'A no stops at once, signed or not. A yes counts only signed.',
    said: { no: 'No. Signed.', yes: 'Yes. Signed.' },
    stopped: 'No. It is stopped. There is no signature on it.',
    close: 'You can close this page.',
    again: 'The device did not sign. Please try once more.',
    cannot: 'This phone cannot sign here. Open the same address in another browser.',
    cannotHere: 'This computer did not sign. In the window that opens, choose your phone and scan the code with it.',
  },
  ar: {
    dir: 'rtl',
    me: 'هاد أنا',
    meWhy: 'جهازك بيعمل مفتاح باسمك، وما بيستعمله إلا بعد ما يتأكد إنه إنت.',
    asks: (who) => `${who} بيسأل`,
    no: 'لا',
    yes: 'نعم',
    rule: 'كلمة «لا» بتوقّف الشغل فورًا. وكلمة «نعم» ما بتنحسب إلا بتوقيعك.',
    said: { no: 'لا. وموقّعة.', yes: 'نعم. وموقّعة.' },
    stopped: 'لا. وقف الشغل. بس بدون توقيع.',
    close: 'خلص، سكّر الصفحة.',
    again: 'ما زبط التوقيع. جرّب كمان مرة.',
    cannot: 'التلفون مش قادر يوقّع هون. مش مشكلة: افتح نفس الرابط عالكمبيوتر، وبتزبط بلمسة وحدة.',
    cannotHere: 'الكمبيوتر ما وقّع. بالشباك اللي بيفتح اختار تلفونك، وصوّر الرمز فيه.',
  },
};

/**
 * @param {object} ask
 *   question   the object that is signed; `question.command` is shown, or `question.shown`
 *   who        who asks, in words
 *   person     {name, id?, rp_id?}: with an id the device has the key already
 *   challenges {no, yes}: what the device signs for each answer, base64url
 *   to         where the answer goes
 *   lang       en or ar
 *   exactly    show the command as code
 *
 * The two buttons look the same: the page must not say which answer is hoped for.
 */
export function askPage({ question, who, person, challenges, to, lang = 'en', exactly = true }) {
  const words = WORDS[lang];
  const data = JSON.stringify({ person, challenges, to, words: { ...words, asks: undefined } }).replaceAll('<', '\\u003c');
  const text = escape(question.shown ?? question.command);
  return `<!doctype html>
<html lang="${lang}" dir="${words.dir}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta name="color-scheme" content="dark">
<title>QAT</title>
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100svh;display:grid;align-content:center;gap:1.75rem;padding:2rem max(1.5rem,calc(50vw - 21rem));background:#0b0906;color:#eae4d6;font:1.125rem/1.6 system-ui,sans-serif}
p{margin:0}
small,#who{color:#a39a8a;font-size:1rem}
#what{font-size:clamp(1.5rem,6.5vw,2.25rem);line-height:1.45;font-weight:600;overflow-wrap:anywhere;white-space:pre-wrap}
#what.code{font:500 clamp(1.125rem,4.5vw,1.5rem)/1.6 ui-monospace,Menlo,Consolas,monospace;direction:ltr;text-align:start}
button{font:inherit;font-weight:700;font-size:clamp(1.5rem,7vw,2rem);min-height:5.5rem;width:100%;border-radius:1rem;border:2px solid #eae4d6;background:none;color:inherit;cursor:pointer;touch-action:manipulation}
button:focus-visible{outline:3px solid #ff9e3d;outline-offset:4px}
button:disabled{opacity:.4;cursor:default}
#me{background:#ff9e3d;border-color:#ff9e3d;color:#0b0906}
.two{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
[hidden]{display:none!important}
#end{font-size:clamp(1.75rem,8vw,2.5rem);font-weight:700}
</style>
<main id="first"${person.id ? ' hidden' : ''}>
  <button id="me" autofocus>${words.me}</button>
  <p style="margin-top:1.25rem"><small>${words.meWhy}</small></p>
</main>
<main id="second"${person.id ? '' : ' hidden'}>
  ${question.use ? `<p style="margin-bottom:1.25rem"><small>${escape(question.use_shown ?? question.use)}</small></p>` : ''}
  <p id="who">${escape(words.asks(who))}</p>
  <p id="what"${exactly ? ' class="code"' : ''}>${text}</p>
  <div class="two" style="margin-top:1.75rem"><button id="no">${words.no}</button><button id="yes">${words.yes}</button></div>
  ${exactly ? `<p style="margin-top:1.25rem"><small>${words.rule}</small></p>` : ''}
</main>
<p id="note" role="status"></p>
<main id="third" hidden><p id="end"></p><p style="margin-top:.75rem"><small>${words.close}</small></p></main>
<script type="module">
const { person, challenges, to, words } = ${data};
const $ = (id) => document.getElementById(id);
const hex = (data) => Array.from(new Uint8Array(data), (byte) => byte.toString(16).padStart(2, '0')).join('');
const bytes = (text) => Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (letter) => letter.charCodeAt(0));
const base64url = (data) => btoa(String.fromCharCode(...new Uint8Array(data))).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
const send = (body) => fetch(to, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then((answer) => { if (!answer.ok) throw new Error(answer.status); });
const show = (id) => { for (const one of ['first', 'second', 'third']) $(one).hidden = one !== id; };
const site = person.rp_id ?? location.hostname;
const phone = navigator.userAgentData?.mobile ?? /Android|iPhone|iPad/.test(navigator.userAgent);

let failed = 0;
/** Said no to the finger, or the time ran out: once more. Anything else, or a second time: another device. */
const sorry = (error) => {
  console.error(error);
  $('note').textContent = error?.name === 'NotAllowedError' && ++failed < 2 ? words.again : phone ? words.cannot : words.cannotHere;
};
if (!window.PublicKeyCredential) sorry();

$('me').addEventListener('click', async () => {
  $('note').textContent = '';
  try {
    const made = await navigator.credentials.create({ publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      rp: { id: site, name: 'QAT' },
      user: { id: crypto.getRandomValues(new Uint8Array(16)), name: person.name, displayName: person.name },
      pubKeyCredParams: [-7, -8, -257].map((alg) => ({ type: 'public-key', alg })),
      authenticatorSelection: { userVerification: 'required', residentKey: 'preferred', ...(phone && { authenticatorAttachment: 'platform' }) },
      attestation: 'none', timeout: 180000,
    } });
    Object.assign(person, { id: base64url(made.rawId), key: hex(made.response.getPublicKey()), rp_id: site });
    await send({ person });
    show('second');
  } catch (error) {
    sorry(error);
  }
});

async function answer(said) {
  $('note').textContent = '';
  for (const id of ['no', 'yes']) $(id).disabled = true;
  // A no does not wait for the finger: it goes out first, and the signature follows.
  if (said === 'no') await send({ said, signature: null }).catch(() => {});
  try {
    const { response } = await navigator.credentials.get({ publicKey: {
      challenge: bytes(challenges[said]), rpId: site, userVerification: 'required', timeout: 180000,
      allowCredentials: [{ type: 'public-key', id: bytes(person.id) }],
    } });
    await send({ said, signature: {
      type: 'passkey', key: person.key, rp_id: site,
      authenticator_data: hex(response.authenticatorData),
      client_data: new TextDecoder().decode(response.clientDataJSON),
      value: hex(response.signature),
    } });
    $('end').textContent = words.said[said];
    show('third');
  } catch (error) {
    for (const id of ['no', 'yes']) $(id).disabled = false;
    sorry(error);
    if (said === 'no') $('note').textContent = words.stopped + ' ' + $('note').textContent;
  }
}
$('no').addEventListener('click', () => answer('no'));
$('yes').addEventListener('click', () => answer('yes'));
</script>
</html>
`;
}

const escape = (text) => String(text).replace(/[&<>"]/g, (letter) => `&#${letter.charCodeAt(0)};`);
