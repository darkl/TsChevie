// Explicit external comparison. Supply a locally downloaded GreenF4good.g;
// the upstream file is read as inert data and is never evaluated or republished.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import * as api from '../dist/index.js';
import { canonicalPolynomial } from '../test/fixtures/canonical.mjs';

const path = process.argv[2];
if (path === undefined) {
  throw new Error(
    'Usage: node scripts/check-f4-green-reference.mjs /path/to/GreenF4good.g (after npm run build)',
  );
}
const text = await readFile(path, 'utf8');

// Parse only nested lists, quoted strings and rational literals from one record field.
// Reject every other token, so GAP statements and calls can never execute here.
function field(name) {
  const match = new RegExp(String.raw`\b${name}\s*:=\s*\[`).exec(text);
  assert(match, `Missing ${name}`);
  const start = match.index + match[0].length - 1;
  let depth = 0;
  let quoted = false;
  let escaped = false;
  let end;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (escaped) {
        escaped = false;
      } else if (c === '\\') {
        escaped = true;
      } else if (c === '"') {
        quoted = false;
      }
    } else if (c === '"') {
      quoted = true;
    } else if (c === '[') {
      depth++;
    } else if (c === ']') {
      depth--;
      if (depth === 0) {
        end = i + 1;
        break;
      }
    }
  }
  assert(end !== undefined, `Unterminated ${name}`);
  const input = text.slice(start, end);
  const tokens = [];
  const token = /\s*("(?:[^"\\]|\\.)*"|-?\d+(?:\/\d+)?|[\[\],])/y;
  let position = 0;
  while (position < input.length) {
    token.lastIndex = position;
    const next = token.exec(input);
    assert(next, `Invalid data token at ${position}`);
    tokens.push(next[1]);
    position = token.lastIndex;
  }
  let index = 0;
  function value() {
    const next = tokens[index++];
    if (next === '[') {
      const values = [];
      while (tokens[index] !== ']') {
        values.push(value());
        if (tokens[index] !== ']') {
          assert.equal(tokens[index++], ',');
        }
      }
      index++;
      return values;
    }
    assert(next !== undefined);
    if (next.startsWith('"')) {
      return JSON.parse(next);
    }
    assert(/^-?\d+(?:\/\d+)?$/.test(next));
    return next;
  }
  const result = value();
  assert.equal(index, tokens.length);
  return result;
}

const normalize = (label) => label.replaceAll('_', '').replaceAll(' ', '');
const polynomial = ([coefficients, valuation]) =>
  canonicalPolynomial(
    coefficients.map((coefficient, i) => [Number(valuation) + i, coefficient, '0']),
  );
const uc = api.unipotentClasses(api.rootdatum('F4'));
const table = api.greenTable(uc);
// Published rational counters in the component cycle-type bases; the repeated
// S4 class size6 alone would not distinguish a transposition from a4-cycle.
const cycles = new Map([
  [1, ['']],
  [2, ['11', '2']],
  [24, ['1111', '211', '22', '31', '4']],
]);
const columns = field('classInfo').map(([label, counter]) => {
  let name = normalize(label);
  if (name === 'A0') {
    name = '1';
  }
  const c = uc.classes.findIndex((support) => support.name === name);
  assert(c >= 0, name);
  const support = uc.classes[c];
  const cycle = cycles.get(support.componentGroupOrder)?.[Number(counter) - 1];
  assert(cycle !== undefined, `${name} component counter ${counter}`);
  const a = support.componentClassNames.indexOf(cycle);
  const column = table.classes.findIndex(([s, representative]) => s === c && representative === a);
  assert(column >= 0, `${name} cycle ${cycle}`);
  return column;
});
const rows = field('charInfo').map(([levi, name]) => {
  if (normalize(levi) === 'L=F4') {
    return 25;
  }
  const row = table.rowNames.indexOf(normalize(name));
  assert(row >= 0, name);
  return row;
});
assert.equal(new Set(columns).size, 26);
assert.equal(new Set(rows).size, 26);
for (const [i, row] of field('table').entries()) {
  for (const [j, expected] of row.entries()) {
    assert.deepEqual(
      canonicalPolynomial(table.scalar[rows[i]][columns[j]]),
      polynomial(expected),
      `Green ${i},${j}`,
    );
  }
}
for (const [j, expected] of field('classLengths').entries()) {
  assert.deepEqual(
    canonicalPolynomial(table.cardClass[columns[j]]),
    polynomial(expected),
    `Class size ${j}`,
  );
}
console.log(
  JSON.stringify({
    source: 'https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/Green/GreenF4good.g',
    sha256: createHash('sha256').update(text).digest('hex'),
    ordinaryEntries: 650,
    cuspidalEntries: 26,
    classSizes: 26,
    rowPermutation: rows,
    columnPermutation: columns,
    status: 'exact coefficient parity',
  }),
);
