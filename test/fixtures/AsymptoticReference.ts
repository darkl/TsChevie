// Reference arithmetic from previously exported pinned Julia fixtures.
// Uses their literal C-prime regular actions and T products, not the TS KL engine.
import assert from 'node:assert/strict';
import { Coxeter, longestperm, type Word } from '../../src/coxeter/Coxeter.js';
import { MultivariateLaurentPolynomial as P } from '../../src/algebra/MultivariateLaurentPolynomial.js';
import { Rational } from '../../src/algebra/Rational.js';
import { readFixture } from './FixtureIO.ts';
import { verifyKLInventory } from './verify-hecke-kl-basis.ts';
import { verifyCellsInventory } from './verify-hecke-cells.ts';

type Polynomial = readonly (readonly [readonly number[], string])[];
type Vector = Map<number, P>;
const kl = readFixture(
  'hecke-kl-basis.json',
  new URL('./oracles/hecke-kl-basis.json', import.meta.url),
);
const cell = readFixture(
  'hecke-cells.json',
  new URL('./oracles/hecke-cells.json', import.meta.url),
);
const standard = readFixture(
  'hecke-standard-basis.json',
  new URL('./oracles/hecke-standard-basis.json', import.meta.url),
);
verifyKLInventory(kl);
verifyCellsInventory(cell);
function polynomial(terms: Polynomial, scale: number = 1): P {
  return new P(
    terms.map(([powers, c]) => {
      const [n, d = '1'] = c.split('/');
      return {
        powers: [['v', scale * powers.reduce((a, b) => a + b, 0)]],
        coefficient: new Rational(BigInt(n), BigInt(d)),
      };
    }),
  );
}
function add(target: Vector, index: number, value: P): void {
  const next = value.add(target.get(index) ?? 0);
  if (next.isZero) {
    target.delete(index);
  } else {
    target.set(index, next);
  }
}
/** All coefficients are derived by independent regular matrices and the actual
 * pinned Alvis formula (KL.jl:1190-1204), including its inverse output label. */
export function asymptoticReference(name: 'A2' | 'A3' | 'G2') {
  const k = kl.cases.find((c) => c.name === name + '-equal-standard');
  const actions = cell.cases.find((c) => c.name === name + '-equal');
  const t = standard.cases.find((c) => c.name === name + (name === 'G2' ? '-unequal' : '-equal'));
  assert(k !== undefined && actions !== undefined && t !== undefined && t.completeProducts);
  assert.deepEqual(k.basisWords, actions.basisWords);
  assert.deepEqual(k.basisWords, t.basisWords);
  const W = new Coxeter(k.cartan),
    words = k.basisWords,
    n = words.length,
    v = P.variable('v');
  const positions = new Map(words.map((w, i) => [W.wordtoperm(w).join(','), i]));
  function position(word: Word): number {
    const i = positions.get(W.wordtoperm(word).join(','));
    assert(i !== undefined);
    return i;
  }
  const actionRows = actions.leftActions;
  const cp = k.cprime.map((terms) => new Map(terms.map(([i, c]) => [i, polynomial(c)])));
  function generator(s: number, vector: Vector): Vector {
    const result: Vector = new Map();
    for (const [j, c] of vector) {
      add(result, j, c.neg());
      for (const [i, p] of actionRows[j][s]) {
        add(result, i, polynomial(p).mul(v).mul(c));
      }
    }
    return result;
  }
  const a = Array<number>(n).fill(0);
  for (let x = 0; x < n; x++) {
    for (let y = 0; y < n; y++) {
      const result: Vector = new Map();
      for (const [u, c] of cp[x]) {
        let vector: Vector = new Map([[y, P.of(1)]]);
        const word = words[u];
        for (let s = word.length - 1; s >= 0; s--) {
          vector = generator(word[s], vector);
        }
        for (const [z, p] of vector) {
          add(result, z, p.mul(c));
        }
      }
      for (const [z, p] of result) {
        for (const term of p.terms) {
          a[z] = Math.max(a[z], term.powers[0]?.[1] ?? 0);
        }
      }
    }
  }
  const w0 = W.permtoword(longestperm(W));
  const inverse = words.map((w) => position([...w].reverse()));
  const complements = words.map((w) => position([...w0, ...w]));
  const cpComplements = inverse.map((i) => cp[complements[i]]);
  const tProducts = new Map(
    t.products.map((p) => [
      p.left + ',' + p.right,
      new Map(p.terms.map(([i, c]) => [i, polynomial(c, 2)])),
    ]),
  );
  function alvis(x: number, y: number): readonly (readonly [number, bigint])[] {
    const product = tProducts.get(x + ',' + y);
    assert(product !== undefined);
    const terms: (readonly [number, bigint])[] = [];
    for (let z = 0; z < n; z++) {
      let s = P.of(0);
      for (const [p, c] of product) {
        let value = c.mul(cpComplements[z].get(complements[p]) ?? 0);
        if ((words[z].length + words[p].length) % 2 !== 0) {
          value = value.neg();
        }
        s = s.add(value);
      }
      const exponent = a[z] + words[x].length + words[y].length - W.N;
      const coefficient = s.coefficient([['v', exponent]]).toBigInt();
      if (coefficient !== 0n) {
        terms.push([inverse[z], coefficient]);
      }
    }
    return terms.sort(([a], [b]) => a - b);
  }
  return { W, words, a, position, alvis, sourceRevision: kl.source.revision };
}
