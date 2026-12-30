// For programs. The command line does the same with these functions.
//
//   const before = snapshot(folder);
//   … the agent works …
//   const after = snapshot(folder, { known: before.files });
//   const result = judge({ before, after, report });
//   const proof = toRecord({ before, after, report, client: 'mine' }, result, ownKey());
//   verify(JSON.stringify(proof), publicKey).ok

export { compare, filesMentioned, RULES } from './compare.mjs';
export { ownKey, passingKey } from './keys.mjs';
export { askPerson } from './ask.mjs';
export { inWords, whoSaid } from './person.mjs';
export { judge, partsOf, toRecord, treeHash, verify } from './session.mjs';
export { difference, snapshot, unreadDifference } from './snapshot.mjs';
