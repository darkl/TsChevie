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

it('derives regular embedding degrees, both cosets and the two D2 isomorphism counts', () => {
  for (const qMod8 of [1, 3, 5, 7] as const) {
    for (const dimension of [4, 6, 8]) {
      for (const form of ['split', 'nonsplit'] as const) {
        const sign = 1 - 2 * Number(form === 'nonsplit');
        const s = ordinaryCharacterSelector({ kind: 'regular-spin', dimension, form, qMod8 });
        const [r, c] = inventory(s);
        const n = dimension / 2;
        let order = q
          .sub(1)
          .mul(q.sub(sign))
          .mul(q.pow(n * (n - 1)))
          .mul(q.pow(n).sub(sign));
        for (let i = 1; i < n; i++) {
          order = order.mul(q.pow(2 * i).sub(1));
        }
        const key = [qMod8, dimension, form].join(' ');
        expect(r.mass.equals(order), key + ' mass').toBe(true);
        expect(r.count.equals(c.count), key + ' ' + r.count + ' vs ' + c.count).toBe(true);
        if (dimension === 4) {
          // GL₂ × GL₂, or Res_(q²/q) GL₂.
          expect(r.count.equals(q.pow(2).sub(1).mul(q.pow(2).sub(sign))), key).toBe(true);
        }
      }
    }
  }
}, 60000);

// Geck §3.8(b), Prop. 3.9 and the negative cohook from D₅.
// The sixth-power fixed-point count in even-so-ordinary-values
// orders CTblLib O10+(2) columns 75,74 independently of these rows.
it('retains the twisted D₄ sign and orbit bounds under both central embeddings at two', () => {
  const symbols = ['0,1,2,4|', '0,1,2,3,4|1'];
  for (const [d, target] of (
    [{ kind: 'spin' }, { kind: 'gspin' }, { kind: 'regular-spin' }] as const
  ).entries()) {
    const p = ordinaryCharacterSelector({
      ...target,
      dimension: 10,
      form: 'split',
      characteristic: 2,
    });
    const rows = p
      .characters({ limit: 1200 })
      .items.filter(
        (r) =>
          r.inputs.length === d &&
          r.marks.some((m) => m.kind === 'symbol' && symbols.includes(m.positive.join('|'))),
      );
    const columns = p
      .classes({ limit: 1800 })
      .items.filter(
        (c) =>
          c.domain.kind === 'orthogonal-class' &&
          c.domain.plusOne?.rank === 4 &&
          c.domain.plusOne.label.startsWith('62(') &&
          c.domain.slots.length === 1,
      );
    expect(rows).toHaveLength(2);
    expect(columns).toHaveLength(4);
    for (const c of columns) {
      if (c.domain.kind !== 'orthogonal-class' || !c.domain.plusOne) {
        throw new Error('Missing fixed space');
      }
      const { form, label } = c.domain.plusOne;
      const [capacity] = c.capacities;
      expect(capacity.required).toBe(1);
      if (form === 'split') {
        expect(polynomial(capacity.available).equals(new Poly(q.sub(2), 2n))).toBe(true);
        expect(p.multiplicity(c.id, 2)).toBe('0');
        expect(p.multiplicity(c.id, 4)).toBe(String(3 ** d));
        continue;
      }
      expect(polynomial(capacity.available).equals(new Poly(q, 2n))).toBe(true);
      expect(p.multiplicity(c.id, 2)).toBe('1');
      expect(p.multiplicity(c.id, 4)).toBe(String(2 * 3 ** d));
      for (const [i, r] of rows.entries()) {
        expect(
          r.marks.some((m) => m.kind === 'symbol' && m.positive.join('|') === symbols[i]),
        ).toBe(true);
        const pair = { characterId: r.id, classId: c.id };
        const { value } = p.expression(pair);
        if (value.kind !== 'generic') {
          throw new Error('Expected a fixed characteristic');
        }
        const sign = (-1) ** (i + Number(label === '62(11)'));
        expect(value.terms.items).toHaveLength(1);
        expect(
          polynomial(value.terms.items[0].coefficient).equals(new Poly(q.pow(2).mul(sign), 2n)),
        ).toBe(true);
        for (const fieldSize of [2, 4]) {
          const scalar = Number(fieldSize === 4);
          const eigenvalues: Record<string, string> = { x1: '1/' + String(fieldSize + 1) };
          const character: number[] = [],
            classCoordinates: number[] = [];
          let exponent = 0;
          if (target.kind === 'gspin') {
            eigenvalues.mu = scalar + '/3';
            character.push(scalar);
            exponent = 2 * scalar;
          } else if (target.kind === 'regular-spin') {
            character.push(scalar, 0);
            classCoordinates.push(scalar, 0);
            exponent = scalar;
          }
          const expected = CyclotomicNumber.rootOfUnity(3, exponent).mul(
            (sign * fieldSize ** 2) / 2,
          );
          const v = p.specialize(pair, { fieldSize, character, classCoordinates, eigenvalues });
          expect(v.a).toEqual(expected.toJSON());
        }
      }
    }
  }
}, 15000);

it('retains the triangular graph action on both central coordinates at two', () => {
  for (const form of ['split', 'nonsplit'] as const) {
    const s = ordinaryCharacterSelector({
      kind: 'regular-spin',
      dimension: 4,
      form,
      characteristic: 2,
    });
    const [rows, classes] = inventory(s);

    expect(rows.count.equals(classes.count)).toBe(true);
    expect(
      rows.count.equals(
        q
          .pow(2)
          .sub(1)
          .mul(q.pow(2).sub(1 - 2 * Number(form === 'nonsplit'))),
      ),
    ).toBe(true);
    const r = s
      .characters({ limit: 100 })
      .items.find((f) => f.degree && polynomial(f.degree).equals(1) && f.inputs.length === 2)!;
    const c = s.classes({ limit: 500 }).items.find((f) => f.inputs.length === 2)!;
    const pair = { characterId: r.id, classId: c.id };
    const phase = s.expression(pair).central!;
    if (form === 'nonsplit') {
      expect(polynomial(phase.denominator).equals(q.pow(2).sub(1))).toBe(true);
      expect(polynomial(phase.numerator[0][1]).equals(q.neg())).toBe(true);
      expect(
        s.specialize(pair, { fieldSize: 4, character: [1, 0], classCoordinates: [0, 1] }).a,
      ).toEqual(CyclotomicNumber.rootOfUnity(15, -4).toJSON());
    }
  }
});

it('derives the induction subgroup, both constituents and the full second-centre phase', () => {
  const s = ordinaryCharacterSelector({
    kind: 'regular-spin',
    dimension: 4,
    form: 'split',
    qMod8: 3,
  });
  const rows = s.characters({ limit: 100 }).items;
  const cols = s.classes({ limit: 500 }).items;
  const outer = cols.find(
    (f) =>
      f.domain.kind === 'four-sets' &&
      f.domain.regularSpin?.kind === 'outer' &&
      f.domain.regularSpin.fixed !== undefined,
  )!;
  const identity = cols.find((f) =>
    f.marks.some(
      (b) => b.kind === 'cayley' && b.eigenvalue === 1 && b.partition.join() === '1,1,1,1',
    ),
  )!;
  for (const r of rows.filter(
    (f) =>
      f.domain.kind === 'four-sets' &&
      f.domain.regularSpin?.kind === 'character' &&
      f.domain.regularSpin.route === 'induced' &&
      f.inputs.length === 2,
  )) {
    expect(r.marks).toHaveLength(2);
    const pair = { characterId: r.id, classId: outer.id };
    const point = { fieldSize: 3, character: [0, 0], classCoordinates: [0, 0] };
    expect(s.expression(pair).value).toEqual({
      kind: 'generic',
      terms: { items: [], nextOffset: null },
    });
    expect(s.specialize(pair, point).a).toEqual(CyclotomicNumber.of(0).toJSON());
    expect(() => s.specialize(pair, { ...point, character: [0, 1] })).toThrow(/second-centre/);
    expect(s.specialize({ ...pair, classId: identity.id }, point).a).toEqual(
      CyclotomicNumber.of(polynomial(r.degree!).evaluate(3).toBigInt()).toJSON(),
    );
  }
  const one = rows.find(
    (f) => f.degree && polynomial(f.degree).equals(1) && f.inputs.length === 2,
  )!;
  const pair = { characterId: one.id, classId: outer.id };
  const central = s.expression(pair).central!;
  expect(polynomial(central.denominator).equals(q.sub(1).pow(2).mul(4))).toBe(true);
  expect(polynomial(central.numerator[1][1]).equals(q.sub(1).mul(8))).toBe(true);
  expect(
    s.specialize(pair, { fieldSize: 3, character: [0, 1], classCoordinates: [0, 0] }).a,
  ).toEqual(CyclotomicNumber.of(-1).toJSON());
});

// In D₂ choose the two GL₂ centres c_R+c_B and −c_B. The averages
// are λ and λ−t. Their differences are −z₁−z₂ and z₁−z₂. At the odd
// order-four end the first GL₂ is scalar times the indicated unipotent.
// Its split principal series has value q+1 on scalars and 1 on a
// regular unipotent. The second GL₂ contributes a determinant power.
it('recovers the GL2 product principal series on both order-four Jordan columns', () => {
  const s = ordinaryCharacterSelector({
    kind: 'regular-spin',
    dimension: 4,
    form: 'split',
    qMod8: 3,
  });
  const r = s
    .characters({ limit: 100 })
    .items.find((f) => f.label === 'i[2] ( | ) frame 1 uniform')!;
  expect(polynomial(r.degree!).equals(q.add(1))).toBe(true);
  const cols = s.classes({ limit: 500 }).items;
  for (const [name, expected] of [
    ['1,1', q.add(1)],
    ['2', q.pow(0)],
  ] as const) {
    const c = cols.find((f) => f.label === 'outer i[' + name + '] odd')!;
    const pair = { characterId: r.id, classId: c.id };
    const { value, central } = s.expression(pair);
    if (value.kind !== 'generic' || !central) {
      throw new Error('Expected an ordered uniform projection');
    }
    expect(value.terms.items).toHaveLength(2);
    for (const { coefficient, phase } of value.terms.items) {
      expect(polynomial(coefficient).equals(new Poly(expected, 2))).toBe(true);
      if (phase.kind !== 'half-spin') {
        throw new Error('Expected physical torus pairings');
      }
      let sum = new Poly(0);
      for (const l of phase.pairing) {
        expect(l.dual).toEqual({ kind: 'constant', turns: '1/4' });
        expect(l.point).toEqual({ kind: 'constant', turns: '1/4' });
        sum = addClassCounts(sum, polynomial(l.factor));
      }
      expect(sum.equals(0)).toBe(true);
    }
    // (1+2a)(1+j)/(q−1) + (4+2a+2h)(1+2b)/(2(q−1)).
    const numerator = [
      [8, 8, 12],
      [0, 8, 4],
      [4, 16, 12],
    ];
    for (const [i, row] of central.numerator.entries()) {
      for (const [j, p] of row.entries()) {
        expect(polynomial(p).equals(q.sub(1).mul(numerator[i][j]))).toBe(true);
      }
    }
    const z = CyclotomicNumber.rootOfUnity(10, (1 + 2 * 2) * (1 + 3) + (2 + 2 + 4) * (1 + 2 * 1));
    const valueAt11 = s.specialize(pair, {
      fieldSize: 11,
      character: [2, 4],
      classCoordinates: [3, 1],
    }).a;
    const actual = new CyclotomicNumber(valueAt11.order, valueAt11.coefficients.map(turn));
    expect(actual.equals(z.mul(expected.evaluate(11).toBigInt()))).toBe(true);
  }
});
