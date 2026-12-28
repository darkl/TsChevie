import type { CyclotomicHalfPolynomial as Value } from '../../../../../../algebra/CyclotomicHalfPolynomial.js';
import { rowTimes } from '../../../../../../algebra/Matrix.js';
import { frame } from '../../Factors.js';
import { ambient } from '../../Reflection.js';
import type { OddE7Domain } from '../Domains.js';
import { signedSystem } from '../QuadraticGreen.js';

interface LocalColumn {
  readonly domain: OddE7Domain;
  readonly columns: readonly number[];
}
interface TripleSystem {
  readonly nodes: readonly number[];
  readonly green: (word: readonly number[]) => Value;
}

/** Read a classical partition on a support with two active triples. */
export function triplePartition(name: string): readonly number[] {
  if (name.startsWith('(')) {
    return name.slice(1, name.indexOf(')')).split(',').map(Number);
  }
  return Array.from(name.replace(/\(.*\)$/, ''), Number);
}

/**
 * Relative sign of two active triples (§6). At a regular element the
 * three-chain plane in the inducing D₄ contributes κ(−1). On a split D
 * target the vector and two half-spin ratios together contribute a further
 * κ(−1)^((e−1)/2) for the shorter odd chain e. The A ratios cancel in pairs.
 * Use the full parent mark, including the transported inducing scalar.
 */
export function relativeTripleSign(c: LocalColumn, quadratic: 1 | -1): 1 | -1 {
  if (c.domain.field.qMod12 % 4 === 1) {
    return quadratic;
  }
  for (const [i, { model }] of frame(c.domain).entries()) {
    if (model.complementary.length === 0) {
      continue;
    }
    const odd = triplePartition(model.classLabels[c.columns[i]]).filter((h) => h % 2 !== 0);
    if (odd.length !== 2 || odd[0] === odd[1]) {
      throw new Error('Two active E₇ triples require two distinct odd orthogonal parts');
    }
    if (Math.min(...odd) % 4 === 3) {
      return quadratic;
    }
  }
  return -quadratic as 1 | -1;
}
const matching = new WeakMap<OddE7Domain, readonly (readonly number[])[]>();
// A triple is a Levi with the distinguished half-sum in the weight
// lattice. Only rational geometric positions survive on a mixed class.
function triples(d: OddE7Domain) {
  const known = matching.get(d);
  if (known !== undefined) {
    return known;
  }
  const { W, phi } = d.centralizer;
  const weights = W.simpleroots.map((r) => rowTimes(r, ambient.cartan));
  const result = [];
  for (let i = 0; i < weights.length; i++) {
    for (let j = i + 1; j < weights.length; j++) {
      if (W.cartan[i][j] !== 0) {
        continue;
      }
      for (let k = j + 1; k < weights.length; k++) {
        if (W.cartan[i][k] !== 0 || W.cartan[j][k] !== 0) {
          continue;
        }
        const nodes = [i, j, k];
        if (
          nodes.every((n) => nodes.includes(phi[n])) &&
          weights[i].every((x, l) => (x + weights[j][l] + weights[k][l]) % 2 === 0)
        ) {
          result.push(Object.freeze(nodes));
        }
      }
    }
  }
  matching.set(d, result);
  return result;
}

const cache = new WeakMap<readonly number[], readonly TripleSystem[]>();
/** The relative Green systems with nonempty support at this ordinary mark. */
export function tripleSystems(c: LocalColumn): readonly TripleSystem[] {
  const known = cache.get(c.columns);
  if (known !== undefined) {
    return known;
  }
  const result: TripleSystem[] = [];
  if (c.domain.type !== 'E7') {
    for (const nodes of triples(c.domain)) {
      const green = signedSystem(c.domain, c.columns, nodes);
      if (green !== undefined) {
        result.push({ nodes, green });
      }
    }
  }
  cache.set(c.columns, result);
  return result;
}

/** Half-spin cosets on the exact primitive fourth-order support in §8. */
export function halfSpinSupport(c: LocalColumn): 'lifting' | 'nonlifting' | 'both' | undefined {
  const { type } = c.domain;
  const parts = frame(c.domain);
  if (type === 'A7') {
    const name = parts[0].model.classLabels[c.columns[0]];
    if (name === '8' || name === '44') {
      return 'both';
    }
    return;
  }
  if (type !== 'A3+A3' && type !== 'A1+A3+A3') {
    return;
  }
  for (const [i, f] of parts.entries()) {
    if (f.cycle[0].length === 3 && f.model.classLabels[c.columns[i]] !== '4') {
      return;
    }
  }
  if (parts.length === 1) {
    return 'nonlifting';
  }
  return 'lifting';
}
