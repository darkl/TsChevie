import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const {
  CyclotomicNumber,
  CyclotomicHalfPolynomial: Polynomial,
  Rational,
  rootdatum,
  signedSpinCentre,
  signedSpinPacketExpression,
  faithfulGSpinCharacterExpression,
  vectorSpinCharacterExpression,
  orthogonalCharacterExpression,
} = api;
const i = CyclotomicNumber.rootOfUnity(4);
const one = CyclotomicNumber.of(1);
const zero = new Rational(0);
const even = {
  kind: 'even-orthogonal',
  stratum: 'semisimple-cycles',
  cycles: [],
  orientation: 'unique',
} as const;
const split = { rank: 4, form: 'split' } as const;
const minus = { ...even, minusOne: split } as const;
const linear = { degree: 1, sign: 1, partition: [1], character: 'k' } as const;
const regular = {
  primary: [{ eigenvalue: 1, partition: [7, 1], signs: [1, 1] }],
  spinor: 1,
  lift: 1,
} as const;
const c = { symbol: [[2], [0]] } as const;
const u = { symbol: [[1], [1]] } as const;
const alpha = { symbol: [[], []] } as const;
const options = (fieldSize: number, ...character: number[]) => ({
  fieldSize,
  character,
  eigenvalues: {},
});

// On the degree-four linear torus the character at −I is (−1)^k.
// The norm coordinate is independent and restricts trivially to Spin.
it('filters the three quotients on the same full vector spectrum at formal q', () => {
  const source = orthogonalCharacterExpression(
    rootdatum('so', 8),
    {
      factors: [{ ...linear, degree: 4 }],
    },
    minus,
  );
  const row = vectorSpinCharacterExpression(source, {
    norm: api.symbolicConstant(1),
    normCharacter: 't',
  });
  const phase = { weights: [2, 0], offset: 0, modulus: 4 };
  expect(row.centralConditions.map((b) => b.residue)).toEqual([1, 3, 5, 7]);
  for (const branch of row.centralConditions) {
    expect(branch.volume).toEqual(phase);
    expect(branch.projectiveOmega).toEqual(phase);
    expect(branch.halfSpin.map((b) => b.eligible)).toEqual([phase, phase]);
  }
  for (const k of [1, 2]) {
    const value = row.specialize(options(3, k, 1));
    const sign = one.mul((-1) ** k);
    expect(value.centre.volumes).toEqual([sign, sign]);
    expect(value.centre.projectiveOmega).toBe(k === 2);
    expect(value.centre.halfSpin).toHaveLength(2 * Number(k === 2));
    expect(value.polynomial).toEqual(Polynomial.of(row.degree).scale(sign));
    const packet = api.spinPacket(3, {
      kind: 'vector',
      row: source.character,
      dimension: 8,
      character: [k],
    });
    expect(packet.centre).toEqual(value.centre);
  }
});

it('tests −I only on the rational spinor kernel in either D form', () => {
  for (const form of ['split', 'nonsplit'] as const) {
    let group: api.RootDatum | api.RootDatumCoset = rootdatum('so', 6);
    if (form === 'nonsplit') {
      group = rootdatum('so-', 6);
    }
    const source = orthogonalCharacterExpression(
      group,
      {
        factors: [],
        residual: { rank: 3, form, characterIndex: 0 },
        spinorTwist: true,
      },
      { ...even, plusOne: { rank: 3, form } },
    );
    const row = vectorSpinCharacterExpression(source);
    for (const b of row.centralConditions) {
      expect(b.projectiveOmega).toBe(true);
      expect(b.halfSpin).toEqual([]);
      expect(b.volume !== undefined).toBe((b.residue % 4 === 1) === (form === 'split'));
    }
    for (const q of [3, 5, 7, 9]) {
      const { centre } = row.specialize(options(q));
      expect(centre.projectiveOmega).toBe(true);
      expect(centre.volumes !== undefined).toBe((q % 4 === 1) === (form === 'split'));
    }
  }
});

// In D4 the doubled quadratic source contributes m(q−1) quarters,
// and the linear return contributes 2k−2m. Reversing one coordinate
// interchanges the two volume characters. Compare the actual −I column.
it('keeps the full nonsquare return congruence with both orientations and a norm twist', () => {
  const label = {
    symbol: [[1], [0]],
    constituent: '+' as const,
    multiplierCharacter: 'm',
    normCharacter: 't',
    factors: [{ ...linear, degree: 2 }],
  } as const;
  for (const orientation of [1, -1] as const) {
    const row = faithfulGSpinCharacterExpression(
      rootdatum('so', 8),
      { ...label, orientation },
      { vector: minus, lift: 1 },
    );
    for (const branch of row.centralConditions) {
      const offset = (branch.residue + 1 + 1 - orientation) % 4;
      const volume = { weights: [2, 0, 0], offset, modulus: 4 };
      expect(branch.volume).toEqual(volume);
      expect(branch.projectiveOmega).toBe(false);
      expect(branch.halfSpin.map((b) => b.eligible)).toEqual([
        volume,
        { ...volume, offset: (offset + 2) % 4 },
      ]);
    }
    for (const [field, k, m] of [
      [5, 2, 1],
      [7, 2, 3],
      [9, 1, 3],
      [27, 2, 1],
    ] as const) {
      const value = row.specialize(options(field, k, m, 1));
      const sign = orientation * (-1) ** (k + (field - 3) / 2);
      const rho = Number(sign === -1);
      expect(value.centre.projectiveOmega).toBe(false);
      expect(value.centre.volumes).toEqual([one.mul(sign), one.mul(-sign)]);
      expect(value.centre.halfSpin).toEqual([{ quotient: rho, volumeIndex: rho }]);
      expect(value.polynomial).toEqual(Polynomial.of(row.degree).scale(sign));
      const packet = api.generalSpinCharacter(field, {
        kind: 'faithful',
        orientation,
        symbol: label.symbol,
        multiplier: new Rational(m, field - 1),
        twist: 1,
        factors: [
          { degree: 2, sign: 1, partition: [1], phase: new Rational(k, field * field - 1) },
        ],
      });
      expect(packet.centre).toEqual(value.centre);
    }
  }
});

// CTblLib 4.U4(3) has four degree-224 rows per faithful sector.
// The two primitive marks and the central translate fix the ratio,
// independently of naming the two generators of the C4 centre.
it('retains the actual order-four phase without treating a volume as an involution', () => {
  const label = { symbol: [[0, 1], []], exceptional: [1] } as const;
  const point = { ...regular, primary: [{ ...regular.primary[0], partition: [5, 1] }] } as const;
  const packet = api.faithfulSpinPacketExpression(label, point, 3);
  const translated = api.faithfulSpinPacketExpression(
    label,
    {
      ...point,
      primary: [{ ...point.primary[0], eigenvalue: -1 }],
    },
    3,
  );
  expect(packet.specialize(options(3)).degree).toBe(224n);
  expect(packet.centre.volumes).toEqual([i.mul(-1), i]);
  expect(packet.centre.halfSpin).toEqual([]);
  expect(packet.centre.projectiveOmega).toBe(false);
  expect(translated.differences[0]).toEqual(packet.differences[0].scale(i.mul(-1)));
  for (const residue of [1, 3, 5, 7] as const) {
    const centre = signedSpinCentre(label, residue);
    expect(centre.volumes?.[0].mul(centre.volumes[0])).toEqual(one.mul(-1));
    expect(signedSpinCentre({ ...label, volume: 1 }, residue)).toEqual(centre);
    const vector = signedSpinCentre(
      { symbol: [[1], [0]], exceptional: [1], coveringSign: 1 },
      residue,
    );
    expect(vector.projectiveOmega).toBe(residue === 1 || residue === 3);
    expect(vector.halfSpin).toEqual([]);
  }
});

it('separates the lifting bit, weight lattice and actual diagonal orbits', () => {
  const label = { ...c, coveringSign: 1 } as const;
  const row = signedSpinPacketExpression(label, regular, 3);
  expect(row.centre.projectiveOmega).toBe(true);
  expect(row.centre.halfSpin).toEqual([
    {
      volumeIndex: 0,
      quotient: 0,
      orbits: [
        [0, 2],
        [1, 3],
      ],
    },
    {
      volumeIndex: 1,
      quotient: 1,
      orbits: [
        [0, 3],
        [1, 2],
      ],
    },
  ]);
  const finite = api.spinPacket(3, { ...label, kind: 'paired', multiplier: zero });
  expect(finite.centre).toEqual(row.centre);
  const orbit = row.centre.halfSpin[0].orbits?.[0];
  if (orbit?.length !== 2) {
    throw new Error('Expected an induced orbit');
  }
  const result = row.specialize(options(3));
  const argument = { volume: 0, point: { ...regular, column: { plusOne: '71(2)' } } } as const;
  const value = api.halfSpinOrbitValue(finite, orbit, argument);
  expect(value).toEqual(result.polynomials[0].add(result.polynomials[2]));
  expect(api.halfSpinOrbitValue(finite, { quotient: 0, member: 2 }, argument)).toEqual(value);
  const nonlifting = {
    volume: 1,
    point: {
      free: [{ phase: new Rational(1, 4), degree: 1, sign: 1, partition: [4] }],
      spinor: 1,
      lift: 1,
    },
  } as const;
  expect(api.halfSpinOrbitValue(finite, { quotient: 1, member: 3 }, nonlifting).isZero).toBe(true);
  expect(() => api.halfSpinOrbitValue(finite, { quotient: 1, member: 4 }, argument)).toThrow(
    /member/,
  );
  // The two covers and the nonlifting coset involve three distinct decisions.
  const stable = api.spinPacket(3, { ...u, kind: 'paired', multiplier: zero });
  expect(() => api.halfSpinOrbitValue(stable, { quotient: 0, member: 1 }, argument)).toThrow(
    /stable/,
  );
  const four = api.spinPacket(3, { ...c, kind: 'paired', multiplier: new Rational(1, 2) });
  expect(four.centre).toEqual(signedSpinCentre(c, 3));
  expect(four.centre.halfSpin).toEqual([{ quotient: 0, volumeIndex: 0 }]);
  expect(() => api.halfSpinOrbitValue(four, { quotient: 1, member: 0 }, nonlifting)).toThrow(
    /descend/,
  );
  expect(() => api.halfSpinOrbitValue(four, { quotient: 0, member: 0 }, nonlifting)).toThrow(
    /marked diagonal/,
  );
  expect(result.degree).toBe(2275n);
  const fork = signedSpinCentre({ ...u, coveringSign: 1, exceptional: [2] }, 3);
  expect(fork.halfSpin).toEqual([
    { quotient: 0, volumeIndex: 1, orbits: [[0], [1], [2, 3]] },
    { quotient: 1, volumeIndex: 0, orbits: [[0, 1], [2], [3]] },
  ]);
  const reverse = signedSpinCentre({ ...u, coveringSign: 1, matching: -1, exceptional: [2] }, 3);
  expect(reverse.halfSpin.map((b) => b.orbits)).toEqual(
    [...fork.halfSpin].reverse().map((b) => b.orbits),
  );
});

it('separates the action of a negator from the full volume pairing on additional four-sets', () => {
  const block = { ...linear, exchanged: false };
  const base = { ...alpha, exceptional: [4] } as const;
  expect(signedSpinCentre(base, 3).halfSpin).toEqual([
    { quotient: 0, volumeIndex: 0, orbits: [[0], [1]] },
  ]);
  // For q=5 the separate linear pair contributes (−1)^((q−1)/2−1).
  const extended = { ...base, blocks: [block] };
  expect(signedSpinCentre(extended, 5).halfSpin).toEqual([
    { quotient: 0, volumeIndex: 1, orbits: [[0, 1]] },
  ]);
  expect(signedSpinCentre(extended, 3).halfSpin).toEqual([
    { quotient: 1, volumeIndex: 0, orbits: [[0], [1]] },
  ]);
  // Check against the original signed-permutation lattice tests at actual dual points.
  for (const [q, residue] of [
    [5, 5],
    [27, 3],
  ] as const) {
    const multiplier = new Rational(1, q - 1);
    const blocks = [{ phase: zero, sign: 1, degree: 1, partition: [1] }] as const;
    const selection = signedSpinCentre(extended, residue);
    const finite = api.spinPacket(q, { ...base, kind: 'paired', multiplier, blocks });
    expect(finite.centre).toEqual(selection);
    const choice = api.halfSpinCharacter(q, {
      dimension: 12,
      multiplier,
      end: 1,
      dualLift: 1,
      blocks,
      quotient: selection.halfSpin[0].quotient,
      exceptional: { phase: multiplier.div(2).add(new Rational(1, 4)), partition: [4] },
    });
    expect(choice.kind === 'individual').toBe(q === 5);
  }
  const reflected = signedSpinCentre({ ...extended, orientation: -1 }, 5);
  expect(reflected.halfSpin).toEqual([{ quotient: 1, volumeIndex: 0, orbits: [[0, 1]] }]);
  const huge = {
    ...u,
    exceptional: [14],
    blocks: [{ ...block, degree: 29, sign: -1, exchanged: true, partition: [3, 2] }],
  } as const;
  expect(signedSpinCentre(huge, 7).halfSpin).toHaveLength(1);
  expect(signedSpinCentre({ ...huge, symbol: [[0, 4], [2]] }, 7).halfSpin).toEqual([]);
});

// On V₀ the degree-two linear primary contributes 2k−2m and
// a unitary line contributes −2l+m. At odd D rank one must keep m mod 4.
it('reads the cyclic volume from the reduced multiplier and the two different return tori', () => {
  const vector = { ...even, minusOne: { rank: 3, form: 'nonsplit' } } as const;
  const factors = [
    { ...linear, degree: 2 },
    { ...linear, sign: -1, character: 'l' },
  ] as const;
  const label = { factors, multiplierCharacter: 'm' };
  const row = faithfulGSpinCharacterExpression(rootdatum('so-', 6), label, { vector, lift: 1 });
  const phase = { weights: [2, 2, 3], offset: 0, modulus: 4 };
  expect(row.centralConditions.map((b) => b.volume)).toEqual([undefined, phase, undefined, phase]);
  for (const [m, value] of [
    [1, i],
    [3, i.mul(-1)],
    [7, i],
    [-3, i.mul(-1)],
  ] as const) {
    const result = row.specialize(options(7, 2, 1, m));
    expect(result.centre.volumes).toEqual([value, value.mul(-1)]);
    expect(result.centre.halfSpin).toEqual([]);
    expect(result.polynomial).toEqual(Polynomial.of(row.degree).scale(value));
  }
  const repeated = [factors[0], { ...factors[1], partition: [1, 1] }];
  const doubled = faithfulGSpinCharacterExpression(
    rootdatum('so', 8),
    { ...label, factors: repeated },
    { vector: minus, lift: 1 },
  );
  for (const branch of doubled.centralConditions) {
    expect(branch.volume).toEqual({ weights: [2, 0, 0], offset: 0, modulus: 4 });
  }
  const value = doubled.specialize(options(7, 2, 1, 3));
  expect(value.centre.volumes).toEqual([one, one.mul(-1)]);
  expect(value.polynomial).toEqual(Polynomial.of(doubled.degree));
});

it('keeps both nonsplit even-rank and odd-dimensional images free of volume tests', () => {
  const point = { ...even, plusOne: { rank: 4, form: 'nonsplit' } } as const;
  const group = rootdatum('so-', 8);
  const label = { factors: [{ ...linear, degree: 4, sign: -1 }] } as const;
  const vector = vectorSpinCharacterExpression(orthogonalCharacterExpression(group, label, point));
  const faithful = faithfulGSpinCharacterExpression(
    group,
    { ...label, multiplierCharacter: 'm' },
    {
      vector: point,
      lift: 1,
    },
  );
  for (const branch of vector.centralConditions) {
    expect(branch).toEqual({ residue: branch.residue, projectiveOmega: true, halfSpin: [] });
  }
  for (const branch of faithful.centralConditions) {
    expect(branch).toEqual({ residue: branch.residue, projectiveOmega: false, halfSpin: [] });
  }
  expect(vector.specialize(options(9, 1)).centre.volumes).toBeUndefined();
  expect(faithful.specialize(options(9, 1, 1)).centre.volumes).toBeUndefined();
  for (const sign of [1, -1] as const) {
    const label = { symbol: [[31], []], coveringSign: sign } as const;
    expect(signedSpinCentre(label, 7)).toEqual({
      coveringSign: sign,
      projectiveOmega: sign === 1,
      halfSpin: [],
    });
  }
});

// The two rank-four constituents have degree 560 in the cube fixture
// for 2.O8+(3). Check both volume lattices against the actual lift test.
it('matches the quotient lattice of the pure type A pairs including the staircase', () => {
  const multiplier = new Rational(1, 2);
  for (const orientation of [1, -1] as const) {
    for (const partition of [[4], [3, 2, 1]] as const) {
      const selection = signedSpinCentre({ ...alpha, exceptional: partition, orientation }, 3);
      const [kernel] = selection.halfSpin;
      expect(kernel.quotient).toBe(Number(orientation === -1));
      expect(kernel.orbits).toEqual([[0], [1]]);
      const dimension = 2 * partition.reduce<number>((a, b) => a + b, 0);
      const choice = {
        dimension,
        end: orientation,
        dualLift: 1,
        multiplier,
        exceptional: { phase: multiplier, partition },
        blocks: [],
      } as const;
      const quotient = api.halfSpinCharacter(3, { ...choice, quotient: kernel.quotient });
      if (dimension === 8) {
        expect(quotient.kind).toBe('domino');
        expect(quotient.ordinary.constituentDegree.evaluate(3).toBigInt()).toBe(560n);
      } else {
        expect(quotient.kind).toBe('staircase');
      }
      const packet = api.spinPacket(3, {
        ...alpha,
        kind: 'paired',
        exceptional: partition,
        orientation,
        multiplier,
      });
      expect(packet.centre).toEqual(selection);
    }
  }
});
