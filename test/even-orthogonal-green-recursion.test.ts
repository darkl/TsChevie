import { expect, it } from 'vitest';
import { signedCharacterData } from '../src/unipotent/classical/characters/SignedCharacters.js';
import {
  evenOrthogonalOuterCharacterExpression as outer,
  q,
  RationalLaurentPolynomial,
  rootdatum,
  unipotentCharacters,
  symbolicConstant,
  symbolicElement,
  type EvenFieldOrthogonalOuterClass,
} from '../src/index.js';

type Form = 'split' | 'nonsplit';
const forms = ['split', 'nonsplit'] as const;
const one = symbolicConstant(1);
const symmetry = { kind: 'even-field', cycles: [], fixed: 'reflection' } as const;
function group(n: number, form: Form) {
  return form === 'split' ? rootdatum('so', 2 * n) : rootdatum('so-', 2 * n);
}
function withPlane(r: number, plane: Form, form: Form): EvenFieldOrthogonalOuterClass {
  return {
    ...symmetry,
    fixed: [
      { kind: 'cyclic', length: 2 * r, form: plane === form ? 'split' : 'nonsplit' },
      { kind: 'paired', length: 1, form: plane },
    ],
  };
}

function regularDual(form: Form, ...signed: number[]) {
  const negative = signed.filter((x) => x < 0).length;
  return {
    characteristic: 2,
    factors: signed.map((x, i) => ({
      degree: Math.abs(x),
      sign: x < 0 ? (-1 as const) : (1 as const),
      partition: [1],
      character: 'xi' + i,
    })),
    residual: {
      rank: 1,
      characterIndex: 0,
      form:
        (form === 'split') === (negative % 2 === 0) ? ('split' as const) : ('nonsplit' as const),
    },
  } as const;
}

it('counts stable singular spaces for a positive full cycle in either ambient form', () => {
  for (const form of forms)
    for (const plane of forms)
      for (const r of [3, 4, 5, 7]) {
        const f = outer(group(r + 1, form), regularDual(form, r), withPlane(r, plane, form), 1);
        // Graphs of prescribed norm and the spaces containing an isotropic
        // plane line have respective GL Green weights 1 and 1-q.
        const tau = plane === 'split' ? 1 : -1;
        const expected = q.sub(tau).add(
          q
            .neg()
            .add(1)
            .mul(1 + tau),
        );
        expect(f.terms.map((t) => t.theta.argument)).toEqual([[one.expression]]);
        expect(f.terms[0].coefficient.equals(expected.mul((-1) ** (r - 1)))).toBe(true);
      }
});

it('keeps the rank-one quotient and both rational plane signs in positive descent', () => {
  for (const form of forms)
    for (const plane of forms) {
      const p = withPlane(3, plane, form),
        G = group(4, form);
      for (const [types, expected] of [
        [[2, -1], q.neg().add(1)],
        [[1, -2], q.add(1)],
        [[1, 1, -1], q.mul(plane === 'split' ? 3 : -1).add(1)],
      ] as const) {
        const f = outer(G, regularDual(form, ...types), p, 1);
        const sign = (-1) ** (3 - types.filter((x) => x > 0).length);
        expect(f.terms[0].coefficient.equals(expected.mul(sign))).toBe(true);
      }
    }
});

it('certifies the elliptic traces at both rational (6,1,1) labels', () => {
  for (const form of forms)
    for (const plane of forms) {
      const G = group(4, form),
        p = withPlane(3, plane, form);
      // Sign of ordinary induction is negative on each elliptic torus.
      for (const [types, c] of [
        [[-3], plane === 'split' ? 1 : -1],
        [[-2, -1], 1],
        [[-1, -1, -1], plane === 'split' ? 1 : 5],
      ] as const) {
        const f = outer(G, regularDual(form, ...types), p, 1);
        expect(f.terms[0].coefficient.equals(q.mul(c).sub(1))).toBe(true);
      }
    }
});

function cuspidal() {
  const G = group(4, 'split');
  const characterIndex = unipotentCharacters(G).characters.findIndex((c) => c.name === 'D4');
  expect(characterIndex).toBeGreaterThanOrEqual(0);
  return { rank: 4, form: 'split', characterIndex } as const;
}

it('orders the cuspidal extension by the symmetry degree and checks the elliptic coefficient separately', () => {
  const G = group(4, 'split');
  const row = { characteristic: 2, factors: [], residual: cuspidal() } as const;
  const z = symbolicElement('z', { fieldDegree: 6, norm: one, normToDegree: 3 });
  for (const extension of [1, -1] as const) {
    const f = outer(G, row, symmetry, extension);
    const degree = new RationalLaurentPolynomial(
      q.pow(2).mul(q.sub(1).pow(2)).mul(q.pow(3).sub(1)).mul(extension),
      2,
    );
    expect(degree.equals(f.terms[0].coefficient)).toBe(true);
    // A single marked elliptic orbit has six phases, canceling z_w=6.
    const p = {
      ...symmetry,
      cycles: [{ length: 3, sign: -1, multiplicity: 1, element: z }],
    } as const;
    expect(outer(G, row, p, extension).terms[0].coefficient.equals(-extension)).toBe(true);
    for (const plane of forms)
      expect(outer(G, row, withPlane(3, plane, 'split'), extension).terms).toEqual([]);
  }
});

it('induces the ordered cuspidal residual through a marked free factor', () => {
  const row = {
    characteristic: 2,
    residual: cuspidal(),
    factors: [{ degree: 1, sign: 1, partition: [1], character: 'xi' }],
  } as const;
  const x = symbolicElement('x', { fieldDegree: 1 });
  const p = { ...symmetry, cycles: [{ length: 1, sign: 1, multiplicity: 1, element: x }] } as const;
  const f = outer(group(5, 'split'), row, p, 1);
  // The residual vanishes on a positive slot. Only the two eigenlines survive.
  expect(f.terms.map((t) => t.theta.argument)).toEqual([
    [x.expression],
    [{ kind: 'power', value: x.expression, exponent: -1 }],
  ]);
  const degree = new RationalLaurentPolynomial(
    q.pow(2).mul(q.sub(1).pow(2)).mul(q.pow(3).sub(1)),
    2,
  );
  for (const t of f.terms) expect(degree.equals(t.coefficient)).toBe(true);
});

it('descends past folded rank three in both Witt forms', () => {
  for (const form of forms) {
    const G = group(6, form);
    const split = withPlane(5, 'split', form);
    const nonsplit = withPlane(5, 'nonsplit', form);
    // All-negative, no marked positive singleton, induction sign -1.
    expect(outer(G, regularDual(form, -5), split, 1).terms[0].coefficient.equals(q.sub(1))).toBe(
      true,
    );
    // Removing the positive 2-cycle leaves the elliptic 3-cycle.
    const row = regularDual(form, 2, -3);
    expect(outer(G, row, nonsplit, 1).terms[0].coefficient.equals(q.add(1))).toBe(true);
    const f = outer(G, regularDual(form, -5), nonsplit, 1);
    expect(f.terms[0].coefficient.equals(q.add(1).neg())).toBe(true);
    expect(f.specialize({ fieldSize: 2, eigenvalues: {}, character: [1] }).value.equals(-3)).toBe(
      true,
    );
  }
});

it('uses a single unitary factor for repeated negatives even over the two-element field', () => {
  // There is just one reciprocal orbit of order three. Vary the U4 row,
  // so four independent negative singleton characters are unnecessary.
  for (const form of forms) {
    const G = group(5, form);
    const cls = withPlane(4, 'nonsplit', form);
    for (const [partition, value] of [
      [[4], q.neg().add(1)],
      [[3, 1], q.mul(2)],
      [[1, 1, 1, 1], q.mul(0)],
    ] as const) {
      const row = {
        characteristic: 2,
        factors: [{ degree: 1, sign: -1, partition, character: 'xi' }],
        residual: { rank: 1, form, characterIndex: 0 },
      } as const;
      const f = outer(G, row, cls, 1);
      // On S4 average 1+q-2q*fix against 1, 1-fix and sign.
      if (value.isZero) {
        expect(f.terms).toEqual([]);
      } else {
        expect(f.terms.map((t) => t.theta.argument)).toEqual([[one.expression]]);
        expect(f.terms[0].coefficient.equals(value)).toBe(true);
      }
      expect(
        f
          .specialize({ fieldSize: 2, eigenvalues: {}, character: [1] })
          .value.equals(value.evaluate(2).toBigInt()),
      ).toBe(true);
    }
  }
});

function shortPair(r: number, pair: Form, form: Form): EvenFieldOrthogonalOuterClass {
  return {
    ...symmetry,
    fixed: [
      { kind: 'cyclic', length: 2, form: pair },
      { kind: 'cyclic', length: 2 * r - 2, form: pair === form ? 'split' : 'nonsplit' },
      { kind: 'cyclic', length: 2, form: 'split' },
    ],
  };
}

it('recovers every signed type on a four-chain and two symmetries', () => {
  // The first five values follow by line descent, the last five by
  // orthogonality to the saturated columns and the line moments.
  for (const form of forms) {
    const G = group(4, form);
    for (const [signed, linear, quadratic] of [
      [[1, 1, 1], 3, 3],
      [[1, 1, -1], 1, -1],
      [[1, -1, -1], -1, -1],
      [[1, 2], 1, 1],
      [[1, -2], 1, -1],
      [[3], 0, 0],
      [[2, -1], -1, 1],
      [[-3], 0, 0],
      [[-2, -1], -1, -1],
      [[-1, -1, -1], -3, 3],
    ] as const) {
      const row = regularDual(form, ...signed);
      const sign = (-1) ** (3 - signed.filter((x) => x > 0).length);
      const raw = q.pow(2).mul(quadratic).add(q.mul(linear)).add(1);
      for (const pair of forms) {
        const f = outer(G, row, shortPair(3, pair, form), 1);
        expect(f.terms.map((t) => t.theta.argument)).toEqual([signed.map(() => one.expression)]);
        expect(f.terms[0].coefficient.equals(raw.mul(sign))).toBe(true);
      }
    }
  }
});

it('transports the short Witt sign down the long chain in both ambient forms', () => {
  for (const form of forms)
    for (const pair of forms)
      for (const r of [4, 5, 7]) {
        const G = group(r + 1, form);
        const cls = shortPair(r, pair, form);
        const row = regularDual(form, ...Array<number>(r - 3).fill(1), -3);
        // Each long-chain shortening also contributes q plane quotients
        // on the remaining singletons and elliptic triple.
        let raw = q.mul(0).add(1);
        for (let j = 0; j < r - 3; j++)
          raw = raw.add(q.mul(q.mul(pair === 'split' ? 2 * j - 1 : 1).add(1)));
        expect(outer(G, row, cls, 1).terms[0].coefficient.equals(raw.neg())).toBe(true);
      }
});

it('gets the full positive cycle by counting the three possible intersection dimensions', () => {
  for (const form of forms)
    for (const pair of forms)
      for (const r of [3, 4, 6, 8]) {
        const tau = pair === 'split' ? 1 : -1;
        const count = q.pow(2).add(
          q
            .sub(tau)
            .add(1 + tau)
            .mul(q.neg().add(1)),
        );
        expect(count.equals(1)).toBe(true);
        const f = outer(group(r + 1, form), regularDual(form, r), shortPair(r, pair, form), 1);
        expect(f.terms[0].coefficient.equals(count.mul((-1) ** (r - 1)))).toBe(true);
      }
});

it('separates the elliptic columns by the rational type of the shorter summands', () => {
  // No positive cycles to descend. At folded rank four the two
  // centralizer bounds and the nonsplit torus congruences separate
  // the two signs, even at the same ambient sign and Jordan partition.
  for (const form of forms)
    for (const pair of forms) {
      const tau = pair === 'split' ? 1 : -1;
      for (const [signed, linear, quadratic] of [
        [[-4], 0, 0],
        [[-3, -1], -1, -tau],
        [[-2, -2], 0, -2 + 2 * tau],
        [[-2, -1, -1], -2, 0],
        [[-1, -1, -1, -1], -4, 6 + 2 * tau],
        [[-5, -2, -1], -1, -1],
      ] as const) {
        const rank = -signed.reduce<number>((sum, x) => sum + x, 0);
        const cls = shortPair(rank, pair, form);
        const f = outer(group(rank + 1, form), regularDual(form, ...signed), cls, 1);
        const expected = q.pow(2).mul(quadratic).add(q.mul(linear)).add(1);
        expect(f.terms[0].coefficient.equals(expected)).toBe(true);
        if (signed[0] === -3) {
          // The primitive order-nine and order-three characters are disjoint.
          const value = f.specialize({ fieldSize: 2, eigenvalues: {}, character: [1, 1] });
          expect(value.value.equals(-1 - 4 * tau)).toBe(true);
        }
      }
    }
});

it('descends a positive double through a short chain collision and a longer chain', () => {
  for (const form of forms)
    for (const pair of forms)
      for (const r of [4, 6]) {
        const tau = pair === 'split' ? 1 : -1;
        // On (+2,−(r−2)) the two singular-plane families leave
        // a net addition of (1+tau)q² to the shortened elliptic value.
        const residual =
          r === 4
            ? q
                .pow(2)
                .mul(tau - 1)
                .add(1)
            : q.mul(0).add(1);
        const raw = residual.add(q.pow(2).mul(1 + tau));
        const row = regularDual(form, 2, 2 - r);
        const f = outer(group(r + 1, form), row, shortPair(r, pair, form), 1);
        expect(f.terms[0].coefficient.equals(raw.neg())).toBe(true);
      }
});

function withPairedChains(r: number, form: Form): EvenFieldOrthogonalOuterClass {
  return {
    ...symmetry,
    fixed: [
      { kind: 'paired', length: 2, form: 'split' },
      { kind: 'cyclic', length: 2 * r - 2, form },
    ],
  };
}

it('agrees with the five rank-two averages when all three chains have length two', () => {
  const positive = q.add(1);
  const negative = q.neg().add(1);
  for (const form of forms) {
    const G = group(3, form);
    for (const [signed, raw] of [
      [[1, 1], positive.pow(2)],
      [[1, -1], positive.mul(negative)],
      [[-1, -1], negative.pow(2)],
      [[2], q.pow(2).add(1)],
      [[-2], positive.mul(negative)],
    ] as const) {
      const f = outer(G, regularDual(form, ...signed), withPairedChains(2, form), 1);
      const sign = (-1) ** signed.filter((x) => x > 0).length;
      expect(f.terms[0].coefficient.equals(raw.mul(sign))).toBe(true);
    }
  }
});

it('distinguishes W(2) from two symmetries on the same natural partition', () => {
  // Intersection of dimension one gives (q+1)(q-1) two-block spaces.
  // Dimension two adds q+1 two-block spaces and a single three-block space.
  const two = q.add(1).mul(q.sub(1)).add(q.add(1));
  const expected = q
    .neg()
    .add(1)
    .mul(two.add(1).sub(q.pow(2)));
  expect(expected.equals(q.pow(2).neg().add(1))).toBe(true);
  for (const form of forms)
    for (const r of [3, 4, 6, 8]) {
      const G = group(r + 1, form);
      const row = regularDual(form, r);
      const f = outer(G, row, withPairedChains(r, form), 1);
      const g = outer(G, row, shortPair(r, 'split', form), 1);
      const sign = (-1) ** (r - 1);
      expect(f.terms.map((t) => t.theta.argument)).toEqual([[one.expression]]);
      expect(f.terms[0].coefficient.equals(expected.mul(sign))).toBe(true);
      expect(g.terms[0].coefficient.equals(sign)).toBe(true);
    }
});

it('descends lines and planes with a paired W(2) in either Witt form', () => {
  for (const form of forms)
    for (const r of [4, 5, 7]) {
      const G = group(r + 1, form);
      const cls = withPairedChains(r, form);
      // The bottom line shortens the chain. Every other line leaves a split plane.
      const residual = q.pow(2).neg().add(1);
      const line = residual.add(q.mul(q.add(1)).mul(q.neg().add(1)));
      const plane = residual.add(q.pow(2).mul(2));
      const sign = (-1) ** (r - 1);
      expect(
        outer(G, regularDual(form, 1, 1 - r), cls, 1).terms[0].coefficient.equals(line.mul(sign)),
      ).toBe(true);
      expect(
        outer(G, regularDual(form, 2, 2 - r), cls, 1).terms[0].coefficient.equals(plane.mul(sign)),
      ).toBe(true);
    }
});

it('determines the elliptic traces with a paired W(2), including the cubic term', () => {
  for (const form of forms)
    for (const [signed, linear, quadratic, cubic] of [
      [[-3], 0, -1, 0],
      [[-2, -1], -1, -1, 1],
      [[-1, -1, -1], -3, 5, -3],
      [[-3, -1], -1, -1, 1],
      [[-3, -1, -1], -2, 1, 0],
      [[-5, -2, -1], -1, -1, 1],
    ] as const) {
      const r = -signed.reduce<number>((sum, x) => sum + x, 0);
      const f = outer(
        group(r + 1, form),
        regularDual(form, ...signed),
        withPairedChains(r, form),
        1,
      );
      const raw = q.pow(3).mul(cubic).add(q.pow(2).mul(quadratic)).add(q.mul(linear)).add(1);
      expect(f.terms[0].coefficient.equals(raw.mul((-1) ** r))).toBe(true);
      if (r === 4) {
        const v = f.specialize({ fieldSize: 2, eigenvalues: {}, character: [1, 1] });
        expect(v.value.equals(3)).toBe(true);
      }
    }
});

it('attains the SO centralizer bound over all signed types with a longer cyclic block', () => {
  for (const r of [3, 4, 5]) {
    const W = signedCharacterData(r);
    const G = group(r + 1, 'split');
    const cls = withPairedChains(r, 'split');
    let norm = q.mul(0);
    for (const [i, [positive, negative]] of W.partitions.entries()) {
      const signed = [...positive, ...negative.map((x) => -x)];
      const f = outer(G, regularDual('split', ...signed), cls, 1);
      const value = f.terms[0].coefficient;
      const numerator = 'denominator' in value ? value.numerator : value;
      expect(value.equals(numerator)).toBe(true);
      // The ordinary induction sign disappears on squaring.
      const torus = signed.reduce((t, j) => t.mul(q.pow(Math.abs(j)).sub(Math.sign(j))), q.pow(0));
      norm = norm.add(torus.mul(numerator.pow(2)).mul(W.classSizes[i]));
    }
    expect(
      norm.equals(
        q
          .pow(r + 4)
          .mul(q.pow(2).sub(1))
          .mul(W.order),
      ),
    ).toBe(true);
  }
});

it('combines the three elliptic traces with the ordered split D4 cuspidal weights', () => {
  const row = { characteristic: 2, factors: [], residual: cuspidal() } as const;
  for (const extension of [1, -1] as const) {
    const f = outer(group(4, 'split'), row, withPairedChains(3, 'split'), extension);
    // Weights -4/48, 2/8 and -1/6 on the three negative partitions.
    const expected = new RationalLaurentPolynomial(q.pow(2).mul(q.sub(1)).mul(extension), 2);
    expect(expected.equals(f.terms[0].coefficient)).toBe(true);
  }
});
