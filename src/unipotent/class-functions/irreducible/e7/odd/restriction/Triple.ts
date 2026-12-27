import { Rational } from '../../../../../../algebra/Rational.js';
import { reflectionWord } from '../../../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { action } from '../../Domains.js';
import { ambient, permutation } from '../../Reflection.js';
import type { Contribution } from '../../Tori.js';
import { compose, invert, key, complement, type Action } from '../../Weyl.js';
import type { OddE7Character } from '../Catalog.js';
import type { OddE7Column } from '../Columns.js';
import { gaussCube } from './Comparison.js';
import type { OddE7Domain } from '../Domains.js';
import { foldedData } from './Folded.js';
import { fixedPositions, frameTransport } from '../Induction.js';
import { tripleSystems } from './TripleMarks.js';
import type { OddE7Options } from '../Values.js';

const standard = [1, 4, 6];
const reflections = new Map<number, Action>();
function positive(p: Action) {
  let a = p;
  for (const i of standard) {
    if (a[i] >= 63) {
      const root = a[i] - 63;
      let s = reflections.get(root);
      if (s === undefined) {
        s = Uint8Array.from(permutation(reflectionWord(ambient, root)));
        reflections.set(root, s);
      }
      a = compose(a, s);
    }
  }
  return a;
}

// Normalize signs of the three factors, which amounts to quotienting
// by W_L. This leaves the full F₄ action on the four-dimensional centre.
const transporter = frameTransport(standard, positive);
let normalizer: readonly Action[] | undefined;
const positions = new WeakMap<readonly number[], ReturnType<typeof fixedPositions>>();

function target(d: OddE7Domain, K: readonly number[]) {
  const existing = positions.get(K);
  if (existing !== undefined) {
    return existing;
  }
  const a = transporter(K.map((i) => d.centralizer.simpleRootIndices[i]));
  normalizer ??= complement(standard);
  const result = fixedPositions(d, K, a, normalizer, key);
  positions.set(K, result);
  return result;
}

/** Folded difference, retaining the pairing of each fixed rational double coset. */
export function* mixedProjection(
  r: OddE7Character,
  c: OddE7Column,
  options: OddE7Options,
): Generator<Contribution, void, void> {
  const data = foldedData(r.domain);
  const v = data.coefficients(r.indices);
  const a = transporter(data.triple),
    inverse = invert(a);
  const cube = gaussCube(c.domain.field, options.gaussSign ?? 1, options.lift ?? 0);
  for (const [k, { nodes, green }] of tripleSystems(c).entries()) {
    const positions = target(c.domain, nodes);
    let compare = 1;
    if (k !== 0) {
      if (options.tripleComparison === undefined) {
        throw new RangeError('Supply the relative sign for the two triple origins');
      }
      compare = options.tripleComparison;
    }
    for (const [j, h] of data.columns.entries()) {
      if (v[j] === 0) {
        continue;
      }
      const returned = key(positive(compose(compose(a, h.D), inverse)));
      const weight = new Rational(v[j] * h.sign * compare, h.denominator);
      for (const { A, word } of positions.get(returned) ?? []) {
        const coefficient = cube.mul(green(word)).scale(weight);
        if (!coefficient.isZero) {
          yield { coefficient, D: action(h.D, false), A: action(compose(inverse, A), false) };
        }
      }
    }
  }
}
