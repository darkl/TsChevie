import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const {
  ClassicalSymbol,
  CyclotomicHalfPolynomial: Polynomial,
  Rational,
  faithfulSpinPacketExpression,
  halfSpinOrbitValue,
  orthogonalSpinReturn,
  signedSpinCentre,
  signedSpinDiagonalCocycle,
  signedSpinPacketExpression,
  spinPacket,
  symbolicElement,
  q,
} = api;
const marks = { spinor: 1, lift: 1 } as const;
const comparison = { ...marks, transport: 1 } as const;
const direct = [
  [0, 2],
  [1, 3],
];
const crossed = [
  [0, 3],
  [1, 2],
];
const straight = [2, 3, 0, 1];
const reverse = [3, 2, 1, 0];
const positive = [2, 3, 1, 0];
const negative = [3, 2, 0, 1];
const sector = { symbol: [[3], [0]] } as const;
const orbit = {
  degree: 1,
  sign: 1,
  element: symbolicElement('z', { fieldDegree: 1 }),
  partition: [6],
  quadratic: -1,
} as const;
const free = { ...comparison, orientation: 'even', primary: [orbit] } as const;
const d8 = { symbol: [[0, 1, 2, 3], []] } as const;

function ordered(field: number, label: api.OrthogonalReturnParameter): api.OrthogonalReturnOrdered {
  const row = orthogonalSpinReturn(field, label);
  if (row.kind !== 'ordered') {
    throw new Error('Expected an unequal return');
  }
  return row;
}

// Defect zero, l=3, m=0. On this chosen end HΔ=Δ while h=−H.
// h_{V₀} has the positive comparison and h_{V₁} the opposite one.
it('recovers the raw cocycle by pulling back the marked difference on the selected end', () => {
  const diagonalCocycle = signedSpinDiagonalCocycle(sector, free, comparison, 5);
  expect(diagonalCocycle).toBe(1);
  const other = { ...sector, volume: 1 } as const;
  expect(signedSpinDiagonalCocycle(other, free, { ...comparison, spinor: -1 }, 5)).toBe(1);
  const label = { ...sector, diagonalCocycle };
  const row = faithfulSpinPacketExpression(label, free, 5);
  expect(row.centre.volumeActions).toEqual([straight, reverse]);
  expect(row.centre.halfSpin).toEqual([{ quotient: 1, volumeIndex: 0, orbits: direct }]);
  expect(signedSpinCentre({ ...label, volume: 1 }, 5)).toEqual(row.centre);
  expect(signedSpinPacketExpression(label, free, 5).centre).toEqual(row.centre);
  for (const fieldSize of [5, 13, 29]) {
    const phase = new Rational(1, fieldSize - 1);
    const point = { ...free, primary: [{ ...orbit, phase }] };
    const actual = ordered(fieldSize, label);
    expect(actual.diagonalCocycle(point, comparison)).toBe(1);
    expect(actual.centre).toEqual(row.centre);
    const packet = spinPacket(fieldSize, { ...label, kind: 'paired', multiplier: phase });
    const expected = [
      new Polynomial([1]).add(new Polynomial([-1], 1.5)),
      new Polynomial([1]).add(new Polynomial([1], 1.5)),
    ];
    expect(actual.halfSpin().lifting(point, comparison)).toEqual(expected);
    for (const member of [0, 1, 2, 3]) {
      const value = halfSpinOrbitValue(packet, { quotient: 1, member }, { volume: 0, point });
      expect(value).toEqual(expected[member % 2]);
    }
  }
});

// Transport both the class and the similitude by a square reflection.
// This exchanges V₀,V₁ and reverses the raw cocycle of the chosen h.
it('matches both volume kernels independently of the lattice and the two obstruction bits', () => {
  const label = { ...sector, orientation: -1, volume: 1, diagonalCocycle: 0 } as const;
  const selected = signedSpinCentre(label, 5);
  expect(selected.halfSpin).toEqual([{ quotient: 0, volumeIndex: 1, orbits: direct }]);
  const multiplier = new Rational(1, 4);
  const point = {
    ...free,
    orientation: 'odd',
    primary: [{ ...orbit, phase: multiplier }],
  } as const;
  const packet = spinPacket(5, { kind: 'paired', ...label, multiplier });
  expect(packet.centre).toEqual(selected);
  const actual = ordered(5, label);
  const onImage = { volume: 0, point } as const;
  const values = packet.values(point);
  const first = values[0].add(values[2]);
  const second = values[1].add(values[3]);
  expect(actual.diagonalCocycle(point, comparison)).toBe(0);
  expect(actual.halfSpin().lifting(point, comparison)).toEqual([first, second]);
  const offImage = {
    volume: 1,
    point: {
      ...comparison,
      free: [{ degree: 1, sign: 1, phase: new Rational(1, 8), partition: [6] }],
    },
  } as const;
  for (const member of [0, 2]) {
    const choice = { quotient: 0, member } as const;
    expect(halfSpinOrbitValue(packet, choice, onImage)).toEqual(first);
    expect(halfSpinOrbitValue(packet, choice, offImage).isZero).toBe(true);
  }
  expect(() => halfSpinOrbitValue(packet, { quotient: 1, member: 0 }, offImage)).toThrow(/descend/);
  for (const volume of [0, 1] as const) {
    for (const kernel of [0, 1] as const) {
      const determinant = new Rational(volume + kernel, 4);
      const bits = api.halfSpinObstruction(5, volume, [
        { degree: 1, sign: 1, dimension: 2, determinant },
      ]);
      expect(bits).toEqual({ volume, kernel });
      const [tensor] = api.halfSpinLeviValues(
        bits,
        [first, second],
        [second, first],
        api.CyclotomicNumber.of(-1),
      );
      expect(tensor.isZero).toBe(kernel === 1);
    }
  }
});

// CTblLib 1.3.11 ctoorth2.tbl, degree-1456 quartet over O8+(3).
// Three equal entries on the regular class do not determine the matching.
it('retains the action on a nonseparating column without identifying equal rows', () => {
  const label = { symbol: [[2], [0]] } as const;
  const primary = [{ eigenvalue: 1, partition: [7, 1], signs: [1, 1] }] as const;
  const point = { ...marks, primary };
  const element = symbolicElement('u', { fieldDegree: 2, norm: api.symbolicConstant(1) });
  const unitary = { ...orbit, sign: -1, partition: [4], element } as const;
  const anchor = { ...free, primary: [unitary] };
  const concrete = { ...anchor, primary: [{ ...unitary, phase: new Rational(1, 4) }] };
  expect(() => signedSpinDiagonalCocycle(label, point, marks, 3)).toThrow(/separat/);
  const bare = ordered(3, label);
  expect(() => bare.diagonalCocycle(point, marks)).toThrow(/separat/);
  const a = Polynomial.of(q.add(1)).scale(new Rational(1, 4));
  const b = a.add(Polynomial.of(q.neg()));
  // With an even-dimensional selected unitary space its central lift
  // acts trivially on this class. The other cocycle differs by z.
  for (const [volume, spinor] of [
    [0, 1],
    [1, -1],
  ] as const) {
    const pullback = { ...comparison, spinor };
    const frame = { ...label, volume };
    const diagonalCocycle = signedSpinDiagonalCocycle(frame, anchor, pullback, 3);
    expect(diagonalCocycle).toBe(0);
    expect(ordered(3, frame).diagonalCocycle(concrete, pullback)).toBe(diagonalCocycle);
    const marked = { ...frame, diagonalCocycle };
    const packet = spinPacket(3, { kind: 'paired', ...marked, multiplier: new Rational(1, 2) });
    expect(packet.values(point)).toEqual([b, a, a, a]);
    const [kernel] = packet.centre.halfSpin;
    expect(kernel.orbits).toEqual(direct);
    const signed = signedSpinPacketExpression(marked, point, 3);
    expect(signed.centre).toEqual(packet.centre);
    const value = halfSpinOrbitValue(packet, { quotient: 0, member: 0 }, { volume: 0, point });
    expect(value).toEqual(Polynomial.of(q.neg().add(1)).scale(new Rational(1, 2)));
  }
});

it('uses the transported reference at positive defect even when the requested class has zero support', () => {
  const primary = [
    { eigenvalue: 1, partition: [7, 3], signs: [-1, -1] },
    { eigenvalue: -1, partition: [5, 1], signs: [1, 1] },
  ] as const;
  const point = { ...marks, primary, conjugateSpinor: -1 } as const;
  const empty = {
    ...marks,
    primary: [{ eigenvalue: 1, partition: [7, 5, 3, 1], signs: [1, -1, 1, -1] }],
  } as const;
  expect(signedSpinDiagonalCocycle(d8, point, marks, 3)).toBe(1);
  expect(signedSpinDiagonalCocycle(d8, { ...point, conjugateLift: -1 }, marks, 3)).toBe(0);
  expect(ordered(27, d8).diagonalCocycle(point, marks)).toBe(1);
  const marked = { ...d8, diagonalCocycle: 1 } as const;
  expect(() => signedSpinDiagonalCocycle(marked, point, { ...marks, lift: -1 }, 3)).toThrow(
    /cocycle/,
  );
  // The two initial triangular spaces have centralizer dimensions 7 and 3.
  // Here the inversion phase is i. At the specified h-reference HΔ=−2i q⁵.
  const actual = ordered(3, marked);
  const trace = actual.trace(point);
  expect(trace.second.difference.toCanonical(4)).toEqual([[10, ['0', '-2']]]);
  const [plus, minus] = actual.halfSpin().lifting(point, marks);
  expect(plus.add(minus.scale(-1)).toCanonical(4)).toEqual([[10, ['0', '2']]]);
  const finite = spinPacket(3, { ...marked, kind: 'paired', multiplier: new Rational(1, 2) });
  for (const member of [0, 3]) {
    expect(halfSpinOrbitValue(finite, { quotient: 0, member }, { volume: 0, point })).toEqual(plus);
  }

  const packet = signedSpinPacketExpression(marked, empty, 3);
  expect(packet.differences).toEqual([[], []]);
  expect(packet.centre.halfSpin[0].orbits).toEqual(crossed);
  expect(packet.specialize({ fieldSize: 27, eigenvalues: {} }).centre).toEqual(packet.centre);
});

// The cyclic generator takes Δ,HΔ to HΔ,−Δ. This holds in both Witt
// forms and is unchanged by the determinant phase of an additional GU slot.
it('matches signed monomials on a mixed unitary orbit before specialization', () => {
  const element = symbolicElement('z', { fieldDegree: 2, norm: api.symbolicConstant(1) });
  const a = { eigenvalue: 1, partition: [5, 1], signs: [-1, -1] } as const;
  const b = { degree: 1, sign: -1, partition: [2], element, quadratic: -1 } as const;
  const block = { degree: 1, sign: -1, partition: [1], character: 'k', exchanged: true } as const;
  const label = { symbol: [[0, 1], []], exceptional: [1], blocks: [block], volume: 1 } as const;
  const pullback = { ...comparison, cut: (): 1 => 1 };
  const point = { ...pullback, primary: [a, b] };
  for (const [fieldSize, residue, form] of [
    [5, 5, 'split'],
    [11, 3, 'nonsplit'],
    [9, 1, 'split'],
    [27, 3, 'nonsplit'],
  ] as const) {
    const diagonalCocycle = signedSpinDiagonalCocycle(label, point, pullback, residue);
    expect(diagonalCocycle).toBe(1);
    const marked = { ...label, diagonalCocycle };
    const row = signedSpinPacketExpression(marked, point, residue);
    const inconsistent: api.SignedSpinPullback = {
      ...comparison,
      cut({ primaries }: api.PairedSpinCut<api.ExchangedSpinStart>) {
        if (primaries[0].inverse) {
          return -1;
        }
        return 1;
      },
    };
    expect(() => signedSpinDiagonalCocycle(label, point, inconsistent, residue)).toThrow(
      /common sign/,
    );
    expect(row.form).toBe(form);
    expect(row.differences.map((t) => t.length)).toEqual([0, 2]);
    expect(row.centre.halfSpin).toEqual([]);
    expect(row.centre.volumeActions).toEqual([negative, positive]);
    for (const image of row.centre.volumeActions ?? []) {
      expect(image.map((j) => image[j])).toEqual([1, 0, 3, 2]);
    }
    const phase = new Rational(1, fieldSize + 1);
    const multiplier = new Rational(1, fieldSize - 1);
    const dual = multiplier.add(new Rational(3, 2)).div(fieldSize + 1);
    const finite = ordered(fieldSize, {
      ...marked,
      multiplier,
      blocks: [{ ...block, phase: dual }],
    });
    const value = row.specialize({ fieldSize, character: [1], eigenvalues: { z: phase } });
    const input = { ...point, primary: [a, { ...b, phase }] };
    expect(finite.centre).toEqual(row.centre);
    expect(finite.diagonalCocycle(input, pullback)).toBe(1);
    expect(finite.trace(input).differences).toEqual(value.differences);
  }
});

it('applies the two independent relative ranks to the raw similitude in every odd residue', () => {
  for (const [l, m] of [
    [1, 0],
    [0, 1],
    [19, 14],
    [32, 23],
  ] as const) {
    const first: number[] = [];
    if (l > 0) {
      first.push(l);
    }
    const symbol = ClassicalSymbol.fromBipartition([first, []], 2).rows;
    const label = { symbol, exceptional: [1 + 2 * m], diagonalCocycle: 0 } as const;
    for (const residue of [1, 3, 5, 7] as const) {
      const centre = signedSpinCentre(label, residue);
      let actions = [positive, negative];
      if ((m + l * Number(residue % 4 === 1)) % 2 !== 0) {
        actions = [negative, positive];
      }
      expect(centre.volumeActions).toEqual(actions);
      expect(centre.halfSpin).toEqual([]);
    }
  }
});

it('rejects an unmarked comparison, a nonbinary cocycle and marks outside two faithful D pairs', () => {
  expect(signedSpinCentre(sector, 5).volumeActions).toBeUndefined();
  expect(() => signedSpinCentre({ ...sector, diagonalCocycle: 2 as 0 }, 5)).toThrow(/cocycle/);
  for (const label of [
    { symbol: [[1], [1]] },
    { symbol: [[0, 2], [1]] },
    { ...sector, coveringSign: 1 },
    { symbol: [[], []], exceptional: [4] },
  ] as const) {
    expect(() => signedSpinCentre({ ...label, diagonalCocycle: 0 }, 5)).toThrow(/unequal/);
  }
  expect(() =>
    spinPacket(5, { ...sector, kind: 'paired', multiplier: new Rational(0), diagonalCocycle: 1 }),
  ).toThrow(/unequal/);
});
