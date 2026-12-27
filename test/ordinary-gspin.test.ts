import { expect, it } from 'vitest';
import {
  ordinaryCharacterSelector,
  ordinarySelectionGroups,
  CyclotomicNumber,
  q,
  type OrdinaryPolynomial,
  type OrdinaryCharacterSelector,
} from '../src/index.js';
import { RationalLaurentPolynomial as Poly } from '../src/algebra/RationalLaurentPolynomial.js';
import { addClassCounts } from '../src/unipotent/class-functions/catalogs/projective/ProjectiveTraceCounts.js';
import { turn } from '../src/unipotent/class-functions/selection/Exact.js';

function polynomial(p: OrdinaryPolynomial): Poly {
  let result = new Poly(0);
  for (const t of p.terms) {
    if (t.twicePower % 2 !== 0 || t.coefficient.order !== 1) {
      throw new Error('Expected a rational polynomial');
    }
    const a = turn(t.coefficient.coefficients[0]);
    result = addClassCounts(
      result,
      new Poly(q.pow(t.twicePower / 2).mul(a.numerator), a.denominator),
    );
  }
  return result;
}

function inventory(p: OrdinaryCharacterSelector) {
  return [p.characters, p.classes].map((page) => {
    let count = new Poly(0);
    let mass = new Poly(0);
    let offset: number | null = 0;
    while (offset !== null) {
      const result = page({ offset, limit: 500 });
      for (const f of result.items) {
        const n = polynomial(f.multiplicity);
        count = addClassCounts(count, n);
        if (f.degree) {
          const d = polynomial(f.degree);
          mass = addClassCounts(
            mass,
            new Poly(n.numerator.mul(d.numerator.pow(2)), n.denominator * d.denominator ** 2n),
          );
        }
      }
      offset = result.nextOffset;
    }
    return { count, mass };
  });
}

it('enumerates both covering signs and both Clifford norm cosets with the right generic mass', () => {
  for (const qMod8 of [1, 3, 5, 7] as const) {
    for (const dimension of [3, 4, 5, 6, 8]) {
      for (const form of ['split', 'nonsplit'] as const) {
        if (form === 'nonsplit' && dimension % 2 !== 0) {
          continue;
        }
        const s = ordinaryCharacterSelector({ kind: 'gspin', dimension, form, qMod8 });
        const [rows, classes] = inventory(s);
        const rank = Math.floor(dimension / 2);
        const even = dimension % 2 === 0;
        let order = q.sub(1).mul(q.pow(rank * (rank - Number(even))));
        for (let i = 1; i <= rank - Number(even); i++) {
          order = order.mul(q.pow(2 * i).sub(1));
        }
        if (even) {
          order = order.mul(q.pow(rank).sub(1 - 2 * Number(form === 'nonsplit')));
        }
        expect(rows.mass.equals(order), [dimension, form, qMod8, 'mass'].join()).toBe(true);
        expect(rows.count.equals(classes.count), [dimension, form, qMod8, 'count'].join()).toBe(
          true,
        );
        if (dimension === 3) {
          expect(rows.count.equals(q.pow(2).sub(1))).toBe(true);
        }
      }
    }
  }
}, 60000);

it('evaluates all four GL2 principal-series powers on a nonsquare diagonal and its scalar translates', () => {
  const s = ordinaryCharacterSelector({ kind: 'gspin', dimension: 3, form: 'split', qMod8: 5 });
  const classes = s.classes({ limit: 100 }).items;
  const rows = s.characters({ limit: 100 }).items;
  const c = classes.find(
    (f) =>
      f.domain.kind === 'four-sets' &&
      f.domain.orderFour &&
      f.domain.generalSpin?.kind === 'scalar' &&
      f.domain.generalSpin.normParity === 1,
  )!;
  const r = rows.find(
    (f) =>
      f.domain.kind === 'four-sets' &&
      f.domain.multiplier === 1 &&
      f.degree &&
      polynomial(f.degree).equals(q.add(1)) &&
      s.multiplicity(f.id, 5) !== '0',
  )!;
  const pair = { characterId: r.id, classId: c.id };
  expect(s.multiplicity(c.id, 5)).toBe('4');
  expect(polynomial(c.centralizerOrder!).equals(q.sub(1).pow(2))).toBe(true);
  expect(polynomial(r.degree!).equals(q.add(1))).toBe(true);
  const value = s.expression(pair).value;
  if (value.kind !== 'generic') {
    throw new Error('Expected ordinary terms');
  }
  expect(value.terms.items).toHaveLength(2);
  for (const { coefficient, phase } of value.terms.items) {
    expect(polynomial(coefficient).equals(q.pow(0))).toBe(true);
    if (phase.kind !== 'spin') {
      throw new Error('Expected full GSpin phase');
    }
    const scalar = phase.powers.filter(
      (p) => p.argument.kind === 'eigenvalue' && p.argument.name === 't',
    );
    expect(scalar.map((p) => [p.coordinate, polynomial(p.exponent).toString()])).toContainEqual([
      r.inputs.length - 1,
      '2',
    ]);
  }
  // μ=1, x=1/4. A=t+x/2, B=t-x/2 in turns, with diagonal (i,1) at j=0.
  for (let a = 0; a < 4; a++) {
    for (let j = 0; j < 4; j++) {
      const character = Array<number>(r.inputs.length - 1).fill(0);
      const v = s.specialize(pair, {
        fieldSize: 5,
        character: [...character, a],
        classCoordinates: [j],
      });
      const expected = CyclotomicNumber.rootOfUnity(4, (2 * a + 1) * j + a).mul(
        CyclotomicNumber.rootOfUnity(4, 1).add(1),
      );
      expect(v.a).toEqual(expected.toJSON());
    }
  }
  expect(() =>
    s.specialize(pair, { fieldSize: 5, character: [0, 4], classCoordinates: [0] }),
  ).toThrow(/twist/);
  expect(() =>
    s.specialize(pair, { fieldSize: 5, character: [0, 0], classCoordinates: [4] }),
  ).toThrow(/scalar/);
});

it('uses the shortened norm period and fuses opposite lifts exactly on the simultaneous odd-chain locus', () => {
  const s = ordinaryCharacterSelector({ kind: 'gspin', dimension: 3, form: 'split', qMod8: 5 });
  const r = s
    .characters()
    .items.find(
      (f) =>
        f.domain.kind === 'four-sets' &&
        f.domain.generalSpin?.kind === 'twist' &&
        f.domain.generalSpin.index === 2,
    )!;
  const c = s
    .classes()
    .items.find(
      (f) =>
        f.domain.kind === 'four-sets' &&
        f.domain.generalSpin?.kind === 'scalar' &&
        f.domain.generalSpin.index === 2,
    )!;
  expect(s.multiplicity(r.id, 5)).toBe('2');
  expect(s.multiplicity(c.id, 5)).toBe('2');
  expect(ordinarySelectionGroups().some((x) => x.group.kind === 'gspin')).toBe(true);
});

it('uses the unique scalar square root on both characteristic-two isogeny frames', () => {
  for (const [dimension, form] of [
    [3, 'split'],
    [4, 'split'],
    [4, 'nonsplit'],
    [5, 'split'],
    [6, 'nonsplit'],
  ] as const) {
    const s = ordinaryCharacterSelector({ kind: 'gspin', dimension, form, characteristic: 2 });
    const [r, c] = inventory(s);
    expect(r.count.equals(c.count)).toBe(true);
    const rank = Math.floor(dimension / 2);
    let order = q.sub(1).mul(q.pow(rank * (rank - Number(dimension % 2 === 0))));
    for (let i = 1; i <= rank - Number(dimension % 2 === 0); i++) {
      order = order.mul(q.pow(2 * i).sub(1));
    }
    if (dimension % 2 === 0) {
      order = order.mul(q.pow(rank).sub(1 - 2 * Number(form === 'nonsplit')));
    }
    expect(r.mass.equals(order)).toBe(true);
  }
});
