import { expect, it } from 'vitest';
import {
  ordinaryCharacterSelector,
  ordinarySelectionGroups,
  q,
  Rational,
  RationalLaurentPolynomial,
  CyclotomicNumber,
  type OrdinaryFamily,
  type OrdinaryPolynomial,
  type OrdinaryGroup,
  type OrdinaryCharacterSelector,
  type OrdinarySelection,
} from '../src/index.js';
import { polynomialCombination } from '../src/unipotent/green/GreenKernel.js';
import {
  valueProduct,
  rationalValue,
} from '../src/unipotent/green/factorization/GreenPolynomials.js';

function real(p: OrdinaryPolynomial) {
  return rationalValue(
    polynomialCombination(
      p.terms.map(({ twicePower, coefficient }) => {
        if (twicePower % 2 !== 0 || coefficient.order !== 1) {
          throw new Error('Expected a rational polynomial');
        }
        const [a, d = '1'] = coefficient.coefficients[0].split('/');
        return [q.pow(twicePower / 2), new Rational(BigInt(a), BigInt(d))] as const;
      }),
    ),
  );
}

function mass(items: readonly OrdinaryFamily[], degree: boolean = false) {
  return rationalValue(
    polynomialCombination(
      items.map((i) => {
        const f = real(i.multiplicity);
        if (!degree) {
          return [f, 1] as const;
        }
        const d = real(i.degree!);
        return [valueProduct([f, d, d]), 1] as const;
      }),
    ),
  );
}

function check(group: OrdinaryGroup) {
  const p = ordinaryCharacterSelector(group);
  const rows = p.characters({ limit: 12000 });
  const classes = p.classes({ limit: 12000 });
  expect([rows.nextOffset, classes.nextOffset]).toEqual([null, null]);
  const count = mass(rows.items);
  expect(count.equals(mass(classes.items))).toBe(true);
  const example = rows.items.filter((_, i) => i % 37 === 0);
  const json: unknown = JSON.parse(JSON.stringify(example));
  expect(json).toStrictEqual(example);
  return { count, rows: rows.items, order: mass(rows.items, true) };
}

const frame = { dimension: 8, qMod8: 3, form: 'split' } as const;
const kernels = [0, 1] as const;
it('distinguishes the three order-two kernels from the full half-spin groups and the common projective image', () => {
  // CTblLib split Spin8+(3), independent sector counts and masses.
  const full = q
    .pow(12)
    .mul(q.pow(4).sub(1))
    .mul(q.pow(2).sub(1))
    .mul(q.pow(4).sub(1))
    .mul(q.pow(6).sub(1));
  for (const [kind, size, index] of [
    ['spin', 354, 1],
    ['omega', 194, 2],
    ['pomega', 114, 4],
  ] as const) {
    const { count, order } = check({ kind, ...frame });
    expect(count.evaluate(3).toBigInt()).toBe(BigInt(size));
    expect(order.equals(new RationalLaurentPolynomial(full, index))).toBe(true);
  }
  for (const quotient of kernels) {
    const image = check({ kind: 'half-spin-image', ...frame, quotient });
    const rational = check({ kind: 'half-spin', ...frame, quotient });
    expect(image.count.evaluate(3).toBigInt()).toBe(194n);
    expect(image.order.equals(new RationalLaurentPolynomial(full, 2))).toBe(true);
    expect(rational.order.equals(full)).toBe(true);
    for (const [type, n, m] of [
      ['extension', 116, 88],
      ['induced', 28, 18],
    ] as const) {
      const counts = [1, -1].map((s) =>
        mass(
          rational.rows.filter((r) =>
            r.marks.some(
              (k) => k.kind === 'clifford' && k.label.kind === type && k.coveringSign === s,
            ),
          ),
        )
          .evaluate(3)
          .toBigInt(),
      );
      expect(counts).toEqual([BigInt(n), BigInt(m)]);
    }
  }
}, 110000);

it('keeps both B and D projective centres on the four odd residues', () => {
  for (const qMod8 of [1, 3, 5, 7] as const) {
    for (const [form, dimension] of [
      ['split', 3],
      ['split', 6],
      ['nonsplit', 6],
    ] as const) {
      const { order } = check({ kind: 'pomega', form, dimension, qMod8 });
      let numerator = q.mul(q.pow(2).sub(1)),
        index = 2;
      if (dimension === 6) {
        const sign = 1 - 2 * Number(form === 'nonsplit');
        numerator = q.pow(6).mul(q.pow(3).sub(sign)).mul(q.pow(2).sub(1)).mul(q.pow(4).sub(1));
        if ((qMod8 - sign) % 4 === 0) {
          index = 4;
        }
      }
      expect(order.equals(new RationalLaurentPolynomial(numerator, index))).toBe(true);
    }
  }
});
function marked(p: OrdinaryCharacterSelector, pair: OrdinarySelection) {
  const answers: Record<string, number | string> = {};
  const selection = { ...pair, spin: { answers } };
  for (let k = 0; k < 10; k++) {
    const request = p.nextComparison(selection);
    if (request === null) {
      return selection;
    }
    expect(request.choices).toContain(1);
    answers[request.id] = 1;
  }
  throw new Error('Unexpected comparison cycle');
}

it('retains both ordered small rank Gauss values and the absolute-trace choice before specializing', () => {
  const p = ordinaryCharacterSelector({
    kind: 'omega',
    dimension: 3,
    form: 'split',
    qMod8: 3,
    sector: 'split',
  });
  const rows = p
    .characters()
    .items.filter((r) =>
      r.marks.some((m) => m.kind === 'packet' && m.label.exceptional?.join() === '1'),
    );
  expect(rows).toHaveLength(2);
  const c = p
    .classes()
    .items.find(
      (c) =>
        c.marks.some((m) => m.kind === 'cayley' && m.partition.join() === '3') &&
        c.marks.some((m) => m.kind === 'lift' && m.spinor === 1),
    )!;
  const selections = rows.map((r) => marked(p, { characterId: r.id, classId: c.id }));
  for (const [i, s] of selections.entries()) {
    const e = p.expression(s);
    if (e.value.kind !== 'generic') {
      throw new Error('One residue branch expected');
    }
    const term = e.value.terms.items.find((t) => t.phase.kind === 'spin' && t.phase.absoluteGauss)!;
    expect(term.coefficient.terms).toEqual([
      { twicePower: 1, coefficient: { order: 1, coefficients: [String((-1) ** i) + '/2'] } },
    ]);
  }
  // PSL₂(3) and PSL₂(27) have opposite normalized trace sums at the same q modulo 8.
  for (const [fieldSize, b] of [
    [3, 1],
    [27, -3],
  ]) {
    const values = selections.map((s) => p.specialize(s, { fieldSize }));
    const imag = CyclotomicNumber.rootOfUnity(4);
    for (const [i, v] of values.entries()) {
      expect(v.b).toEqual(imag.mul(new Rational(b * (-1) ** i, 2)).toJSON());
    }
  }
});
it('selects both half-spin lattices and all vector identifications at two', () => {
  for (const kind of ['spin', 'omega', 'pomega', 'half-spin', 'half-spin-image'] as const) {
    const group = { dimension: 8, form: 'split', characteristic: 2 } as const;
    function selector() {
      if (kind === 'half-spin' || kind === 'half-spin-image') {
        return ordinaryCharacterSelector({ ...group, kind, quotient: 1 });
      }
      return ordinaryCharacterSelector({ ...group, kind });
    }
    const h = selector();
    expect(h.group.kind).toBe(kind);
    expect(h.field).toMatchObject({ characteristic: 2 });
    const [r] = h.characters().items,
      [c] = h.classes().items;
    expect(h.expression({ characterId: r.id, classId: c.id }).group).toEqual(h.group);
  }
  const options = ordinarySelectionGroups();
  expect(options.filter((x) => x.group.kind === 'half-spin')).toHaveLength(10);
  expect(() =>
    ordinaryCharacterSelector({ kind: 'half-spin', ...frame, dimension: 6, quotient: 0 }),
  ).toThrow(/half-spin/i);
  expect(() =>
    ordinaryCharacterSelector({ kind: 'half-spin-image', ...frame, quotient: 2 as 1 }),
  ).toThrow();
});
