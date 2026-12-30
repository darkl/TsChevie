import { expect, it } from 'vitest';
import {
  ordinaryCharacterSelector,
  type OrdinaryFamily,
  type OrdinaryExpression,
  type OrdinaryPolynomial,
  CyclotomicHalfPolynomial,
  CyclotomicNumber,
  Rational,
  q,
} from '../src/index.js';

function reload<T>(item: T) {
  const copy: unknown = JSON.parse(JSON.stringify(item));
  expect(copy).toStrictEqual(item);
  return item;
}

function terms(e: OrdinaryExpression) {
  if (e.value.kind !== 'generic') {
    throw new Error('Expected one phase sum');
  }
  return e.value.terms.items;
}

it('retains the five Tits pairs and split lifts separately from the full Ree boundary', () => {
  const p = ordinaryCharacterSelector({ kind: 'tits' });
  expect(p.field).toEqual({ kind: 'fixed', fieldSize: 2 });
  const rows = reload(p.characters()).items;
  const columns = reload(p.classes()).items;
  expect([rows.length, columns.length]).toEqual([22, 22]);
  const restricted = rows.filter((r) => r.marks.some((m) => m.kind === 'tits-constituent'));
  const split = columns.filter((c) => c.marks.some((m) => m.kind === 'tits-lift'));
  expect([restricted.length, split.length]).toEqual([10, 10]);
  // CTblLib 1.3.11 in the paired inverse convention of ree-f4-boundary.
  const pair = restricted.filter((r) => r.degree?.terms[0].coefficient.coefficients[0] === '26');
  expect(pair).toHaveLength(2);
  const lifts = split.filter(
    (c) => c.domain.kind === 'tits' && c.domain.parents[0].label === 'F4_(-1)',
  );
  expect(lifts).toHaveLength(2);
  for (const [i, r] of pair.entries()) {
    for (const [j, c] of lifts.entries()) {
      const selection = { characterId: r.id, classId: c.id };
      const e = reload(p.expression(selection));
      const v = ['-1', '1'][i ^ j];
      const expected = { order: 8, coefficients: ['0', v, '0', v] };
      expect(terms(e)[0].coefficient.terms).toEqual([{ twicePower: 0, coefficient: expected }]);
      expect(p.specialize(selection, { fieldSize: 2 }).a).toEqual(expected);
      expect(() => p.specialize(selection, { fieldSize: 8 })).toThrow(/two|2/);
    }
  }
}, 30000);

// Search a page at a time, just as the worker does. Domain IDs are
// bound to intrinsic lifts rather than to character table positions.
function select(
  read: (page: { offset: number; limit: number }) => {
    items: readonly OrdinaryFamily[];
    nextOffset: number | null;
  },
  predicate: (f: OrdinaryFamily) => boolean,
) {
  let offset: number | null = 0;
  while (offset !== null) {
    const page = read({ offset, limit: 100 });
    const match = page.items.find(predicate);
    if (match !== undefined) {
      return match;
    }
    offset = page.nextOffset;
  }
  throw new Error('Missing marked family');
}

function label(type: string, name: string) {
  return (x: OrdinaryFamily) =>
    x.domain.kind === 'exceptional-centre' && x.domain.centralizerType === type && x.label === name;
}

it('uses the adjoint and faithful twisted E6 cubic conventions at the same rational support', () => {
  const field = { kind: 'e6', form: 'twisted', characteristic: 2, qMod3: 2 } as const;
  const a = ordinaryCharacterSelector({ ...field, isogeny: 'adjoint' });
  const row = select(a.characters, label('E6', 'χ29'));
  const column = select(a.classes, (c) =>
    c.marks.some((m) => m.kind === 'e6-column' && m.determinant === 1),
  );
  const selection = { characterId: row.id, classId: column.id, characterChart: 0, classChart: 0 };
  const entry = reload(a.expression(selection));
  expect(entry.column.domain).toMatchObject({ componentOrder: 3 });
  expect(a.specialize(selection, { fieldSize: 2 }).a).toEqual({
    order: 3,
    coefficients: ['3', '8'],
  });
  const s = ordinaryCharacterSelector({ ...field, isogeny: 'simply-connected' });
  const r = select(
    s.characters,
    (x) =>
      x.domain.kind === 'exceptional-centre' &&
      x.domain.centralizerType === 'D4' &&
      x.domain.armOrder === 3 &&
      x.marks.some(
        (m) =>
          m.kind === 'e6-row' &&
          m.indices[0] === 0 &&
          m.centralExponent === 1 &&
          m.constituent === 0,
      ),
  );
  const c = select(s.classes, (x) =>
    x.marks.some((m) => m.kind === 'e6-column' && m.determinant === 1 && m.translation === 2),
  );
  const pair = { characterId: r.id, classId: c.id, classChart: 1, characterChart: 1 };
  const value = terms(reload(s.expression(pair)));
  expect(r.domain).toMatchObject({ cubic: { residue: 1, defaultChart: 1 } });
  const rowPoint = s.points(r.id, 2).items[0],
    classPoint = s.points(c.id, 2).items[0];
  expect(rowPoint.point.characterChart).toBe(1);
  expect(s.replay(rowPoint.key)).toEqual(rowPoint);
  expect(s.replay(classPoint.key)).toEqual(classPoint);
  expect(() => s.fromParameters(r.id, 2, { values: [], chart: 0 })).toThrow(/sector/);
  expect(
    s.specialize(
      {
        ...pair,
        characterChart: rowPoint.point.characterChart!,
        classChart: classPoint.point.classChart!,
      },
      { ...rowPoint.point, ...classPoint.point },
    ).a.coefficients,
  ).toEqual(['-4', '-4']);
  // Reduce the affine phases modulo 1 on the entire q ≡ 2 branch.
  // No polynomial coefficient is specialized.
  let sum = new CyclotomicHalfPolynomial([]);
  for (const t of value) {
    if (t.phase.kind !== 'affine') {
      throw new Error('Expected a cubic phase');
    }
    const numerator = integral(t.phase.numerator[0][0]);
    const denominator = integral(t.phase.denominator);
    const e = numerator.mul(3).divExact(denominator);
    const z = CyclotomicNumber.rootOfUnity(3, Number(e.evaluate(2).toBigInt() % 3n));
    sum = sum.add(unpack(t.coefficient).scale(z));
  }
  expect(sum.toCanonical(3)).toEqual([[4, ['-1', '-1']]]);
  expect(s.specialize(pair, { fieldSize: 2 }).a.coefficients).toEqual(['-4', '-4']);
  expect(() => s.specialize({ ...pair, characterChart: 0 }, { fieldSize: 2 })).toThrow(/sector/);
  expect(() => s.expression({ ...pair, classId: column.id })).toThrow(/group/);
}, 120000);

it('preserves the two E7 affine chart choices and the independent cubic mark at two', () => {
  const g = ordinaryCharacterSelector({
    kind: 'e7',
    isogeny: 'adjoint',
    characteristic: 2,
    qMod3: 2,
  });
  const r = select(g.characters, label('E7', 'χ72'));
  const c = select(g.classes, label('A2+A5', '3,6@1'));
  expect(c.marks).toContainEqual({ kind: 'component', order: 3, exponent: 1 });
  const key = { characterId: r.id, classId: c.id };
  expect(() => g.expression(key)).toThrow(/chart/);
  const pair = { ...key, classChart: 0 };
  const e = reload(g.expression(pair));
  expect(terms(e).every((t) => t.phase.kind === 'affine')).toBe(true);
  expect(g.specialize(pair, { fieldSize: 2 }).a).toEqual({ order: 3, coefficients: ['3', '8'] });
  expect(() => g.specialize(pair, { fieldSize: 4 })).toThrow();
  expect(g.normalizer(c.id, { limit: 1 }).items).toHaveLength(1);
}, 120000);

// Hetz §5.11 fixes the sign of χ76 on the positive regular Lang
// generator. The split scalar pairs independently with that generator.
it('retains the even E₇ order-four orientation in the simple image and regular embedding', () => {
  for (const qMod3 of [1, 2] as const) {
    for (const isogeny of ['simple', 'regular'] as const) {
      const p = ordinaryCharacterSelector({ kind: 'e7', isogeny, characteristic: 2, qMod3 });
      const r = select(p.characters, label('E7', 'χ76'));
      const c = select(p.classes, label('E7', 'E7:y1@1'));
      const pair = { characterId: r.id, classId: c.id };
      const regular = isogeny === 'regular';
      const period = regular ? q.sub(1) : q.pow(0);
      expect(integral(r.multiplicity!)).toEqual(period);
      expect(integral(c.multiplicity!)).toEqual(period);
      expect(integral(c.centralizerOrder!)).toEqual(q.pow(7).mul(4).mul(period));
      expect(r.inputs.length).toBe(Number(regular));
      expect(c.inputs.length).toBe(Number(regular));
      let sum = new CyclotomicHalfPolynomial([]);
      for (const t of terms(p.expression(pair))) {
        if (t.phase.kind !== 'affine') {
          throw new Error('Expected an affine E₇ phase');
        }
        const { numerator, denominator } = t.phase;
        expect(numerator.length).toBe(1 + Number(regular));
        for (const [i, line] of numerator.entries()) {
          for (const [j, n] of line.entries()) {
            const target = i === 1 && j === 1 ? integral(denominator) : q.sub(q);
            expect(integral(n).mul(period)).toEqual(target);
          }
        }
        sum = sum.add(unpack(t.coefficient));
      }
      const v = new CyclotomicHalfPolynomial([CyclotomicNumber.rootOfUnity(4, 3)], 3.5);
      expect(sum).toEqual(v);
      if (regular) {
        const fieldSize = qMod3 === 1 ? 4 : 2;
        const digit = fieldSize - 2;
        const z = CyclotomicNumber.rootOfUnity(fieldSize - 1, digit * digit);
        const actual = p.specialize(pair, {
          fieldSize,
          character: [digit],
          classCoordinates: [digit],
        });
        const expected = v.scale(z).evaluate(fieldSize);
        expect(actual.a).toEqual(expected.a.toJSON());
        expect(actual.b).toEqual(expected.b.toJSON());
        expect(actual.radicand).toBe(String(expected.radicand));
        expect(() =>
          p.specialize(pair, { fieldSize, character: [fieldSize - 1], classCoordinates: [0] }),
        ).toThrow(/central/);
      }
    }
  }
}, 120000);

// Convert an integral chart numerator or denominator to Z[q] and keep
// the coefficient in Q(sqrt(q),zeta) throughout the phase comparison.
function integral(p: OrdinaryPolynomial) {
  return p.terms.reduce((sum, { twicePower, coefficient }) => {
    expect(coefficient.order).toBe(1);
    return sum.add(q.pow(twicePower / 2).mul(BigInt(coefficient.coefficients[0])));
  }, q.sub(q));
}

function unpack(p: OrdinaryPolynomial) {
  let result = new CyclotomicHalfPolynomial([]);
  for (const { twicePower, coefficient } of p.terms) {
    const c = new CyclotomicNumber(
      coefficient.order,
      coefficient.coefficients.map((x) => {
        const [n, d = '1'] = x.split('/');
        return new Rational(BigInt(n), BigInt(d));
      }),
    );
    result = result.add(new CyclotomicHalfPolynomial([c], twicePower / 2));
  }
  return result;
}

it('pairs the independent CE6 digits with the odd involution sign', () => {
  const p = ordinaryCharacterSelector({
    kind: 'e6',
    form: 'split',
    characteristic: 0,
    qMod3: 1,
    isogeny: 'regular',
  });
  const r = select(
    p.characters,
    (x) =>
      x.domain.kind === 'exceptional-centre' &&
      x.domain.centralizerType === 'D4' &&
      x.domain.armOrder === 3 &&
      x.domain.componentOrder === 3 &&
      x.marks.some((m) => m.kind === 'e6-row' && m.centralExponent === 1 && m.indices[0] === 7),
  );
  const c = select(p.classes, (x) =>
    x.marks.some(
      (m) => m.kind === 'e6-column' && m.involution?.partition === '6' && m.involution.sign === 1,
    ),
  );
  expect([r.inputs[0].name, c.inputs[0].name]).toEqual(['kCentre', 'jCentre']);
  const pair = { characterId: r.id, classId: c.id, characterChart: 1, classChart: 0 };
  const list = terms(reload(p.expression(pair)));
  expect(list).toHaveLength(1);
  const { coefficient, phase } = list[0];
  expect(unpack(coefficient).scale(2)).toEqual(CyclotomicHalfPolynomial.of(q.pow(2).sub(1)));
  // Odd E6 paper §5. The central phase is (3k-1)l/(q-1).
  if (phase.kind !== 'affine') {
    throw new Error('Expected a central torus phase');
  }
  const d = integral(phase.denominator);
  expect(integral(phase.numerator[0][1]).mul(q.sub(1))).toEqual(d.neg());
  expect(integral(phase.numerator[1][1]).mul(q.sub(1))).toEqual(d.mul(3));
  expect(
    p.specialize(pair, { fieldSize: 7, character: [1], classCoordinates: [1] }).a.coefficients,
  ).toEqual(['0', '24']);
}, 120000);

it('keeps the regular Lang exponent on the simple E6 image in characteristic three', () => {
  const p = ordinaryCharacterSelector({
    kind: 'e6',
    form: 'split',
    isogeny: 'simple',
    characteristic: 0,
    qMod3: 0,
  });
  const r = select(p.characters, label('E6', 'χ29'));
  const c = select(p.classes, (x) =>
    x.marks.some((m) => m.kind === 'e6-column' && m.regular === 1),
  );
  const key = { characterId: r.id, classId: c.id };
  expect(p.field).toMatchObject({ characteristic: 3 });
  // Hetz Table 4.3 and Remark 4.1.22, (2ζ₃-ζ₃²)q³/3.
  const list = terms(p.expression(key));
  const sum = list.reduce(
    (acc, t) => acc.add(unpack(t.coefficient)),
    new CyclotomicHalfPolynomial([]),
  );
  expect(sum.toCanonical(3)).toEqual([[6, ['1/3', '1']]]);
  expect(p.specialize(key, { fieldSize: 3 }).a.coefficients).toEqual(['9', '27']);
}, 120000);

// Bourbaki diagram, with node 2 attached to node 4. Generate the orbit
// of ω₇ in fundamental-weight coordinates independently of the catalog.
function minusculeFixed(last: number): number {
  const neighbours = [[2], [3], [0, 3], [1, 2, 4], [3, 5], [4, 6], [5]];
  function reflect(x: readonly number[], i: number): number[] {
    const y = x.slice();
    y[i] = -x[i];
    for (const j of neighbours[i]) {
      y[j] += x[i];
    }
    return y;
  }
  const orbit = [[0, 0, 0, 0, 0, 0, 1]];
  const seen = new Set([orbit[0].join()]);
  let count = 0;
  for (const x of orbit) {
    let image = x;
    for (let i = 0; i < 7; i++) {
      const y = reflect(x, i);
      if (!seen.has(y.join())) {
        seen.add(y.join());
        orbit.push(y);
      }
      if (i < last) {
        image = reflect(image, i);
      }
    }
    if (image.join() === x.join()) {
      count++;
    }
  }
  expect(orbit).toHaveLength(56);
  return count;
}

// Lübeck, Conjugacy Classes and Character Degrees of E₇(2), classes
// 420 and 426 and series 1. https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/E72.html?LANG=en
// The minuscule parabolic has Levi E₆. Its four constituents occur
// once. On regular tori their sum counts fixed weights of w₆ and w₇.
// This comparison does not assign four individual external row numbers.
it('checks the minuscule E7 permutation character on all regular 91 and 171 torus classes', () => {
  const s = ordinaryCharacterSelector({
    kind: 'e7',
    isogeny: 'adjoint',
    characteristic: 2,
    qMod3: 2,
  });
  const degrees = [1, 141986, 95420052, 181785768];
  const rows = s
    .characters({ limit: 3000 })
    .items.filter(
      (r) =>
        r.domain.kind === 'exceptional-centre' &&
        r.domain.centralizerType === 'E7' &&
        degrees.includes(Number(unpack(r.degree!).evaluate(2).toBigInt())),
    );
  expect(rows).toHaveLength(4);
  const index = q
    .pow(5)
    .add(1)
    .mul(q.pow(9).add(1))
    .mul(q.pow(14).sub(1).divExact(q.sub(1)));
  const add = (a: CyclotomicHalfPolynomial, b: CyclotomicHalfPolynomial) => a.add(b);
  expect(rows.map((r) => unpack(r.degree!)).reduce(add)).toEqual(
    CyclotomicHalfPolynomial.of(index),
  );
  const columns = s
    .classes({ limit: 1000 })
    .items.filter(
      (c) => c.domain.kind === 'exceptional-centre' && c.domain.centralizerType === 'T',
    );
  for (const [N, expected, count, last] of [
    [91, 2, 3, 6],
    [171, 0, 9, 7],
  ] as const) {
    expect(minusculeFixed(last)).toBe(expected);
    const c = columns.find(
      (c) =>
        integral(c.centralizerOrder!).evaluate(2).toBigInt() === BigInt(N) &&
        s.multiplicity(c.id, 2) !== '0',
    )!;
    expect(s.multiplicity(c.id, 2)).toBe(String(count));
    if (c.domain.kind !== 'exceptional-centre') {
      throw new Error('Expected a torus chart');
    }
    const { numerator, denominator } = c.domain.charts[0];
    const d = integral(denominator).evaluate(2).toBigInt();
    // A character label and an ambient lattice basis need not order
    // the cyclic generator in the same way as the published table.
    const vectors = Array.from({ length: 7 }, (_, i) =>
      numerator.map((b) =>
        integral(b[i + 1])
          .evaluate(2)
          .toBigInt(),
      ),
    );
    const axis = vectors.findIndex(
      (v) =>
        [...Array<number>(N - 1).keys()].every((k) =>
          v.some((x) => (x * BigInt(k + 1)) % d !== 0n),
        ) && v.every((x) => (x * BigInt(N)) % d === 0n),
    );
    expect(axis).toBeGreaterThanOrEqual(0);
    const seen = new Set<number>();
    const powers: number[] = [];
    for (let k = 1; k < N; k++) {
      if (seen.has(k)) {
        continue;
      }
      if (
        c.domain.exclusions.some(
          (a) =>
            (a.reduce((z, b, i) => z + BigInt(b) * vectors[axis][i], 0n) * BigInt(k)) % d === 0n,
        )
      ) {
        continue;
      }
      powers.push(k);
      for (let t = k; !seen.has(t); t = (2 * t) % N) {
        seen.add(t);
        seen.add(N - t);
      }
    }
    expect(powers).toHaveLength(count);
    if (N === 91) {
      expect(powers).toEqual([1, 3, 9]);
    } else {
      expect([19, 57, 171].map((n) => powers.filter((k) => (k * n) % N === 0).length)).toEqual([
        1, 3, 9,
      ]);
    }
    const sum = rows
      .flatMap((r) => terms(s.expression({ characterId: r.id, classId: c.id })))
      .map((t) => {
        if (t.phase.kind !== 'affine') {
          throw new Error('Expected affine phases');
        }
        expect(t.phase.numerator.flat().every((x) => x.terms.length === 0)).toBe(true);
        return unpack(t.coefficient);
      })
      .reduce(add);
    expect(sum).toEqual(CyclotomicHalfPolynomial.of(q.pow(0).mul(expected)));
    for (const k of powers) {
      const classCoordinates = vectors.map((_, i) => Number(i === axis) * k);
      const value = rows.reduce(
        (a, r) =>
          a +
          BigInt(
            s.specialize({ characterId: r.id, classId: c.id }, { fieldSize: 2, classCoordinates }).a
              .coefficients[0],
          ),
        0n,
      );
      expect(value).toBe(BigInt(expected));
    }
  }
}, 120000);
