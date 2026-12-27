import { characteristicPolynomial } from '../../../../algebra/CharacteristicPolynomial.js';
import { q, LaurentPolynomial as Poly } from '../../../../algebra/LaurentPolynomial.js';
import type { WeylCharacterData } from '../../../green/GreenKernel.js';
import { e6Weyl } from './Weyl.js';

// Common order of the adjoint E6 paper, §2. Degree and first fake
// degree distinguish the characters (Chevie.jl, tbl/weyle6.jl).
// Meinolf Geck, Jean Michel, © 1994–2001 The Chevie Team.
// © 2025 Jean Michel and contributors, see LICENSES/Chevie.jl.txt.
const degree = [
  1, 1, 10, 6, 6, 20, 15, 15, 15, 15, 20, 20, 24, 24, 30, 30, 60, 80, 90, 60, 60, 64, 64, 81, 81,
];
const b = [0, 36, 9, 1, 25, 10, 5, 17, 4, 16, 2, 20, 6, 12, 3, 15, 8, 7, 8, 5, 11, 4, 13, 6, 10];
const a = [0, 36, 7, 1, 25, 7, 3, 15, 3, 15, 2, 20, 6, 12, 3, 15, 7, 7, 7, 5, 11, 4, 13, 6, 10];

type Trace = readonly bigint[];
function oddPart(delta: number) {
  return [2, 6, 8, 12].reduce(
    (p, i) => p.mul(q.pow(i).sub(1)),
    q.pow(5).sub(delta).mul(q.pow(9).sub(delta)),
  );
}

// Exterior powers and the graded regular representation give genuine
// characters. Remove known constituents and accept only norm-one remainders.
// Closure under tensor products yields the 25 irreducibles of W(E6).
function reflectionRing() {
  const { returns, matrix } = e6Weyl();
  const tori = returns.filter((r) => r.face.base.length === 0);
  const torusOrders = tori.map((r) => characteristicPolynomial(matrix(r.index)));
  const classSizes = tori.map((r) => 51840n / BigInt(r.rational.length));
  const regular = torusOrders.map((t) => oddPart(1).divExact(t));
  const exterior = Array.from({ length: 7 }, (_, i) =>
    torusOrders.map((t) => t.coefficient(6 - i) * (-1n) ** BigInt(i)),
  );
  const graded = Array.from({ length: 37 }, (_, i) => regular.map((p) => p.coefficient(i)));
  const characters = reflectionCharacters(51840n, classSizes, degree, b, graded, exterior);
  return { characters, classSizes, torusOrders };
}

/** Recover irreducible traces from genuine characters by subtraction and tensor closure. */
export function reflectionCharacters(
  order: bigint,
  classSizes: Trace,
  degree: readonly number[],
  b: readonly number[],
  graded: readonly Trace[],
  seeds: readonly Trace[],
): readonly Trace[] {
  const irreducibles: Trace[] = [];
  function inner(x: Trace, y: Trace) {
    return x.reduce((s, v, j) => s + v * y[j] * classSizes[j], 0n) / order;
  }
  function decompose(input: Trace) {
    let v = input;
    for (const u of irreducibles) {
      const n = inner(v, u);
      if (n !== 0n) {
        v = v.map((x, i) => x - n * u[i]);
      }
    }
    if (inner(v, v) === 1n) {
      irreducibles.push(v);
    }
  }
  let previous = 0;
  do {
    previous = irreducibles.length;
    for (const v of [...seeds, ...graded]) {
      decompose(v);
    }
    for (const v of irreducibles) {
      for (const u of irreducibles) {
        decompose(v.map((x, i) => x * u[i]));
      }
    }
  } while (previous !== irreducibles.length && irreducibles.length < degree.length);

  // The normalized regular trace is reciprocal to the coinvariant grading.
  const fake = [...graded].reverse();
  const characters = degree.map((d, i) => {
    const row = irreducibles.find(
      (v) => v[0] === BigInt(d) && fake.findIndex((g) => inner(g, v) !== 0n) === b[i],
    );
    if (row === undefined) {
      throw new Error(
        'Incomplete reflection ring at ' + d + ',' + b[i] + ' (' + irreducibles.length + ' traces)',
      );
    }
    return row;
  });
  return characters;
}
let ring: ReturnType<typeof reflectionRing> | undefined;

/** Preferred extensions on tori δw. A torus polynomial identifies one ambient Weyl class. */
export function e6ReflectionData(delta: 1 | -1): WeylCharacterData & {
  readonly torusOrders: readonly Poly[];
  readonly preferredPowers: readonly number[];
} {
  ring ??= reflectionRing();
  const torusOrders = ring.torusOrders.map((t) => {
    if (delta === 1) {
      return t;
    }
    return new Poly(t.coefficients.map((x, i) => x * (-1n) ** BigInt(i)));
  });
  const characters = ring.characters.map((row, i) =>
    row.map((x) => x * BigInt(delta) ** BigInt(a[i])),
  );
  const gradedRegular = torusOrders.map((t) => oddPart(delta).divExact(t));
  return {
    order: 51840n,
    preferredPowers: a,
    classSizes: ring.classSizes,
    torusOrders,
    gradedRegular,
    characters,
  };
}
