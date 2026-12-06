import assert from 'node:assert/strict';
import type { CanonicalTerm } from './canonical.ts';
import { requiredFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
type Fraction = readonly [bigint, bigint];

// This verifier uses independent BigInt fractions and a companion recurrence
// for remainders. The Julia producer uses polynomial long division instead.
const zero: Fraction = [0n, 1n];
const one: Fraction = [1n, 1n];

function fraction(n: bigint, d: bigint = 1n): Fraction {
  assert.notEqual(d, 0n, 'Zero rational denominator');
  if (d < 0n) {
    n = -n;
    d = -d;
  }

  let a = n;
  let b = d;
  if (a < 0n) {
    a = -a;
  }

  while (b !== 0n) {
    [a, b] = [b, a % b];
  }

  return [n / a, d / a];
}

function format([n, d]: Fraction): string {
  if (d === 1n) {
    return String(n);
  }

  return `${n}/${d}`;
}

function parse(text: string): Fraction {
  assert.equal(typeof text, 'string', 'Expected an exact rational string');
  assert(/^-?\d+(\/\d+)?$/.test(text), 'Invalid rational coefficient');
  const [n, d = '1'] = text.split('/');
  const result = fraction(BigInt(n), BigInt(d));
  assert.equal(format(result), text, 'Coefficient must be a reduced rational');
  return result;
}

function add(a: Fraction, b: Fraction): Fraction {
  return fraction(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
}

function negate(a: Fraction): Fraction {
  return [-a[0], a[1]];
}

function multiply(a: Fraction, b: Fraction): Fraction {
  return fraction(a[0] * b[0], a[1] * b[1]);
}

function divide(a: Fraction, b: Fraction): Fraction {
  return fraction(a[0] * b[1], a[1] * b[0]);
}

function nonzero(a: Fraction): boolean {
  return a[0] !== 0n;
}

function checkIndex(i: number, length: number, message: string) {
  assert(Number.isSafeInteger(i) && i >= 0 && i < length, message);
}

function distinctIndices(indices: readonly number[], length: number, message: string) {
  assert.equal(Array.isArray(indices), true, message);
  assert.equal(new Set(indices).size, indices.length, message);
  for (const i of indices) {
    checkIndex(i, length, message);
  }
}

function parseRow(row: readonly string[], width: number): Fraction[] {
  assert.equal(row.length, width, 'Wrong equation row width');
  return row.map(parse);
}

/**
 * Check an exact rank certificate for A*s=b without selecting any free sign.
 * An invertible minor proves the lower bound; recomposing every original row
 * from that basis proves the upper bound and consistency. No masks are used.
 */
export function verifyLinearComparison(entry: {
  readonly width: number;
  readonly constraintRank: number;
  readonly equations: readonly { readonly row: readonly string[] }[];
  readonly basisIndices: readonly number[];
  readonly pivotColumns: readonly number[];
  readonly inversePivotMatrix: readonly (readonly string[])[];
  readonly rref?: readonly { readonly pivot: number; readonly row: readonly string[] }[];
  readonly selectedRows?: readonly { readonly row: readonly string[] }[];
}) {
  const { width, constraintRank: rank } = entry;
  assert(Number.isSafeInteger(width) && width >= 1, 'Invalid comparison width');
  assert(Number.isSafeInteger(rank) && rank >= 0 && rank <= width, 'Invalid constraint rank');
  const rows = entry.equations.map(({ row }) => parseRow(row, width + 1));
  distinctIndices(entry.basisIndices, rows.length, 'Invalid basis row index');
  distinctIndices(entry.pivotColumns, width, 'Invalid pivot column');
  assert.equal(entry.basisIndices.length, rank);
  assert.equal(entry.pivotColumns.length, rank);
  assert.equal(entry.inversePivotMatrix.length, rank, 'Wrong inverse minor dimension');
  const inverse = entry.inversePivotMatrix.map((row) => parseRow(row, rank));
  const basis: Fraction[][] = entry.basisIndices.map((i) => rows[i]);
  const reduced = inverse.map((weights) => {
    const result = Array<Fraction>(width + 1).fill(zero);
    for (let i = 0; i < rank; i++) {
      if (nonzero(weights[i])) {
        for (let j = 0; j <= width; j++) {
          result[j] = add(result[j], multiply(weights[i], basis[i][j]));
        }
      }
    }

    return result;
  });

  for (let i = 0; i < rank; i++) {
    for (let j = 0; j < rank; j++) {
      assert.equal(
        format(reduced[i][entry.pivotColumns[j]]),
        String(Number(i === j)),
        'Invalid inverse minor',
      );
    }
  }

  if (entry.rref !== undefined) {
    assert.deepEqual(
      entry.rref,
      entry.pivotColumns.map((pivot, i) => ({
        pivot,
        row: reduced[i].map(format),
      })),
      'Incorrect reduced row basis',
    );
  }

  if (entry.selectedRows !== undefined) {
    assert.deepEqual(
      entry.selectedRows,
      entry.basisIndices.map((i) => entry.equations[i]),
    );
  }

  const sparse = reduced.map((row) =>
    row.flatMap((value, j): [number, Fraction][] => {
      if (nonzero(value)) {
        return [[j, value]];
      }

      return [];
    }),
  );

  for (const row of rows) {
    const recomposed: Fraction[] = Array<Fraction>(width + 1).fill(zero);
    for (let i = 0; i < rank; i++) {
      const weight = row[entry.pivotColumns[i]];
      if (nonzero(weight)) {
        for (const [j, value] of sparse[i]) {
          recomposed[j] = add(recomposed[j], multiply(weight, value));
        }
      }
    }

    assert.deepEqual(
      recomposed.map(format),
      row.map(format),
      'Equation row outside certified span',
    );
  }

  const coequal =
    rank === width - 1 &&
    reduced.every((row) => !nonzero(row[width]) && !nonzero(row.slice(0, width).reduce(add, zero)));
  return { rank, nullity: width - rank, coequal };
}

// Independent elimination is needed only for the single-class regression;
// the complete system uses the supplied minor and explicit row recomposition.
function equationRank(rows: readonly (readonly string[])[], width: number): number {
  const basis: Map<number, Fraction[]> = new Map();
  for (const input of rows) {
    let row = input.map(parse);
    for (const [pivot, other] of basis) {
      const weight = row[pivot];
      if (nonzero(weight)) {
        row = row.map((value, i) => add(value, negate(multiply(weight, other[i]))));
      }
    }

    const pivot = row.slice(0, width).findIndex(nonzero);
    if (pivot >= 0) {
      const weight = row[pivot];
      basis.set(
        pivot,
        row.map((value) => divide(value, weight)),
      );
    } else {
      assert(!nonzero(row[width]), 'Inconsistent regression equation');
    }
  }

  return basis.size;
}

function polynomial(terms: readonly CanonicalTerm[]): Fraction[] {
  const result = [];
  let previous = -1;
  for (const [v, text, other] of terms) {
    assert(
      Number.isSafeInteger(v) && v >= 0 && v % 2 === 0 && v > previous,
      'Invalid Q[q] exponent',
    );
    assert.equal(other, '0', 'Expected rational polynomial coefficient');
    const value = parse(text);
    assert(nonzero(value), 'Zero polynomial coefficient must be omitted');
    while (result.length <= v / 2) {
      result.push(zero);
    }

    result[v / 2] = value;
    previous = v;
  }

  return result;
}

// In Q[q]/(Z), form each monomial from the preceding one by multiplication
// by q, reducing only q^deg(Z). This retains every q-adic factor of Z.
function remainderMap(divisor: readonly Fraction[], maximumDegree: number) {
  assert(divisor.length !== 0, 'Zero centralizer polynomial');
  const degree = divisor.length - 1;
  if (degree === 0) {
    return () => [];
  }

  const leading = divisor[degree];
  const reduction = divisor.slice(0, degree).map((value) => negate(divide(value, leading)));
  const powers = [Array<Fraction>(degree).fill(zero)];
  powers[0][0] = one;
  for (let k = 1; k <= maximumDegree; k++) {
    const prior = powers[k - 1];
    const next = [zero, ...prior.slice(0, degree - 1)];
    const overflow = prior[degree - 1];
    if (nonzero(overflow)) {
      for (let j = 0; j < degree; j++) {
        next[j] = add(next[j], multiply(overflow, reduction[j]));
      }
    }

    powers.push(next);
  }

  return (input: readonly Fraction[]): Fraction[] => {
    const result = Array<Fraction>(degree).fill(zero);
    for (let k = 0; k < input.length; k++) {
      if (nonzero(input[k])) {
        for (let j = 0; j < degree; j++) {
          result[j] = add(result[j], multiply(input[k], powers[k][j]));
        }
      }
    }

    return result;
  };
}

function signedCycles(images: readonly number[]) {
  assert.deepEqual(
    images.map(Math.abs).sort((a, b) => a - b),
    Array.from({ length: images.length }, (_, i) => i + 1),
    'Invalid signed permutation',
  );
  const positive = [];
  const negative = [];
  const visited = new Set();
  for (let start = 0; start < images.length; start++) {
    if (visited.has(start)) {
      continue;
    }

    let i = start;
    let length = 0;
    let sign = 1;
    while (!visited.has(i)) {
      visited.add(i);
      length++;
      sign *= Math.sign(images[i]);
      i = Math.abs(images[i]) - 1;
    }

    if (sign === 1) {
      positive.push(length);
    } else {
      negative.push(length);
    }
  }

  positive.sort((a, b) => b - a);
  negative.sort((a, b) => b - a);
  return { positive, negative };
}

function absoluteLength(images: readonly number[]): number {
  let length = 0;
  for (let i = 0; i < images.length; i++) {
    for (let j = i + 1; j < images.length; j++) {
      if (Math.abs(images[i]) > Math.abs(images[j])) {
        length++;
      } else if (images[i] < 0) {
        length += 2;
      }
    }
  }

  return length;
}

function minimumLength(parts: readonly number[]): number {
  return parts.reduce((value, part, i) => value + part - 1 + 2 * i * part, 0);
}

function ellipticWords(words: readonly (readonly number[])[], n: number) {
  const result = [];
  const m = n - 1;
  for (const [h, word] of words.entries()) {
    const relative = Array.from({ length: m }, (_, i) => i + 1);
    for (const s of word) {
      checkIndex(s, m, 'Invalid relative word generator');
      if (s === 0) {
        relative[0] = -relative[0];
      } else {
        [relative[s - 1], relative[s]] = [relative[s], relative[s - 1]];
      }
    }

    const cycles = signedCycles(relative);
    if (cycles.positive.length !== 0 || cycles.negative.length % 2 === 0) {
      continue;
    }

    const images = relative.toReversed().map((value) => Math.sign(value) * (n - Math.abs(value)));
    if (relative.filter((value) => value < 0).length % 2 !== 0) {
      images.push(-n);
    } else {
      images.push(n);
    }

    const absolute = signedCycles(images);
    assert.equal(absolute.positive.length, 0, 'Lift must be elliptic');
    assert.equal(absolute.negative.length % 2, 0, 'Lift must lie in D');
    const length = absoluteLength(images);
    const minimum = minimumLength(absolute.negative);
    if (length !== word.length + word.filter((s) => s === 0).length || length !== minimum) {
      continue;
    }

    result.push({
      heckeClass: h,
      word,
      signedImages: images,
      negativeCycles: absolute.negative,
      absoluteLength: length,
      minimumLength: minimum,
      phiPartition: absolute.negative.map((part) => 2 * part),
      epsilonZeroParts: [],
    });
  }

  return result;
}

function verifyAnchor(entry: OracleFixtureMap['twisted-d-elliptic.json']['cases'][number]) {
  const anchor = entry.regularAnchor;
  assert.deepEqual(
    anchor.foldedWord,
    Array.from({ length: entry.rank - 1 }, (_, i) => i),
  );
  assert.deepEqual(
    anchor.expandedWord,
    Array.from({ length: entry.rank }, (_, i) => i),
  );
  assert.deepEqual(entry.heckeWords[anchor.heckeClass], anchor.foldedWord);
  checkIndex(anchor.positiveColumn, entry.rationalClasses.length, 'Invalid anchor column');
  checkIndex(anchor.negativeColumn, entry.rationalClasses.length, 'Invalid anchor column');
  assert.notEqual(anchor.positiveColumn, anchor.negativeColumn);
  const positiveClass = entry.rationalClasses[anchor.positiveColumn];
  const negativeClass = entry.rationalClasses[anchor.negativeColumn];
  assert.deepEqual(anchor.rationalClass, positiveClass);
  assert.equal(positiveClass[0], negativeClass[0]);
  assert.notEqual(positiveClass[1], negativeClass[1]);
  for (const c of [anchor.positiveColumn, anchor.negativeColumn]) {
    assert.equal(polynomial(entry.centralizers[c]).length - 1, entry.rank);
  }

  assert.deepEqual(anchor.regularFunction, [[4, '1', '0']]);
  const base = polynomial(anchor.base);
  assert.equal(anchor.coefficients.length, entry.width);
  const coefficients = anchor.coefficients.map(polynomial);
  const positive = polynomial(anchor.positive);
  const negative = polynomial(anchor.negative);
  assert.deepEqual(anchor.positive, [[2 * entry.rank, '2', '0']]);
  assert.deepEqual(anchor.negative, []);
  const degree = Math.max(base.length, ...coefficients.map((p) => p.length));
  for (let e = 0; e < degree; e++) {
    const sum = coefficients.reduce((a, p) => add(a, p[e] ?? zero), zero);
    assert.equal(
      format(add(base[e] ?? zero, sum)),
      format(positive[e] ?? zero),
      'Positive anchor coefficient',
    );
    assert.equal(
      format(add(base[e] ?? zero, negate(sum))),
      format(negative[e] ?? zero),
      'Negative anchor coefficient',
    );
  }
}

/**
 * Verify a dimension-subset elliptic certificate from pinned symbolic inputs.
 * The root-system checks justify each word, independent Q[q] remainders recover
 * every equation, and an exact minor certifies the emitted system's rank. The
 * regular geometric anchor selects the common sign only for a coequal kernel.
 * This verifies a supplied input, rather than an all-rank success theorem.
 */
export function verifyEllipticComparison(
  entry: OracleFixtureMap['twisted-d-elliptic.json']['cases'][number],
) {
  assert.equal(entry.characteristic, 2);
  assert.equal(entry.dimension, 2 * entry.rank);
  assert.equal(entry.geometryMode, 'dimension-subset');
  assert(Number.isSafeInteger(entry.rank) && entry.rank >= 4, 'Invalid absolute D rank');
  distinctIndices(
    entry.nonuniformIndices,
    entry.actualCharacters,
    'Invalid nonuniform row inventory',
  );
  assert.equal(entry.nonuniformIndices.length, entry.width);
  assert(entry.principalCharacters <= entry.actualCharacters);

  const words = ellipticWords(entry.heckeWords, entry.rank);
  assert.deepEqual(entry.words, words, 'Elliptic word or absolute reduced length mismatch');
  assert.equal(entry.eligibleWordCount, words.length);
  assert.equal(entry.centralizers.length, entry.rationalClasses.length);
  const byClass = new Map(words.map((word) => [word.heckeClass, word]));
  const expected = new Map<string, string[]>();
  for (const [key, frame] of Object.entries(entry.frames)) {
    const word = byClass.get(frame.heckeClass);
    assert(word, 'Frame word must be an eligible absolute minimum');
    checkIndex(frame.column, entry.centralizers.length, 'Invalid frame column');
    assert.deepEqual(frame.rationalClass, entry.rationalClasses[frame.column]);
    assert.deepEqual(frame.centralizer, entry.centralizers[frame.column]);
    assert.equal(frame.absoluteLength, word.absoluteLength);
    const divisor = polynomial(frame.centralizer);
    const degree = divisor.length - 1;
    assert.equal(frame.centralizerDimension, degree);
    assert(degree >= word.absoluteLength, 'Class dimension does not justify this constraint');
    assert.equal(frame.coefficients.length, entry.width);
    let polynomials = [polynomial(frame.base), ...frame.coefficients.map(polynomial)];
    let mode = 'vanishing';
    if (degree === word.absoluteLength) {
      mode = 'boundary-remainder';
      const remainder = remainderMap(divisor, Math.max(...polynomials.map((p) => p.length)) - 1);
      polynomials = polynomials.map(remainder);
    }

    const length = Math.max(...polynomials.map((p) => p.length));
    for (let exponent = 0; exponent < length; exponent++) {
      const row = [
        ...polynomials.slice(1).map((p) => p[exponent] ?? zero),
        negate(polynomials[0][exponent] ?? zero),
      ];
      if (row.some(nonzero)) {
        expected.set(`${key}/${mode}/${exponent}`, row.map(format));
      }
    }
  }

  assert.equal(entry.equations.length, expected.size, 'Missing or extra coefficient equations');
  assert.equal(entry.nonzeroRows, expected.size);
  const seen = new Set();
  for (const equation of entry.equations) {
    const key = `${equation.frame}/${equation.mode}/${equation.exponent}`;
    assert(!seen.has(key), 'Repeated coefficient equation');
    seen.add(key);
    assert.deepEqual(equation.row, expected.get(key), 'Exact coefficient equation mismatch');
  }

  const linear = verifyLinearComparison(entry);
  let regressionRank = 0;
  if (entry.regressionSignedImages !== null) {
    const cycles = signedCycles(entry.regressionSignedImages);
    assert.equal(cycles.positive.length, 0);
    assert.equal(cycles.negative.length % 2, 0);
    assert.equal(
      Math.abs(requiredFixture(entry.regressionSignedImages.at(-1))),
      entry.rank,
      'Regression must be F-fixed',
    );
    assert.equal(absoluteLength(entry.regressionSignedImages), minimumLength(cycles.negative));
    const matches = words
      .filter((word) => JSON.stringify(word.negativeCycles) === JSON.stringify(cycles.negative))
      .map((word) => word.heckeClass);
    assert.deepEqual(entry.regressionMatches, matches);
    regressionRank = equationRank(
      entry.equations
        .filter((e) =>
          matches.includes(entry.frames[e.frame as keyof typeof entry.frames].heckeClass),
        )
        .map((e) => e.row),
      entry.width,
    );
  }

  assert.equal(entry.regressionConstraintRank, regressionRank);
  verifyAnchor(entry);
  let normalization = null;
  let status = 'incomplete';
  if (linear.coequal) {
    normalization = Array<number>(entry.width).fill(1);
    status = 'certified-input';
  }

  assert.equal(entry.status, status);
  assert.deepEqual(entry.normalization, normalization);
  return {
    ...linear,
    equations: expected.size,
    words: words.length,
    regressionRank,
    normalization,
  };
}
