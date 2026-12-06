// Explicit external comparison. Supply a locally downloaded F4 Green file;
// the upstream file is read as inert data and is never evaluated or republished.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import * as api from 'tschevie';
import { canonicalPolynomial } from '../test/fixtures/canonical.ts';

const path = process.argv[2];
if (path === undefined) {
  throw new Error(
    'Usage: node scripts/check-f4-green-reference.ts path/to/GreenF4file.g [0|2|3] (after npm run build)',
  );
}
const characteristic = Number(process.argv[3] ?? 0);
assert([0, 2, 3].includes(characteristic), 'Characteristic must be 0,2 or3');
const text = await readFile(path, 'utf8');

// Parse only nested lists, quoted strings and rational literals from one record field.
// Reject every other token, so GAP statements and calls can never execute here.
function field(name: string) {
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
  const tokens: unknown[] = [];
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

const normalize = (label: string) => label.replaceAll('_', '').replaceAll(' ', '');
const polynomial = ([coefficients, valuation]) =>
  canonicalPolynomial(
    coefficients.map((coefficient, i) => [Number(valuation) + i, coefficient, '0']),
  );
const uc = api.unipotentClasses(api.rootdatum('F4'), characteristic);
let table;
if (characteristic === 0) {
  table = api.greenTable(uc);
} else {
  table = api.greenTable(uc, { exact: true });
}
// Published rational counters in the component cycle-type bases; the repeated
// S4 class size6 alone would not distinguish a transposition from a4-cycle.
// For D8, the published counters are 11.,2.,1.1,.2,.11 in signed-cycle notation.
// The q^dimBu coefficients on identity,long,short Weyl classes are respectively
// (13,5,5),(9,1,5),(9,5,1),(5,1,1),(13,5,5). The three noncentral
// columns are distinguished by top Springer characters; identity and central
// involution have equal ordinary restrictions. Generalized phases use the Julia oracle.
const cycles = new Map([
  [1, ['']],
  [2, ['11', '2']],
  [3, ['1', 'E3', 'E3^2']],
  [4, ['1', 'E4', '-1', 'E4^3']],
  [6, ['111', '21', '3']],
  [8, ['11.', '2.', '1.1', '.2', '.11']],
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
assert.equal(new Set(columns).size, table.classes.length);
let rowCount = 25;
if (characteristic === 0) {
  rowCount = 26;
}
assert.equal(new Set(rows).size, rowCount);
for (const [i, row] of field('table').entries()) {
  for (const [j, expected] of row.entries()) {
    let actual = table.scalar[rows[i]][columns[j]];
    if (characteristic !== 0) {
      actual = actual.toRationalPolynomial();
    }
    assert.deepEqual(canonicalPolynomial(actual), polynomial(expected), `Green ${i},${j}`);
  }
}
for (const [j, expected] of field('classLengths').entries()) {
  assert.deepEqual(
    canonicalPolynomial(table.cardClass[columns[j]]),
    polynomial(expected),
    `Class size ${j}`,
  );
}
let suffix = 'good';
if (characteristic !== 0) {
  suffix = 'char' + characteristic;
}
console.log(
  JSON.stringify({
    source: `https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/Green/GreenF4${suffix}.g`,
    sha256: createHash('sha256').update(text).digest('hex'),
    characteristic,
    ordinaryEntries: 25 * columns.length,
    cuspidalEntries: (rowCount - 25) * columns.length,
    classSizes: columns.length,
    rowPermutation: rows,
    columnPermutation: columns,
    status: 'exact coefficient parity',
  }),
);
