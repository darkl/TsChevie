import type { CyclotomicNumber } from 'tschevie';
import type { FixtureAPI } from '../test/fixtures/FixtureAPI.ts';
import { requiredFixture } from '../test/fixtures/FixtureIO.ts';
interface GAPTable {
  readonly centralizers: number[];
  readonly square: number[];
  readonly rows: CyclotomicNumber[][];
  readonly powers: Map<number, number>;
}
function parseIntegerArray(text: string): number[] {
  const input: unknown = JSON.parse(text);
  assert(Array.isArray(input));
  return input.map((value: unknown) => {
    assert(typeof value === 'number' && Number.isSafeInteger(value));
    return value;
  });
}
// Independent exact comparison with public GAP CTblLib facts. Raw tables stay outside Git.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const rawDigest = 'c98913edec288dfcc671ea20a1beb48099ed63595fd1cc5e871b447db96fc8c2';
const hash = (value: string): string => createHash('sha256').update(value).digest('hex');

function arrayEnd(text: string, start: number): number {
  let depth = 0;
  let quoted = false;
  for (let i = start; i < text.length; i++) {
    if (text[i] === '"' && text[i - 1] !== '\\') {
      quoted = !quoted;
    }
    if (quoted) {
      continue;
    }
    if (text[i] === '[') {
      depth++;
    } else if (text[i] === ']') {
      depth--;
      if (depth === 0) {
        return i + 1;
      }
    }
  }
  throw new Error('Unterminated GAP array');
}

function items(array: string): string[] {
  const result: string[] = [];
  let start = 1;
  let depth = 0;
  for (let i = 1; i < array.length - 1; i++) {
    if (array[i] === '[' || array[i] === '(') {
      depth++;
    } else if (array[i] === ']' || array[i] === ')') {
      depth--;
    } else if (array[i] === ',' && depth === 0) {
      result.push(array.slice(start, i).trim());
      start = i + 1;
    }
  }
  result.push(array.slice(start, -1).trim());
  return result;
}

// A deliberately limited expression grammar: exact integers, E(n), powers,
// signs, addition and multiplication. No downloaded GAP code is executed.
function coefficient(api: FixtureAPI, expression: string): CyclotomicNumber {
  const text = expression.replace(/\s+/g, '');
  const tokens = text.match(/E|\d+|[()+*^,-]/g) ?? [];
  assert.equal(tokens.join(''), text, 'Unsupported GAP expression');
  let position = 0;
  function take(token: '(' | ')') {
    assert.equal(tokens[position++], token);
  }
  function atom(): CyclotomicNumber {
    const token = tokens[position++];
    if (token === 'E') {
      take('(');
      const order = Number(tokens[position++]);
      take(')');
      return api.CyclotomicNumber.rootOfUnity(order);
    }
    if (token === '(') {
      const result = sum();
      take(')');
      return result;
    }
    assert(/^\d+$/.test(token));
    return api.CyclotomicNumber.of(BigInt(token));
  }
  function unary(): CyclotomicNumber {
    if (tokens[position] === '-') {
      position++;
      return unary().neg();
    }
    if (tokens[position] === '+') {
      position++;
      return unary();
    }
    let value = atom();
    if (tokens[position] === '^') {
      position++;
      const exponent = Number(tokens[position++]);
      assert(Number.isSafeInteger(exponent));
      value = value.pow(exponent);
    }
    return value;
  }
  function product(): CyclotomicNumber {
    let value = unary();
    while (tokens[position] === '*') {
      position++;
      value = value.mul(unary());
    }
    return value;
  }
  function sum(): CyclotomicNumber {
    let value = product();
    while (tokens[position] === '+' || tokens[position] === '-') {
      const sign = tokens[position++];
      const other = product();
      if (sign === '+') {
        value = value.add(other);
      } else {
        value = value.sub(other);
      }
    }
    return value;
  }
  const result = sum();
  assert.equal(position, tokens.length);
  return result;
}

function galois(api: FixtureAPI, value: CyclotomicNumber, exponent: number): CyclotomicNumber {
  const root = api.CyclotomicNumber.rootOfUnity(value.order, exponent);
  return value.coefficients.reduce(
    (s, c, i) => s.add(root.pow(i).mul(c)),
    api.CyclotomicNumber.of(0),
  );
}

/** Read one of the two pinned ATLAS tables, expanding Galois and tensor rows exactly. */
export function reeBoundaryTable(
  api: FixtureAPI,
  text: string,
  name: "2F4(2)'.2" | "2F4(2)'",
): GAPTable {
  assert.equal(hash(text), rawDigest);
  let cursor = text.indexOf(`MOT("${name}"`);
  assert(cursor >= 0);
  const arrays = [];
  for (let i = 0; i < 4; i++) {
    const start = text.indexOf('[', cursor);
    cursor = arrayEnd(text, start);
    arrays.push(text.slice(start, cursor));
  }
  const centralizers = parseIntegerArray(arrays[1]);
  const square = parseIntegerArray(items(arrays[2])[1]).map((n) => n - 1);
  const rows: CyclotomicNumber[][] = [];
  for (const row of items(arrays[3])) {
    const parts = items(row);
    if (parts[0] === 'GALOIS' || parts[0] === 'TENSOR') {
      const [a, b] = parseIntegerArray(parts[1]);
      if (parts[0] === 'GALOIS') {
        rows.push(rows[a - 1].map((x) => galois(api, x, b)));
      } else {
        rows.push(rows[a - 1].map((x, j) => x.mul(rows[b - 1][j])));
      }
    } else {
      rows.push(parts.map((x) => coefficient(api, x)));
    }
  }
  const expected = {
    "2F4(2)'.2": { size: 29, order: 35942400, unipotent: 19 },
    "2F4(2)'": { size: 22, order: 17971200, unipotent: 14 },
  }[name];
  assert.equal(rows.length, expected.size);
  assert(rows.every((r) => r.length === rows.length));
  assert.equal(centralizers[0], expected.order);
  for (const [i, row] of rows.entries()) {
    for (let j = 0; j <= i; j++) {
      const inner = row.reduce(
        (s, x, k) => s.add(x.mul(rows[j][k].conjugate()).div(centralizers[k])),
        api.CyclotomicNumber.of(0),
      );
      assert(inner.equals(Number(i === j)), `GAP orthogonality ${i},${j}`);
    }
  }
  const powers = new Map<number, number>();
  for (let j = 0; j < rows.length; j++) {
    let power = j;
    let order = 1;
    const seen = new Set();
    while (power !== 0 && !seen.has(power)) {
      seen.add(power);
      power = square[power];
      order *= 2;
    }
    if (power === 0) {
      powers.set(j, order);
    }
  }
  assert.equal(powers.size, expected.unipotent);
  return { centralizers, square, rows, powers };
}

function rowMatching(candidates: readonly (readonly number[])[]): number[] | undefined {
  const matching = new Map<number, number>();
  function augment(source: number, seen: Set<number>): boolean {
    for (const target of candidates[source]) {
      if (seen.has(target)) {
        continue;
      }
      seen.add(target);
      if (
        matching.get(target) === undefined ||
        augment(requiredFixture(matching.get(target)), seen)
      ) {
        matching.set(target, source);
        return true;
      }
    }
    return false;
  }
  for (let i = 0; i < candidates.length; i++) {
    if (!augment(i, new Set())) {
      return undefined;
    }
  }
  const result = [];
  for (const [target, source] of matching) {
    result[source] = target;
  }
  return result;
}

/** Verify every Q=2 unipotent restriction under one shared class permutation and an injective row map. */
export function reeGAPCertificate(
  api: FixtureAPI,
  fixture: import('../test/fixtures/OracleFixtureTypes.js').ReeF4ValuesFixture,
  source: string | GAPTable,
) {
  let gap = source;
  if (typeof gap === 'string') {
    gap = reeBoundaryTable(api, gap, "2F4(2)'.2");
  }
  const c = fixture.cases[0];
  const sample = requiredFixture(c.specializations.find((s) => s.fieldSize === 2));
  const values = sample.unipotent.map((row) => row.map((x) => JSON.stringify(x)));
  const raw = gap.rows.map((row) =>
    row.map((x, j) => {
      if (gap.powers.has(j)) {
        return JSON.stringify(x.toCanonical(8));
      }
      return undefined;
    }),
  );
  const degrees = gap.rows.map((row) => row[0].toBigInt());
  const sourceDegrees = sample.unipotent.map((row) => BigInt(row[0][0]));
  const centralizers = sample.classSizes.map((s) => 35942400 / Number(s));
  const candidates = sourceDegrees.map((d) => degrees.flatMap((e, i) => (e === d ? [i] : [])));
  const uniqueDegrees = [...new Set(sourceDegrees)];
  const exactGroups = uniqueDegrees
    .map((d) => ({
      source: sourceDegrees.flatMap((e, i) => (e === d ? [i] : [])),
      target: degrees.flatMap((e, i) => (e === d ? [i] : [])),
    }))
    .filter((g) => g.source.length === g.target.length);
  const columns = centralizers.map((order, j) =>
    [...gap.powers.keys()].filter(
      (k) =>
        gap.centralizers[k] === order &&
        exactGroups.every(
          (g) =>
            JSON.stringify(g.source.map((i) => values[i][j]).sort()) ===
            JSON.stringify(g.target.map((i) => raw[i][k]).sort()),
        ),
    ),
  );
  assert(columns.every((c) => c.length > 0));
  const permutation = Array<number>(19).fill(-1);
  const used = new Set();
  function search(options: number[][]): number[] | undefined {
    let column = -1;
    let next: number[] = [];
    for (let j = 0; j < 19; j++) {
      if (permutation[j] !== -1) {
        continue;
      }
      const available = columns[j].filter((k) => !used.has(k));
      if (column === -1 || available.length < next.length) {
        column = j;
        next = available;
      }
    }
    if (column === -1) {
      return rowMatching(options);
    }
    for (const target of next) {
      const filtered = options.map((rows, i) =>
        rows.filter((r) => raw[r][target] === values[i][column]),
      );
      if (filtered.some((r) => r.length === 0)) {
        continue;
      }
      permutation[column] = target;
      used.add(target);
      const result = search(filtered);
      if (result !== undefined) {
        return result;
      }
      used.delete(target);
      permutation[column] = -1;
    }
    return undefined;
  }
  const rowMap = search(candidates);
  assert(rowMap !== undefined, 'No shared GAP row/column alignment');
  assert.equal(new Set(rowMap).size, 21);
  const aligned = rowMap.map((r) => permutation.map((c) => gap.rows[r][c].toCanonical(8)));
  assert.deepEqual(aligned, sample.unipotent);
  assert.equal(rowMap[0], 0);
  assert.equal(rowMap[10], 1);
  assert.deepEqual(
    permutation.slice(17).map((c) => gap.centralizers[c]),
    [1280, 1280],
  );
  assert.deepEqual(
    permutation.slice(17).map((c) => gap.powers.get(c)),
    [4, 4],
  );
  return {
    project: 'GAP Character Table Library',
    version: '1.3.11',
    table: "2F4(2)'.2",
    url: 'https://sources.debian.org/src/gap-ctbllib/1.3.11-1/data/ctotwis1.tbl/',
    sha256: rawDigest,
    rowIndices: rowMap,
    columnIndices: permutation,
    elementOrders: permutation.map((c) => requiredFixture(gap.powers.get(c))),
    squareColumns: permutation.map((c) => permutation.indexOf(gap.square[c])),
    centralizers,
    comparedEntries: 399,
    comparedMatrixSha256: hash(JSON.stringify(aligned)),
    conventions:
      'Zero-based full GAP indices; one shared column permutation for every row, matching centralizers; square power maps are recorded in the aligned column coordinates. The 21 row map is injective. Both degree 300 restrictions agree, so their individual ordinary labels are not distinguished here. All 29 full ordinary rows pass exact weighted orthogonality; raw table is not committed.',
  };
}
