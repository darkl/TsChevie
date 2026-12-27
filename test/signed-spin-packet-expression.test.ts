import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import { polynomial } from './fixtures/verify-spin-values.ts';

const {
  signedSpinPacketExpression: expression,
  CyclotomicHalfPolynomial: Polynomial,
  CyclotomicNumber,
  q,
  Rational,
  spinPacket,
  symbolicElement,
} = api;
const zero = new Polynomial([]);
const i = CyclotomicNumber.rootOfUnity(4);
const one = new Polynomial([1]);
const odd = [[0], []] as const;
const even = [[], []] as const;
const marks = { spinor: 1, lift: 1 } as const;
const options = (fieldSize: number) => ({ fieldSize, eigenvalues: {} });
const domino = { complete: () => ({ spinor: 1 as const, family: 1 as const }) };
const regular = (partition: readonly number[], plusOne: string) =>
  ({
    ...marks,
    primary: [{ eigenvalue: 1, partition, signs: [1] }],
    column: { plusOne },
    domino,
  }) as const;

it('retains the absolute-trace phase on a one-box core even for equal field residues', () => {
  const label = { symbol: odd, coveringSign: 1, exceptional: [1] } as const;
  const point = regular([3], '2');
  for (const [residue, field, phase] of [
    [3, 3, i],
    [3, 27, i.mul(-1)],
    [5, 5, -1],
    [1, 9, -1],
    [1, 25, 1],
  ] as const) {
    const row = expression(label, point, residue);
    expect(row.differences[0][0].theta.absoluteGauss).toBe(true);
    // The pinned difference has prefactor −κ(−1) in rank one.
    const rankSign = (-1) ** ((residue + 1) / 2);
    expect(row.differences[0][0].coefficient).toEqual(new Polynomial([rankSign], 0.5));
    const value = row.specialize(options(field));
    expect(value.differences).toEqual([new Polynomial([phase], 0.5)]);
    expect(
      expression({ ...label, additiveScaleProduct: -1 }, point, residue).polynomialValues(
        options(field),
      ),
    ).toEqual([...value.polynomials].reverse());
  }
});

it('requires the reference marks appropriate to the selected involution', () => {
  const label = { symbol: odd, exceptional: [1], coveringSign: 1 } as const;
  const point = regular([3], '2');
  const { domino: _flags, ...unmarked } = point;
  expect(() => expression(label, unmarked, 3)).toThrow(/flag completion/);
  expect(() => expression({ ...label, volume: 1 }, point, 3)).toThrow(/volume lift/);
  expect(() => expression({ ...label, referenceLift: 1 }, point, 3)).toThrow(/reference lift/);
  expect(() => expression({ ...label, matching: 1 }, point, 3)).toThrow(/relative forks/);
  const core = { ...label, exceptional: [2, 1], additiveScaleProduct: 1 } as const;
  expect(() => expression(core, point, 3)).toThrow(/pinned scale/);
});

// The Julia Green rows use the based unitary Frobenius. The torus
// types of (1,1) and (2) are |1,1 and 2|, with both coefficients −1/2.
it('pairs both runners with the independently stored B2 ordinary Green column', () => {
  const { cases } = readFixture(
    'spin-b-values.json',
    new URL('./fixtures/oracles/spin-b-values.json', import.meta.url),
  );
  const oracle = requiredFixture(
    cases.find((c) => c.rank === 2 && c.fieldBranch === 3 && c.characteristic === 0),
  );
  const column = oracle.columnNames.indexOf('221(1)');
  function green(name: string): api.CyclotomicHalfPolynomial {
    return polynomial(
      api,
      requiredFixture(oracle.green[oracle.greenRowNames.indexOf(name)])[column],
    );
  }
  const label = { symbol: odd, coveringSign: 1, exceptional: [2] } as const;
  const point = regular([2, 2, 1], '221');
  const packet = expression(label, point, 3);
  const [a, b] = packet.polynomialValues(options(3));
  expect(a.add(b).scale(-2)).toEqual(green('B2:|1,1').add(green('B2:2|')));
  const direct = api.dominoSpinCharacter(3, {
    dimension: 5,
    multiplier: new Rational(0),
    blocks: [],
    exceptional: { phase: new Rational(1, 4), partition: [2] },
  });
  expect(a.add(b.scale(-1))).toEqual(direct.trace({ ...point, ...domino }).difference);
});

it('keeps both orientation patterns and the reference lift on staircase cores', () => {
  const point = {
    ...marks,
    primary: [
      { eigenvalue: 1, partition: [1], signs: [1] },
      { eigenvalue: -1, partition: [5, 1], signs: [-1, -1] },
    ],
    column: { plusOne: '1', minusOne: '4(2)' },
  } as const;
  const label = { symbol: odd, exceptional: [2, 1] } as const;
  const pair = expression(label, point, 3);
  const top = one.shift(1.5);
  expect(pair.differences[0][0].coefficient).toEqual(top.scale(2));
  expect(pair.polynomialValues(options(3))).toEqual([top, top.scale(-1)]);
  expect(
    expression({ ...label, referenceLift: -1 }, point, 3).polynomialValues(options(3)),
  ).toEqual([top.scale(-1), top]);
  for (const orientation of [1, -1] as const) {
    const reference = {
      ...marks,
      primary: [
        { eigenvalue: 1, partition: [9, 1], signs: [1, 1] },
        { eigenvalue: -1, partition: [5, 1], signs: [1, 1] },
      ],
    } as const;
    const reversed = {
      ...marks,
      primary: reference.primary.map((p) => ({ ...p, signs: [-1, -1] as const })),
    };
    const typeD = { symbol: even, orientation, exceptional: [5, 2, 1], coveringSign: 1 } as const;
    const row = expression(typeD, reference, 1);
    const other = expression(typeD, reversed, 1);
    const value = row.specialize(options(9)).differences[0];
    expect(value.isZero).toBe(false);
    expect(other.specialize(options(9)).differences[0]).toEqual(value.scale(orientation));
  }
});

it('translates each faithful row by the selected volume at a central multiple of a unipotent lift', () => {
  for (const orientation of [1, -1] as const) {
    for (const volume of [0, 1] as const) {
      const label = { symbol: even, exceptional: [2], orientation, volume } as const;
      const family = -orientation as 1 | -1;
      const at = (eigenvalue: 1 | -1) =>
        expression(
          label,
          {
            ...marks,
            primary: [{ eigenvalue, partition: [3, 1], signs: [1, 1] }],
            domino: { complete: () => ({ spinor: 1, family }) },
          },
          3,
        );
      const beta = family * (-1) ** volume;
      const row = at(1);
      expect(row.beta?.toBigInt()).toBe(BigInt(beta));
      expect(row.differences[0][0].coefficient).toEqual(new Polynomial([-2], 0.5));
      expect(row.specialize(options(3)).differences).toEqual([new Polynomial([i.mul(-2)], 0.5)]);
      expect(at(-1).polynomialValues(options(3))).toEqual(
        row.polynomialValues(options(3)).map((p) => p.scale(beta)),
      );
    }
  }
});

it('prepares the marked chain polynomials before specialization and agrees with the direct subgroup test', () => {
  const label = { symbol: [[0, 1, 2], []], exceptional: [1], coveringSign: 1 } as const;
  const columns: Readonly<Record<string, { plusOne: string; minusOne?: string }>> = {
    '731': { plusOne: '731(11,11)' },
    '7': { plusOne: '7', minusOne: '2,2(11)' },
    '3': { plusOne: '2', minusOne: '71(11)' },
    '1': { plusOne: '1', minusOne: '73(11)' },
  };
  const point = {
    ...marks,
    column: columns['1'],
    primary: [
      { eigenvalue: 1, partition: [1], signs: [1] },
      { eigenvalue: -1, partition: [7, 3], signs: [1, 1] },
    ],
  } as const;
  const packet = expression(label, point, 1);
  const [term] = packet.differences[0];
  expect(term.theta.primitiveSign).toEqual({ kind: 'chain', index: 3, core: 1, seedSign: 1 });
  expect(term.coefficient).toEqual(one.shift(3.5));
  expect(() => packet.specialize(options(9))).toThrow(/subgroup/);
  let calls = 0;
  const comparison = {
    calibrationPoint(test: api.MixedSpinTest): api.MixedSpinTestMarks {
      calls++;
      return {
        column: columns[test.primary[0].partition.join('')],
        spinor: 1,
        complete: () => 1,
        transport: 1,
      };
    },
  };
  const prepared = expression(label, point, 1, comparison);
  expect(calls).toBe(4);
  const [test] = prepared.primitiveComparisons;
  if (test.kind !== 'chain') {
    throw new Error('Expected the even chain subgroup');
  }
  expect(test.entries.map((e) => e.request.eigenvalues)).toEqual([
    [1, 1, 1],
    [-1, 1, -1],
    [1, -1, -1],
    [-1, -1, 1],
  ]);
  expect(test.entries.filter((e) => !e.leading.isZero).map((e) => e.leading)).toEqual([
    one.shift(3.5),
  ]);
  expect(test.signAt(9)).toBe(-1);
  expect(() => test.signAt(7)).toThrow(/residue/);
  const result = prepared.specialize(options(9));
  expect(calls).toBe(4);
  for (const fieldSize of [9, 17]) {
    const marked = prepared.specialize(options(fieldSize));
    expect(marked).toEqual(packet.specialize({ ...options(fieldSize), ...comparison }));
    const direct = api.mixedSpinCharacter(fieldSize, {
      ...comparison,
      symbol: label.symbol,
      multiplier: new Rational(0),
      exceptional: { phase: new Rational(1, 4), partition: label.exceptional },
    });
    if (direct.kind !== 'spinor') {
      throw new Error('Expected an odd-dimensional comparison');
    }
    expect(marked.polynomials).toEqual(direct.values(point, point.column));
  }
  expect(result.differences).toEqual([one.shift(3.5).scale(-1)]);
  expect(result.values.map((v) => v.toBigInt())).toEqual([-1116n, 1071n]);
}, 20000);

it('applies the automatic graph congruence to the higher-defect coefficient', () => {
  const label = { symbol: [[0, 1, 2, 3], []], coveringSign: 1 } as const;
  const packet = expression(
    label,
    {
      ...marks,
      primary: [
        { eigenvalue: 1, partition: [7, 3], signs: [1, 1] },
        { eigenvalue: -1, partition: [5, 1], signs: [1, 1] },
      ],
    },
    1,
    {},
  );
  const [test] = packet.primitiveComparisons;
  if (test.kind !== 'graph') {
    throw new Error('Expected graph reference');
  }
  expect(test.mixed.toCanonical(1)).toEqual([
    [2, ['1/4']],
    [4, ['1/2']],
    [6, ['1/4']],
  ]);
  expect(test.unipotent.toCanonical(1)).toEqual([
    [12, ['3/8']],
    [14, ['1/2']],
    [20, ['1/8']],
  ]);
  expect(test.evenUnipotent.toCanonical(1)).toEqual([[16, ['-1']]]);
  expect(test.signAt(9)).toBe(-1);
  const [term] = packet.differences[0];
  expect(term.theta.primitiveSign).toEqual({ kind: 'graph', index: 4, core: 0, seedSign: 1 });
  expect(term.coefficient).toEqual(Polynomial.of(q.pow(5)));
  expect(packet.specialize(options(9)).differences).toEqual([Polynomial.of(q.pow(5).neg()), zero]);
}, 20000);

it('matches both primitive Witt signs and κ(2) on every odd residue branch', () => {
  for (const [residue, field] of [
    [1, 9],
    [3, 3],
    [5, 5],
    [7, 7],
  ] as const) {
    for (const delta of [1, -1] as const) {
      const direct = api.graphSpinCalibration(field, 4, delta);
      const row = expression(
        { symbol: direct.symbol.rows, coveringSign: 1 },
        { ...direct.reference, lift: 1 },
        residue,
        {},
      );
      const [test] = row.primitiveComparisons;
      if (test.kind !== 'graph') {
        throw new Error('Expected the two-column comparison');
      }
      expect(test.mixed).toEqual(direct.mixed);
      expect(test.unipotent).toEqual(direct.unipotent);
      expect(test.evenUnipotent).toEqual(direct.evenUnipotent);
      expect(test.signAt(field)).toBe(direct.sign);
      expect(row.specialize(options(field)).differences[0]).toEqual(
        Polynomial.of(q.pow(5)).scale(direct.sign),
      );
    }
  }
}, 90000);

function markedCycle(sign: 1 | -1, size: number): api.SpinPacketOrbit {
  let element = symbolicElement('z', { fieldDegree: 1 });
  if (sign === -1) {
    element = symbolicElement('z', { fieldDegree: 2, norm: api.symbolicConstant(1) });
  }
  return { degree: 1, sign, element, partition: [size], quadratic: -1 };
}

it('retains the Frobenius-exchanged determinant in the pinned Weyl sum', () => {
  for (const [residue, field, coveringSign, sign, exchanged] of [
    [3, 11, 1, 1, false],
    [3, 11, -1, 1, true],
    [1, 9, 1, -1, true],
    [7, 7, -1, -1, false],
  ] as const) {
    const a = { eigenvalue: 1, partition: [3], signs: [1] } as const;
    const b = markedCycle(sign, 2);
    const block = { degree: 1, sign, partition: [1], character: 'k', exchanged };
    const point = {
      ...marks,
      primary: [a, b],
      column: { plusOne: '2' },
      domino: { ...domino, transport: () => ({ sign: 1 as const }) },
    };
    const packet = expression(
      { symbol: odd, exceptional: [1], blocks: [block], coveringSign },
      point,
      residue,
    );
    const terms = packet.differences[0];
    expect(
      terms.map((t) => t.theta.powers.find((p) => p.coordinate === 0)?.exponent.toString()),
    ).toEqual([String(2 * sign), String(-2 * sign)]);
    const phase = new Rational(1, field - sign);
    const value = packet.specialize({
      fieldSize: field,
      character: [1],
      eigenvalues: { z: phase },
    });
    const multiplier = new Rational(Number(coveringSign === -1), field - 1);
    const numerator = new Rational(1)
      .add(new Rational(Number(exchanged), 2))
      .add(multiplier.mul(Number(sign === -1)));
    const direct = api.dominoSpinCharacter(field, {
      dimension: 7,
      multiplier,
      exceptional: { phase: multiplier.div(2).add(new Rational(1, 4)), partition: [1] },
      blocks: [{ ...block, phase: numerator.div(field - sign) }],
    });
    const expected = direct.trace({
      ...point,
      ...point.domino,
      primary: [a, { ...b, phase }],
    }).difference;
    expect(expected.isZero).toBe(false);
    expect(value.differences).toEqual([expected]);
    expect(value.degree).toBe(direct.ordinary.constituentDegree.evaluate(field).toBigInt());
  }
});

it('retains a staircase transport on each exchanged source', () => {
  const block = { degree: 1, sign: 1, partition: [1], character: 'k', exchanged: false } as const;
  const a = { eigenvalue: 1, partition: [1], signs: [1] } as const;
  const b = { eigenvalue: -1, partition: [5, 1], signs: [-1, -1] } as const;
  const c = { ...markedCycle(1, 2), quadratic: 1 as const };
  const point = {
    ...marks,
    primary: [a, b, c],
    column: { plusOne: '1', minusOne: '4(2)' },
    transport: 1,
    cut: () => 1 as const,
  } as const;
  const label = { symbol: odd, exceptional: [2, 1], blocks: [block] } as const;
  const packet = expression(label, point, 3);
  const values = { fieldSize: 11, character: [0], eigenvalues: { z: new Rational(1, 5) } };
  expect(packet.differences[0]).toHaveLength(2);
  const [delta] = packet.specialize(values).differences;
  expect(delta.toCanonical(20)).toEqual([[4, ['0', '0', '0', '2', '0', '-2', '0', '2']]]);
  const multiplier = new Rational(1, 10);
  const direct = api.staircaseSpinCharacter(11, {
    dimension: 11,
    multiplier,
    exceptional: { phase: multiplier.div(2).add(new Rational(1, 4)), partition: label.exceptional },
    blocks: [{ ...block, phase: new Rational(0) }],
  });
  expect(delta).toEqual(
    direct.trace({ ...point, primary: [a, b, { ...c, phase: values.eigenvalues.z }] }).difference,
  );
  const opposite = expression(label, { ...point, staircaseTransport: () => -1 }, 3);
  expect(opposite.specialize(values).differences).toEqual([delta.scale(-1)]);
});

it('combines both fixed slots with a linear or unitary primary on positive covering pairs', () => {
  for (const [residue, field, sign] of [
    [7, 7, 1],
    [1, 9, -1],
  ] as const) {
    const block = { character: 'k', degree: 1, sign, exchanged: false, partition: [1] };
    const label = {
      symbol: [[1], []],
      coveringSign: 1,
      exceptional: [1],
      blocks: [block],
    } as const;
    const a = { eigenvalue: 1, partition: [3], signs: [1] } as const;
    const b = markedCycle(sign, 4);
    const phase = new Rational(1, field - sign);
    const point = {
      primary: [a, b],
      column: { plusOne: '2' },
      cut: () => 1 as const,
      transport: 1,
      ...marks,
    } as const;
    const packet = expression(label, point, residue);
    const result = packet.specialize({
      fieldSize: field,
      character: [1],
      eigenvalues: { z: phase },
    });
    const row = spinPacket(field, {
      ...label,
      kind: 'paired',
      blocks: [{ ...block, phase }],
      multiplier: new Rational(0),
    });
    const expected = row.values({ ...point, primary: [a, { ...b, phase }] });
    // The two paths may present i as ζ₄ or as ζ₁₂³.
    const conductor = 4 * (field - sign);
    const canonical = (p: api.CyclotomicHalfPolynomial) => p.toCanonical(conductor);
    expect(result.polynomials.map(canonical)).toEqual(expected.map(canonical));
    let scalar = i;
    if (sign === -1) {
      scalar = CyclotomicNumber.rootOfUnity(5).add(CyclotomicNumber.rootOfUnity(10, 3).mul(-1));
    }
    expect(canonical(result.differences[0])).toEqual(canonical(new Polynomial([scalar], 1.5)));
  }
});

// CTblLib O8+(3), 68–71. In the chosen primitive frame the two
// differences have disjoint regular supports. No triality label is used.
it('orders both positive-covering graph pairs by the marked pullback', () => {
  const label = { symbol: [[2], [0]], coveringSign: 1 } as const;
  for (const sign of [1, -1] as const) {
    const point = {
      ...marks,
      primary: [{ eigenvalue: 1, partition: [7, 1], signs: [sign, sign] }],
    } as const;
    const packet = expression(label, point, 3);
    const actual = packet.specialize(options(3));
    const top = Polynomial.of(q.neg());
    let expected = [top, zero];
    if (sign === -1) {
      expected = [zero, top];
    }
    expect(actual.differences).toEqual(expected);
    expect(actual.degree).toBe(2275n);
    expect(actual.values.map((v) => v.toBigInt()).sort((a, b) => Number(a - b))).toEqual([
      -2n,
      1n,
      1n,
      1n,
    ]);
  }
});

it('keeps the order-four phase of cyclic D and the two ambient forms', () => {
  const point = {
    ...marks,
    primary: [{ eigenvalue: 1, partition: [5, 1], signs: [1, 1] }],
  } as const;
  const label = { symbol: [[1], [0]], coveringSign: 1, exceptional: [1] } as const;
  for (const [residue, field, form, sign] of [
    [3, 3, 'nonsplit', -1],
    [5, 5, 'split', 1],
    [1, 9, 'split', 1],
    [3, 27, 'nonsplit', -1],
  ] as const) {
    const packet = expression(label, point, residue);
    expect(packet.form).toBe(form);
    const [a, b] = packet.specialize(options(field)).differences;
    expect(a.mul(a)).toEqual(Polynomial.of(q.pow(3).mul(sign)));
    expect(b).toEqual(zero);
  }
});

it('pairs the volume of the full spectrum before resolving relative forks', () => {
  const point = {
    ...marks,
    primary: [
      {
        degree: 1,
        sign: 1,
        element: symbolicElement('z', { fieldDegree: 1 }),
        quadratic: -1,
        partition: [6],
      },
    ],
    orientation: 'even',
    transport: 1,
    conjugateSpinor: 1,
  } as const;
  for (const matching of [1, -1] as const) {
    const label = { symbol: [[1], [1]], coveringSign: 1, matching, exceptional: [2] } as const;
    const packet = expression(label, point, 7);
    const z = new Rational(1, 6);
    const result = packet.specialize({ fieldSize: 7, eigenvalues: { z } });
    const index = Number(matching === 1);
    expect(result.differences[1 - index]).toEqual(zero);
    const delta = result.differences[index];
    expect(delta.mul(delta)).toEqual(Polynomial.of(q.pow(3).neg()));
    const direct = spinPacket(7, { ...label, kind: 'paired', multiplier: new Rational(0) });
    expect(result.polynomials).toEqual(
      direct.values({ ...point, primary: [{ ...point.primary[0], phase: z }] }),
    );
  }
});
