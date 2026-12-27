import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import {
  integerInverse,
  multiply,
  rowTimes,
  transpose,
  type Matrix,
} from '../../../../algebra/Matrix.js';
import { Rational } from '../../../../algebra/Rational.js';
import { enumerateWeylGroup } from '../../../../coxeter/WeylEnumeration.js';
import { wordMatrix } from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { signedCharacterData } from '../../../classical/characters/SignedCharacters.js';
import { signedImageCycles, signedWordImage } from '../../../classical/characters/SignedWords.js';
import type { F4CharacterSeries } from './Catalog.js';
import type { Column, Row } from './Fourier.js';
import { longPair, signedFrame, type LongPair, type SignedFrame } from './LocalReturns.js';
import { middleColumn } from './Mixed.js';
import { splitF4Geometry } from './Strata.js';

interface RelativeClass {
  readonly action: Matrix;
  /** Signed column of (19) in the nonprincipal coordinates of the B/C factor. */
  readonly coefficients: readonly number[];
  /** Weyl column of the external A₁, if present. */
  readonly external: number;
}

const classes = new WeakMap<F4CharacterSeries, readonly RelativeClass[]>();

// Restrict to the two remaining signed coordinates in B₄. The five
// almost coordinates are the W₂ rows in the order in (20), distinct
// from the ordering in the ambient relative group.
function coefficientColumn(image: readonly number[]): readonly number[] {
  if (image.length === 0) {
    return [1];
  }
  if (image.length === 1) {
    return [image[0], 1];
  }
  const table = signedCharacterData(2);
  const [plus, minus] = signedImageCycles(image).partitions;
  const k = table.partitions.findIndex(
    ([a, b]) => a.join() === plus.join() && b.join() === minus.join(),
  );
  return [2, 1, 0, 4, 3].map((i) => Number(table.characters[i][k]));
}

// A pointwise stabilizer of the middle nodes represents the relative
// group in D. The action on the central torus is retained throughout.
function relativeClasses(row: Row): readonly RelativeClass[] {
  const { domain } = row;
  const prior = classes.get(domain);
  if (prior !== undefined) {
    return prior;
  }
  const { W, F } = domain.centralizer;
  const [{ roots }, extra] = row.factors;
  const [i, j] = roots;
  const result = new Map<string, RelativeClass>();
  for (const { word, permutation } of enumerateWeylGroup(W).elements) {
    if (permutation[i] !== i || permutation[j] !== j) {
      continue;
    }
    const image = signedWordImage(roots, word)
      .slice(2)
      .map((x) => x - 2 * Math.sign(x));
    const coefficients = coefficientColumn(image);
    let external = 0;
    if (extra !== undefined) {
      external = extra.model.greenIndex(word.filter((k) => extra.roots.includes(k)).map(() => 0));
    }
    const key = [...coefficients, external].join();
    if (!result.has(key)) {
      const action = transpose(multiply(wordMatrix(W, word), F));
      result.set(key, { action, coefficients, external });
    }
  }
  const list = [...result.values()];
  classes.set(domain, list);
  return list;
}

function middleReturns(row: Row) {
  const [{ model }, extra] = row.factors;
  const sign = row.domain.torusOrder.coefficient(0) * BigInt((-1) ** row.domain.dimension);
  return relativeClasses(row).flatMap(({ action, coefficients, external }) => {
    let weight = new Rational(0);
    let norm = 0;
    for (const [i, b] of coefficients.entries()) {
      weight = weight.add(model.fourier[model.principal + i][row.indices[0]].mul(b));
      norm += b * b;
    }
    if (extra !== undefined) {
      weight = weight.mul(extra.model.traces[row.indices[1]][external]);
      norm *= 2;
    }
    if (weight.numerator === 0n) {
      return [];
    }
    return [{ action, weight: weight.mul(sign).div(norm) }];
  });
}

interface Place {
  readonly transporter: Matrix;
  readonly twist: number;
  readonly actual: Matrix;
}

type Positions = ReadonlyMap<string, readonly Place[]>;
const placements = new WeakMap<F4CharacterSeries, WeakMap<LongPair, Positions>>();

function sourcePair(row: Row): LongPair {
  const { domain } = row;
  const { simplecoroots } = domain.centralizer.W;
  let [i, j] = row.factors[0].roots;
  if (domain.lengths[i] === 'long') {
    [i, j] = [j, i];
  }
  // Coroots of D are roots in the primal lattice. The two long
  // roots of the active planes are a and a+2b, with b short.
  const a = simplecoroots[i],
    b = simplecoroots[j];
  return longPair(
    a,
    a.map((x, k) => x + 2 * b[k]),
  );
}

// Fix the positive ordered pair on both sides. This removes W(P)
// and leaves eight frames. The normalizer of the pair in H acts
// freely after correcting an interchange by the short reflection.
function positions(row: Row, frame: SignedFrame): Positions {
  const { pair, twists } = frame;
  let cache = placements.get(row.domain);
  if (!cache) {
    cache = new WeakMap();
    placements.set(row.domain, cache);
  }
  const prior = cache.get(pair);
  if (prior) {
    return prior;
  }
  const source = sourcePair(row);
  const base = twists.find((t) => t.word.length === 0)!;
  const seen = new Set<string>();
  const result = new Map<string, Place[]>();
  for (const A of splitF4Geometry().matrices) {
    if (
      !source.roots.every((root, i) => rowTimes(root, A).every((x, j) => x === pair.roots[i][j]))
    ) {
      continue;
    }
    // The ordered hF form a coset. Two A are equivalent exactly
    // when the sets of products A·ordered(hF) coincide.
    if (seen.has(multiply(A, base.ordered).join())) {
      continue;
    }
    const inverse = integerInverse(A);
    for (const [twist, { ordered, exchanged }] of twists.entries()) {
      const product = multiply(A, ordered);
      seen.add(product.join());
      const action = multiply(product, inverse);
      const key = action.join();
      const list = result.get(key) ?? [];
      let actual = action;
      if (exchanged) {
        // λ is a restriction to the actual rational torus. The
        // corrected action selects the relative coefficient only.
        actual = multiply(source.exchange, action);
      }
      list.push({ transporter: A, twist, actual });
      result.set(key, list);
    }
  }
  if (seen.size !== 8) {
    throw new Error('Incomplete ordered middle Levi frames in split F4');
  }
  cache.set(pair, result);
  return result;
}

type AddTerm = (value: Value, action?: Matrix, transporter?: Matrix) => void;

function oddTerms(row: Row, column: Column, add: AddTerm) {
  const frame = signedFrame(column);
  if (!frame) {
    return;
  }
  const matches = positions(row, frame);
  for (const { action, weight } of middleReturns(row)) {
    for (const { transporter, twist, actual } of matches.get(action.join()) ?? []) {
      add(frame.twists[twist].value.scale(weight), actual, transporter);
    }
  }
}

function trace(matrix: Matrix) {
  return matrix.reduce((s, r, i) => s + r[i], 0);
}

// By transitivity, if the intersection is the full middle Levi, its
// almost row induces by (4) in G and by (α,1) in a rank-three Levi.
function induced(column: Column, action: Matrix) {
  const { model } = column.factors[0];
  const u = column.columns[0];
  if (model.type === 'F') {
    return middleColumn(action).reduce(
      (s, n, i) => s.add(model.almost(25 + i, u).scale(n)),
      new Value([]),
    );
  }
  if (model.principal === 5) {
    return model.almost(5, u);
  }
  const alpha = trace(action) - trace(column.family.domain.centralizer.F) + 1;
  if (alpha !== 1 && alpha !== -1) {
    throw new Error('Expected a signed rank-one return in the middle Levi');
  }
  return model.almost(10, u).scale(alpha).add(model.almost(11, u));
}

/** Add the nonprincipal terms of (19) via the actual rational embeddings on either characteristic branch. */
export function middleTerms(row: Row, column: Column, add: AddTerm): void {
  if (row.domain.field.qMod12 % 2 !== 0) {
    oddTerms(row, column, add);
    return;
  }
  const { domain } = column.family;
  if (!['B2', 'B3', 'C3', 'F4'].includes(domain.type)) {
    return;
  }
  const pair = row.factors[0].roots
    .slice(0, 2)
    .map((i) => row.domain.centralizer.W.simplecoroots[i]);
  for (const { action, weight } of middleReturns(row)) {
    if (domain.type === 'F4') {
      add(induced(column, action).scale(weight));
      continue;
    }
    // A proper Levi intersection kills B by cuspidality. In every
    // surviving position the middle Weyl group fixes the point, so
    // a coset modulo W_H is already a single rational double coset.
    for (const { transporter } of column.weyl.positions(action)) {
      const contains = pair.every((root) => {
        const r = rowTimes(root, transporter);
        return domain.centralizer.W.roots.some((v) => v.every((x, i) => x === r[i]));
      });
      if (contains) {
        add(induced(column, action).scale(weight), action, transporter);
      }
    }
  }
}
