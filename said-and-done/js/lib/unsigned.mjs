// What nobody signed may not stand in a record.
//
// The Rust verifier passes over a field it does not know, and a JSON reader
// keeps the last of two fields with one name. Either way somebody could write
// "approved by the user" into a file, and the signatures would still be right.

const FIELDS = {
  whole: ['format', 'issued_at_us', 'ledger_public_key', 'snapshot', 'bundle_hash', 'signature'],
  snapshot: ['as_of_us', 'head', 'records', 'nodes', 'edges'],
  node: ['id', 'kind', 'label', 'attributes', 'evidence', 'parents', 'sequence', 'created_at_us', 'blake3', 'sha256', 'signature', 'public_key'],
  edge: ['id', 'from', 'to', 'relation', 'evidence', 'sequence', 'created_at_us', 'blake3', 'sha256', 'signature', 'public_key'],
};

/**
 * @param {string} text a record that the Rust verifier has accepted
 * @returns {Array<{entry: number | null, what: string}>} empty when every field is signed
 */
export function unsigned(text) {
  const found = [];
  const proof = JSON.parse(text);
  const only = (value, names, entry) => {
    for (const name of Object.keys(value)) if (!names.includes(name)) found.push({ entry, what: `the field “${name}” is not signed` });
  };
  only(proof, FIELDS.whole, null);
  only(proof.snapshot, FIELDS.snapshot, null);
  proof.snapshot.records.forEach((record, index) => {
    only(record, ['record_type', 'prev_hash', record.record_type], index + 1);
    only(record[record.record_type], FIELDS[record.record_type], index + 1);
  });
  for (const node of Object.values(proof.snapshot.nodes)) only(node, FIELDS.node, node.sequence);
  for (const edge of Object.values(proof.snapshot.edges)) only(edge, FIELDS.edge, edge.sequence);
  for (const name of doubled(text)) found.push({ entry: null, what: `the field “${name}” is there twice` });
  return found;
}

/** Names that stand twice in one object. */
function doubled(text) {
  const found = [];
  const open = [];
  for (const [token] of text.matchAll(/"(?:[^"\\]|\\.)*"(?:\s*:)?|[{}[\]]/g)) {
    if (token === '{' || token === '[') open.push(new Set());
    else if (token === '}' || token === ']') open.pop();
    else if (token.endsWith(':')) {
      const name = JSON.parse(token.slice(0, -1));
      if (open.at(-1).has(name)) found.push(name);
      open.at(-1).add(name);
    }
  }
  return found;
}
