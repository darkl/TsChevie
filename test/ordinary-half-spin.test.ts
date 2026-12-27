import { it, expect } from 'vitest';
import {
  ordinaryCharacterSelector,
  Rational,
  CyclotomicNumber,
  type OrdinaryFamily,
  type OrdinaryCharacterSelector,
  type OrdinaryExpression,
  type OrdinarySelection,
  type SpinComparisonGeometry,
} from '../src/index.js';

function open(quotient: 0 | 1, qMod8: 1 | 3 | 5 | 7 = 3, dimension: number = 8) {
  return ordinaryCharacterSelector({
    kind: 'half-spin',
    quotient,
    qMod8,
    dimension,
    form: 'split',
  });
}
function regular(c: OrdinaryFamily) {
  const d = c.domain;
  return (
    d.kind === 'four-sets' &&
    d.slots.length === 1 &&
    d.slots[0].degree === 4 &&
    d.slots[0].sign === 1 &&
    !d.slots[0].exchanged
  );
}

function reload<T>(message: T) {
  const copy: unknown = JSON.parse(JSON.stringify(message));
  expect(copy).toStrictEqual(message);
  return message;
}

for (const qMod8 of [1, 3, 5, 7] as const) {
  it(
    'serializes both orientation tests and the eight-term negative-Frobenius four-cycle at ' +
      qMod8,
    () => {
      const p = open(Number(qMod8 > 4) as 0 | 1, qMod8);
      const r = p
        .characters({ limit: 5000 })
        .items.find(
          (r) =>
            regular(r) &&
            r.marks.some(
              (m) => m.kind === 'clifford' && m.coveringSign === -1 && m.label.kind === 'extension',
            ),
        )!;
      const c = p
        .classes({ limit: 5000 })
        .items.find(
          (c) => regular(c) && c.domain.kind === 'four-sets' && c.domain.nonlifting !== undefined,
        )!;
      const pair = { characterId: r.id, classId: c.id };
      const { value } = reload(p.expression(pair));
      if (value.kind !== 'cases') {
        throw new Error('The actual ends of both starts are required');
      }
      expect(value.branches.map((b) => b.terms.items.length).sort()).toEqual([0, 0, 8, 8]);
      for (const b of value.branches) {
        expect(b.condition).toMatchObject({
          kind: 'spin-frame',
          eligibility: { modulus: 4 },
          orientation: { weights: [1] },
        });
        for (const t of b.terms.items) {
          expect(t.coefficient.terms).toEqual([
            { twicePower: 0, coefficient: { order: 1, coefficients: ['-1'] } },
          ]);
          if (t.phase.kind !== 'half-spin') {
            throw new Error('Expected a quotient torus');
          }
          expect(t.phase.pairing).toHaveLength(8);
          expect(t.phase.pairing.filter((p) => p.factor.terms[0]?.twicePower === 2)).toHaveLength(
            4,
          );
        }
      }
      if (qMod8 === 3) {
        // Direct rotation orbit of the point and its four inverse positions on the quotient torus.
        const expected = [61, 47, 69, 23].reduce((s, i) => {
          const z = CyclotomicNumber.rootOfUnity(80, i);
          return s.sub(z).sub(z.conjugate());
        }, CyclotomicNumber.of(0));
        const point = { fieldSize: 3, character: [1], classCoordinates: [1] };
        expect(p.specialize(pair, point).a).toEqual(expected.toJSON());
        expect(() => p.specialize(pair, { ...point, classCoordinates: [0] })).toThrow(/canonical/);
      }
    },
  );
}

function orderFour(p: OrdinaryCharacterSelector) {
  return p
    .classes({ limit: 5000 })
    .items.find(
      (c) =>
        c.domain.kind === 'four-sets' &&
        c.domain.nonlifting?.orderFourPartition.join() === '4' &&
        c.domain.nonlifting.marks.lift === 1 &&
        c.domain.nonlifting.marks.spinor === 1,
    )!;
}
function answers(p: OrdinaryCharacterSelector, pair: OrdinarySelection, sign: 1 | -1) {
  const answers: Record<string, number> = {};
  const s = { ...pair, spin: { answers } };
  for (let n = 0; n < 40; n++) {
    const next = p.nextComparison(s);
    if (next === null) {
      return s;
    }
    expect(next.kind).toBe('transport');
    answers[next.id] = sign;
  }
  throw new Error('Unexpected number of positions');
}

it('replays transported fork marks, ordered extensions and zero inductions in both half-spin forms', () => {
  for (const quotient of [0, 1] as const) {
    const p = open(quotient);
    const c = orderFour(p);
    const all = p.characters({ limit: 5000 }).items;
    const induced = all.find(
      (r) =>
        r.inputs.length === 0 &&
        r.marks.some((m) => m.kind === 'clifford' && m.label.kind === 'induced'),
    )!;
    const zero = { classId: c.id, characterId: induced.id };
    expect(p.nextComparison(zero)).toBeNull();
    expect(p.expression(zero).value).toMatchObject({ kind: 'generic', terms: { items: [] } });
    expect(p.specialize(zero, { fieldSize: 3 }).a.coefficients).toEqual(['0']);
    const family = all.filter(
      (r) =>
        r.marks.some(
          (m) =>
            m.kind === 'packet' &&
            m.label.symbol[0].join() === '1' &&
            m.label.symbol[1].join() === '1' &&
            m.coveringSign === 1,
        ) && r.marks.some((m) => m.kind === 'clifford' && m.label.kind === 'extension'),
    );
    const actual = family.map((r) => {
      const pair = { classId: c.id, characterId: r.id };
      const request = reload(p.nextComparison(pair)!);
      expect(request.kind).toBe('transport');
      expect(() => p.expression(pair)).toThrow(/transport/);
      const selection = answers(p, pair, 1);
      const result = reload(p.expression(selection));
      expect(result.value).toEqual(p.expression({ ...pair, spin: { transport: 1 } }).value);
      return p.specialize(result.selection, { fieldSize: 3 }).a.coefficients[0];
    });
    expect(actual).toEqual(['-2', '2', '1', '-1']);
  }
});
it('retains the two domino corrections before choosing q on the nonlifting order-four class', () => {
  const p = open(0),
    c = orderFour(p);
  const rows = p
    .characters({ limit: 5000 })
    .items.filter(
      (r) =>
        r.marks.some(
          (m) =>
            m.kind === 'packet' && m.coveringSign === -1 && m.label.exceptional?.join() === '4',
        ) && r.marks.some((m) => m.kind === 'clifford' && m.label.kind === 'extension'),
    );
  expect(rows).toHaveLength(4);
  for (const r of rows) {
    const mark = r.marks.find((m) => m.kind === 'clifford')!;
    if (mark.kind !== 'clifford' || mark.label.kind !== 'extension') {
      throw new Error('Expected an extension');
    }
    const label = mark.label;
    const e = reload(p.expression({ classId: c.id, characterId: r.id, spin: { transport: 1 } }));
    expect(twice(e)).toEqual([-label.sign, -label.sign * (-1) ** label.member]);
  }
});
// CTblLib 1.3.11 ctoorth2.tbl O8+(3).2_1 rows 51/55, columns 96/97.
// The two orientations and two extensions give the values up to a
// simultaneous swap. Here the sole prefix is a positive two-cycle.
it('evaluates the nonlifting 22 column from the F₉ regular reference', () => {
  const p = ordinaryCharacterSelector({
    kind: 'half-spin',
    quotient: 0,
    dimension: 8,
    form: 'split',
    qMod8: 3,
    coveringSign: 1,
    volume: 1,
  });
  const c = p
    .classes({ limit: 5000 })
    .items.find(
      (c) =>
        c.domain.kind === 'four-sets' &&
        c.domain.nonlifting?.orderFourPartition.join() === '2,2' &&
        c.domain.nonlifting.marks.lift === 1 &&
        c.domain.nonlifting.marks.spinor === 1,
    )!;
  const rows = p
    .characters({ limit: 5000 })
    .items.filter(
      (r) =>
        r.marks.some(
          (m) => m.kind === 'packet' && m.coveringSign === 1 && m.label.symbol.join('|') === '1|1',
        ) && r.marks.some((m) => m.kind === 'clifford' && m.label.kind === 'extension'),
    );
  const reference = {
    cayley: [
      [0, 0, 1, 0],
      [0, 0, 0, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  };
  const factor = { kind: 'plane' as const, fieldSize: 9, reference, actual: reference };
  const actual = rows.map((r) => {
    const geometry: Record<string, SpinComparisonGeometry> = {};
    const pair = { characterId: r.id, classId: c.id, spin: { geometry } };
    for (let j = 0; j < 2; j++) {
      const request = p.nextComparison(pair)!;
      expect(request).toMatchObject({ kind: 'transport', regularDegrees: [2] });
      const wrong = {
        cayley: [
          [0, 1],
          [0, 0],
        ],
      };
      geometry[request.id] = {
        fieldSize: 3,
        factors: [{ kind: 'plane', fieldSize: 3, reference: wrong, actual: wrong }],
      };
      expect(() => p.expression(pair)).toThrow(/cycle/);
      geometry[request.id] = { fieldSize: 3, factors: [factor] };
    }
    const mark = r.marks.find((m) => m.kind === 'clifford')!;
    if (mark.kind !== 'clifford' || mark.label.kind !== 'extension') {
      throw new Error('Expected an extension');
    }
    const { sign, member } = mark.label;
    // The sum is −(1+q), the signed half difference is q²(q−1)/2.
    expect(twice(p.expression(pair, { limit: 128 }), 2)).toEqual([
      -sign,
      -sign,
      -sign * (-1) ** member,
      sign * (-1) ** member,
    ]);
    return p.specialize(pair, { fieldSize: 3 }).a.coefficients[0];
  });
  expect(actual).toEqual(['7', '-7', '-11', '11']);
});

function twice(e: OrdinaryExpression, dual: 1 | 2 = 1) {
  if (e.value.kind !== 'generic') {
    throw new Error('Expected one position');
  }
  const totals = [Rational.of(0), Rational.of(0)];
  if (dual === 2) {
    totals.push(Rational.of(0), Rational.of(0));
  }
  expect(e.value.terms.nextOffset).toBeNull();
  for (const t of e.value.terms.items) {
    if (t.phase.kind !== 'half-spin') {
      throw new Error('Expected the quotient torus');
    }
    // Logarithms are dual/4 and 1/4. The q coefficient is even, so
    // q ≡ 3 mod 8 determines the entire numerator modulo 16.
    const factor = [0, 0];
    for (const pair of t.phase.pairing) {
      expect(pair.dual).toEqual({ kind: 'constant', turns: '1/' + 4 / dual });
      expect(pair.point).toEqual({ kind: 'constant', turns: '1/4' });
      for (const part of pair.factor.terms) {
        factor[part.twicePower / 2] += Number(part.coefficient.coefficients[0]);
      }
    }
    expect(Math.abs(factor[1]) % 2).toBe(0);
    const turns = dual * (factor[0] + 3 * factor[1]);
    expect(Math.abs(turns) % 8).toBe(0);
    const multiplier = 2 * (-1) ** (turns / 8);
    for (const term of t.coefficient.terms) {
      expect(term.coefficient.order).toBe(1);
      const [n, d = '1'] = term.coefficient.coefficients[0].split('/');
      const i = term.twicePower / 2;
      totals[i] = totals[i].add(new Rational(BigInt(n), BigInt(d)).mul(multiplier));
    }
  }
  return totals.map((t) => Number(t.toBigInt()));
}
