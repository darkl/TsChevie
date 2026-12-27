import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { ONE, q } from '../../../../algebra/LaurentPolynomial.js';
import { multiply, rowTimes, type Matrix } from '../../../../algebra/Matrix.js';
import { enumerateWeylGroup } from '../../../../coxeter/WeylEnumeration.js';
import {
  reflectionWord,
  wordMatrix,
} from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { signedImageCycles, signedWordImage } from '../../../classical/characters/SignedWords.js';
import { signedCycles } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import { positiveSpinColumn } from '../elliptic/SpinGreenSeries.js';
import { inducedLocalTraces } from '../odd-symplectic/LocalTraces.js';
import { linearTarget } from '../paired/PairedLinear.js';
import type { F4ClassFamily } from './Catalog.js';
import type { Column } from './Fourier.js';
import { splitF4Geometry } from './Strata.js';

/** Ordered long roots of the active A₁ pair and the reflection exchanging them. */
export interface LongPair {
  readonly roots: Matrix;
  readonly exchange: Matrix;
}

/** The short root (a−b)/2 switches the two symplectic planes. */
export function longPair(a: readonly number[], b: readonly number[]): LongPair {
  const { group } = splitF4Geometry();
  const difference = a.map((x, i) => (x - b[i]) / 2);
  const root = group.roots.findIndex((r) => r.every((x, i) => x === difference[i]));
  if (root < 0) {
    throw new Error('Expected two orthogonal long F4 roots');
  }
  return { roots: [a, b], exchange: wordMatrix(group, reflectionWord(group, root)) };
}

/** An element of the local relative Weyl group with its based Frobenius. */
interface Return {
  readonly word: readonly number[];
  /** Action after undoing the exchange of the two active roots. */
  readonly ordered: Matrix;
  /** Actual permutation, including graph reversal or restriction of scalars. */
  readonly exchanged: boolean;
}

/** Orthogonal part of one twist and the signed Green value q δ κ(det b) D_w. */
export interface SignedReturn extends Return {
  readonly value: Value;
}

interface Frame {
  readonly pair: LongPair;
  readonly twists: readonly Return[];
}

const frames = new WeakMap<F4ClassFamily, Frame>();

// The two orthogonal long simple roots in the standard parabolic
// are unique in each of the seven class-side systems of §7. Their
// normalizer modulo the two A₁ reflections preserves the positive pair.
function localFrame(domain: F4ClassFamily): Frame {
  const cached = frames.get(domain);
  if (cached !== undefined) {
    return cached;
  }
  const { W, F } = domain.centralizer;
  const long = domain.lengths.flatMap((length, i) => (length === 'long' ? [i] : []));
  const pairs = long.flatMap((i) =>
    long.filter((j) => j > i && W.cartan[i][j] === 0).map((j) => [i, j]),
  );
  if (pairs.length !== 1) {
    throw new Error('Expected one standard long pair in the F4 centralizer');
  }
  const [i, j] = pairs[0];
  const pair = longPair(W.simpleroots[i], W.simpleroots[j]);
  const twists: Return[] = [];
  for (const { permutation, word } of enumerateWeylGroup(W).elements) {
    if (
      !(
        (permutation[i] === i && permutation[j] === j) ||
        (permutation[i] === j && permutation[j] === i)
      )
    ) {
      continue;
    }
    const action = multiply(wordMatrix(W, word), F);
    const image = rowTimes(pair.roots[0], action);
    const exchanged = image.every((x, k) => x === pair.roots[1][k]);
    let ordered = action;
    if (exchanged) {
      ordered = multiply(pair.exchange, action);
    }
    twists.push({ word, ordered, exchanged });
  }
  const frame = { pair, twists };
  frames.set(domain, frame);
  return frame;
}

type Kernel = (position: Return) => Value;

// The relative group of the two isotropic planes in Spin₉ is W₂.
// Read its action on the two *pairs* of orthogonal coordinates. All
// generators lift using long roots perpendicular to (a+b)/2, hence R=1.
function spin(column: Column, sign: 1 | -1): Kernel {
  const partition = column.family.label.split('(')[0].split('').map(Number);
  const value = positiveSpinColumn(partition, 1);
  return ({ word }) => {
    const image = signedWordImage(column.factors[0].roots, word);
    const planes = [image[0], image[2]].map((x) => Math.sign(x) * Math.ceil(Math.abs(x) / 2));
    return value(signedImageCycles(planes).partitions).scale(sign);
  };
}

function symplectic(column: Column): Kernel {
  const { roots } = column.factors[0];
  const mark = column.symplectic!;
  return ({ word }) => {
    const image = signedWordImage(roots, word)
      .slice(1)
      .map((x) => x - Math.sign(x));
    const cycles = signedCycles(signedImageCycles(image).partitions);
    const [value] = inducedLocalTraces(roots.length, mark, 1, cycles);
    // Complementary short reflections have a three-term root string
    // through γ=(a+b)/2. They negate its middle vector in (23).
    // The sign-change character ν of (25) is already in the Green sum.
    return Value.of(value).scale((-1) ** (image.length - cycles.length));
  };
}

function linear(column: Column, sign: number): Kernel {
  const chain = column.factors.find((f) => f.roots.length === 3);
  let factor: Kernel = () => Value.of(ONE);
  if (chain) {
    const [i] = chain.roots;
    let form: 1 | -1 = 1;
    if (column.family.domain.centralizer.phi[i] !== i) {
      form = -1;
    }
    const partition = column.family.label.split(/[@,]/)[0].split('').map(Number);
    const target = linearTarget({ partition, degree: 1, sign: form });
    factor = ({ exchanged }) => {
      if (exchanged) {
        return target([[2], []]);
      }
      return target([[1, 1], []]);
    };
  }

  // The block interchange in SL₄ lifts inside the two commuting
  // long-root groups perpendicular to γ. The spectator is short,
  // so its reflection contributes both the Green entry and a minus.
  const { domain } = column.family;
  const spectator = domain.lengths.indexOf('short');
  const k = column.factors.findIndex((f) => f.roots.includes(spectator));
  if (k < 0) {
    return (position) => factor(position).scale(sign);
  }
  const { green, greenIndex } = column.factors[k].model;
  return (position) => {
    const word = position.word.filter((s) => s === spectator).map(() => 0);
    const entry = green.scalar[greenIndex(word)][column.columns[k]];
    return factor(position)
      .mul(entry)
      .scale(sign * (-1) ** word.length);
  };
}

// Mark the split regular reference by δ κ(det b)=+1. With two
// conjugate planes this is the sign over the quadratic extension.
function kernel(column: Column): Kernel | undefined {
  const { mark, splitFlag } = column.family;
  if (splitFlag !== undefined) {
    return spin(column, splitFlag);
  }
  if (column.symplectic !== undefined) {
    return symplectic(column);
  }
  if (mark?.kind === 'four-cycle' || (mark?.kind === 'cyclic' && mark.order === 2)) {
    return linear(column, (-1) ** mark.exponent);
  }
  return undefined;
}

export interface SignedFrame {
  readonly pair: LongPair;
  readonly twists: readonly SignedReturn[];
}

const values = new WeakMap<Column, SignedFrame | null>();

/** Equations (23)–(27) with the transported short-root action, before the dual character phase. */
export function signedFrame(column: Column): SignedFrame | null {
  const prior = values.get(column);
  if (prior !== undefined) {
    return prior;
  }
  const evaluate = kernel(column);
  if (evaluate === undefined) {
    values.set(column, null);
    return null;
  }
  const { pair, twists } = localFrame(column.family.domain);
  const frame = { pair, twists: twists.map((t) => ({ ...t, value: evaluate(t).mul(q) })) };
  values.set(column, frame);
  return frame;
}
