import { expect, it } from 'vitest';
import {
  faithfulGSpinCharacterExpression,
  rootdatum,
  q,
  Rational,
  spinClassFusion,
  symbolicConstant,
  symbolicElement,
  type SpinFusionProjection,
  type SpinClassFusion,
  type SpinClassFusionBranch,
  type SpinPacketOrbit,
} from '../src/index.js';

const start = { side: 0, spinor: 1, lift: 1 } as const;
const plus = { eigenvalue: 1, partition: [3, 1], signs: [1, 1] } as const;
const minus = { ...plus, eigenvalue: -1 } as const;

function masses(fusion: SpinClassFusion, branch: SpinClassFusionBranch): void {
  const { spinClasses, classIndex } = branch;
  for (const [i, member] of spinClasses.entries()) {
    expect(classIndex(member)).toBe(i);
    for (const quotient of [branch.projectiveOmega, ...branch.halfSpin]) {
      const positions = quotient.kernel.map((k) => classIndex(fusion.translate(member, k)));
      const orbit = quotient.orbits.find((o) => o.includes(i))!;
      expect(new Set(positions)).toEqual(new Set(orbit));
      expect(quotient.stabilizer).toEqual(quotient.kernel.filter((_, j) => positions[j] === i));
      expect(quotient.stabilizer.length * orbit.length).toBe(quotient.kernel.length);
      const centralizer = quotient.centralizerOrder;
      expect(
        centralizer.numerator.mul(orbit.length).mul(fusion.spinCentralizerOrder.denominator),
      ).toEqual(fusion.spinCentralizerOrder.numerator.mul(centralizer.denominator));
    }
  }
}

// CTblLib 1.3.11, 4.U4(3) over regular projective columns 16–19.
// Each fibre has four Spin classes of centralizer 108 over centralizer 27.
it('follows both halves of the order-four orbit on either rational Witt branch', () => {
  for (const residue of [1, 3, 5, 7] as const) {
    const row = spinClassFusion({ primary: [{ ...plus, partition: [5, 1] }] }, residue);
    const [branch] = row.branches;
    expect(row.fibre.form === 'split').toBe(residue % 4 === 1);
    expect(row.opposite?.primary).toEqual([{ ...minus, partition: [5, 1] }]);
    expect(branch.kind).toBe('distinct');
    expect(branch.spinClasses).toHaveLength(8);
    const next = row.translate(start, 'V0');
    expect(next).toEqual({ ...start, side: 1 });
    expect(row.translate(next, 'V0')).toEqual({ ...start, lift: -1 });
    expect(row.translate(next, 'V1')).toEqual(start);
    expect(branch.projectiveOmega.orbits).toEqual([
      [0, 1, 4, 5],
      [2, 3, 6, 7],
    ]);
    expect(branch.halfSpin).toEqual([]);
    expect(row.soCentralizerOrder).toEqual(q.pow(3).mul(2));
    expect(row.spinCentralizerOrder.equals(q.pow(3).mul(4))).toBe(true);
    expect(branch.projectiveOmega.centralizerOrder.equals(q.pow(3))).toBe(true);
    expect(branch.projectiveOmega.centralizerOrder.evaluate(3).toBigInt()).toBe(27n);
    masses(row, branch);
  }
});

// The split D4 order and the CTblLib 1.3.11 O8+(3) identity centralizer.
// Each half-spin image has twice this order, before adjoining the other rational coset.
it('recovers the exact group order in every central quotient at the identity', () => {
  const one = { ...plus, partition: Array<number>(8).fill(1), signs: [1] } as const;
  const row = spinClassFusion({ primary: [one] }, 3);
  const order = q.pow(12).mul(q.pow(2).sub(1)).mul(q.pow(4).sub(1).pow(2)).mul(q.pow(6).sub(1));
  expect(row.soCentralizerOrder).toEqual(order);
  const [branch] = row.branches;
  expect(branch.projectiveOmega.orbits).toEqual([[0, 1, 2, 3]]);
  expect(branch.projectiveOmega.centralizerOrder.evaluate(3).toBigInt()).toBe(4952179814400n);
  for (const image of branch.halfSpin) {
    expect(image.orbits).toHaveLength(2);
    expect(image.centralizerOrder.numerator).toEqual(order);
    expect(image.centralizerOrder.denominator).toBe(2n);
  }
  const back = spinClassFusion(row.opposite!, 3);
  expect(back.opposite?.primary).toEqual(row.projection.primary);
  masses(row, branch);
});

it('pairs repeated primary types before counting possible reversal residues', () => {
  const repeated = ['a', 'b', 'c'].map((name) => ({ ...free(name, -1), partition: [2] }));
  const pair = spinClassFusion({ primary: repeated.slice(0, 2), orientation: 'even' }, 1);
  expect(pair.branches.map((b) => b.reversalResidues)).toEqual([[0], []]);
  const odd = spinClassFusion({ primary: repeated, orientation: 'even' }, 1);
  expect(odd.branches.map((b) => b.kind)).toEqual(['distinct']);
  const unbalanced = [...repeated, { ...free('d', 1), partition: [2] }];
  const changed = spinClassFusion({ primary: unbalanced, orientation: 'even' }, 7);
  expect(changed.branches.map((b) => b.kind)).toEqual(['distinct']);
  const forced = spinClassFusion(
    { primary: [repeated[0], pair.opposite!.primary[0]], orientation: 'even' },
    1,
  );
  expect(forced.branches.map((b) => b.kind)).toEqual(['fixed']);
  expect(forced.branches[0].projectiveOmega.stabilizer).toEqual(['1', 'V0']);
});

it('keeps the vector kernel alone in type B and when the volumes are not rational', () => {
  for (const partition of [[5], [7, 1]]) {
    const signs: (1 | -1)[] = [-1];
    if (partition.length === 2) {
      signs.push(1);
    }
    const row = spinClassFusion({ primary: [{ ...plus, partition, signs }] }, 3);
    expect(row.opposite).toBeUndefined();
    const [branch] = row.branches;
    expect(branch.kind).toBe('no-volume');
    expect(branch.projectiveOmega.kernel).toEqual(['1', 'z']);
    expect(branch.halfSpin).toEqual([]);
    expect(() => row.translate(start, 'V0')).toThrow(/volume/i);
    masses(row, branch);
  }
});

it('checks primitive determinants even at equal partitions, retaining the two independent obstructions', () => {
  const same = spinClassFusion({ primary: [plus, minus] }, 3);
  const [fixed] = same.branches;
  expect(fixed.kind).toBe('fixed');
  expect(fixed.spinClasses).toHaveLength(2);
  expect(fixed.projectiveOmega.stabilizer).toEqual(['1', 'z', 'V0', 'V1']);
  expect(fixed.projectiveOmega.centralizerOrder.equals(q.pow(4).mul(8))).toBe(true);
  masses(same, fixed);
  const row = spinClassFusion({ primary: [plus, { ...minus, signs: [-1, -1] }] }, 3, {
    spinor: -1,
    lift: 1,
  });
  const [branch] = row.branches;
  expect(branch.kind).toBe('distinct');
  expect(branch.halfSpin.map((h) => h.orbits)).toEqual([
    [
      [0, 3],
      [1, 2],
    ],
    [
      [0, 2],
      [1, 3],
    ],
  ]);
  for (const volume of [0, 1] as const) {
    for (const kernel of [0, 1] as const) {
      const marked = { ...start, obstruction: { volume, kernel } };
      const next = row.translate(marked, 'V1');
      expect(next).toEqual({ ...marked, side: 1, spinor: -1, lift: -1 });
      expect(row.translate(next, 'V1')).toEqual(marked);
      if (volume === 1) {
        expect(() => branch.classIndex(next)).toThrow(/rational Spin image/);
      } else {
        expect(branch.classIndex(next)).toBe(2);
      }
    }
  }
  masses(row, branch);
});

it('transports a mixed class with a changed opposite origin and a visible spinor sign', () => {
  const primary = [plus, minus, { ...free('x', -1), partition: [2] }];
  const row = spinClassFusion({ primary }, 5, { spinor: -1, lift: -1 });
  const branch = row.specialize({ fieldSize: 5, eigenvalues: { x: new Rational(1, 4) } });
  expect(branch.kind).toBe('fixed');
  expect(branch.spinClasses).toHaveLength(2);
  expect(row.soCentralizerOrder).toEqual(q.pow(5).mul(8).mul(q.sub(1)));
  expect(branch.classIndex({ ...start, side: 1 })).toBe(1);
  expect(branch.classIndex(row.translate(start, 'V0'))).toBe(0);
  expect(branch.classIndex(row.translate(start, 'V1'))).toBe(0);
  expect(row.specialize({ fieldSize: 13, eigenvalues: { x: new Rational(1, 12) } }).kind).toBe(
    'distinct',
  );
  masses(row, branch);
});

it('distinguishes both very-even ends and both quotient lattices with exact symplectic factors', () => {
  const a = { eigenvalue: 1, partition: [2, 2], signs: [] } as const;
  for (const orientation of ['even', 'odd'] as const) {
    const row = spinClassFusion({ primary: [a, { ...a, eigenvalue: -1 }], orientation }, 5);
    const [branch] = row.branches;
    expect(branch.kind).toBe('fixed');
    expect(row.soCentralizerOrder).toEqual(q.pow(4).mul(q.pow(2).sub(1).pow(2)));
    const stabilizing = Number(orientation === 'odd');
    expect(branch.projectiveOmega.stabilizer).toEqual(['1', 'V' + stabilizing]);
    expect(branch.halfSpin[stabilizing].orbits).toEqual([[0], [1], [2], [3]]);
    expect(branch.halfSpin[1 - stabilizing].orbits).toEqual([
      [0, 1],
      [2, 3],
    ]);
    masses(row, branch);
  }
});

function free(name: string, quadratic: 1 | -1): SpinPacketOrbit {
  return {
    degree: 1,
    partition: [1],
    sign: 1,
    quadratic,
    element: symbolicElement(name, { fieldDegree: 1 }),
  };
}

it('resolves symbolic negation by proper transport, distinguishing inverse starts at equal orbit sizes', () => {
  const primary = [free('a', -1), free('b', -1), free('c', 1), free('d', 1)];
  const row = spinClassFusion({ primary, orientation: 'even' }, 1);
  expect(row.conditions.length).toBeGreaterThan(0);
  expect(row.matches[0].map((m) => [m.target, m.inverse, m.reversals])).toEqual([
    [1, false, 0],
    [1, true, 1],
  ]);
  expect(row.branches.map((b) => b.kind).sort()).toEqual(['distinct', 'fixed', 'fixed']);
  expect(row.soCentralizerOrder).toEqual(q.sub(1).pow(4));
  const at = (b: number, d: number) =>
    row.specialize({
      fieldSize: 17,
      eigenvalues: {
        a: new Rational(1, 16),
        b: new Rational(b, 16),
        c: new Rational(2, 16),
        d: new Rational(d, 16),
      },
    });
  expect(at(9, 10).projectiveOmega.stabilizer).toEqual(['1', 'V0']);
  expect(at(7, 10).projectiveOmega.stabilizer).toEqual(['1', 'V1']);
  expect(at(7, 6).projectiveOmega.stabilizer).toEqual(['1', 'V0']);
  expect(at(3, 10).kind).toBe('distinct');
  expect(() => at(15, 10)).toThrow(/regularity/);
  expect(() => at(4, 10)).toThrow(/quadratic/);
  for (const branch of row.branches) {
    masses(row, branch);
  }
});

it('separates an improper unitary match from SO conjugacy in odd rank', () => {
  const block = {
    ...free('a', 1),
    sign: -1,
    partition: [3],
    element: symbolicElement('a', { fieldDegree: 2, norm: symbolicConstant(1) }),
  } as const;
  const row = spinClassFusion({ primary: [block], orientation: 'even' }, 7);
  const branch = row.specialize({ fieldSize: 7, eigenvalues: { a: new Rational(1, 4) } });
  expect(branch.kind).toBe('distinct');
  expect(row.soCentralizerOrder).toEqual(q.pow(2).mul(q.add(1)));
  expect(row.fibre.form).toBe('nonsplit');
  masses(row, branch);
});

it('retains the field residue, signed returns and half-spin dual index at large rank', () => {
  const single = { ...free('x', -1), partition: [18] } as const;
  const row = spinClassFusion({ primary: [single], orientation: 'odd' }, 3);
  expect(row.opposite?.primary).toMatchObject([{ sign: 1, quadratic: 1, partition: [18] }]);
  expect(row.branches).toHaveLength(1);
  expect(row.branches[0].halfSpin.map((h) => h.volumeIndex)).toEqual([1, 0]);
  expect(row.soCentralizerOrder).toEqual(q.pow(17).mul(q.sub(1)));
  expect(() => row.specialize({ fieldSize: 9, eigenvalues: { x: new Rational(1, 8) } })).toThrow(
    /residue/,
  );
  const u = {
    ...single,
    degree: 2,
    sign: -1,
    element: symbolicElement('b', { fieldDegree: 4, norm: symbolicConstant(1), normToDegree: 2 }),
  } as const;
  const mixed = spinClassFusion({ primary: [single, u], orientation: 'even' }, 3);
  expect(mixed.opposite?.primary).toMatchObject([{ quadratic: 1 }, { quadratic: 1 }]);
  expect(mixed.soCentralizerOrder).toEqual(
    row.soCentralizerOrder.mul(q.pow(34)).mul(q.pow(2).add(1)),
  );
  masses(mixed, mixed.branches[0]);
});

// Over F₉, −a=b^q with b=32/82, and −b=(a^q)^{-1}. At degree
// two both arrows cross one side. The degree-one pair contributes 0 or 2.
it('counts the unitary wrap on a nonprime branch and tests the actual volume index', () => {
  function unitary(name: string, degree: number, quadratic: 1 | -1): SpinPacketOrbit {
    const element = symbolicElement(name, {
      fieldDegree: 2 * degree,
      norm: symbolicConstant(1),
      normToDegree: degree,
    });
    return { degree, sign: -1, element, quadratic, partition: [1] };
  }
  const primary = [
    unitary('a', 2, -1),
    unitary('b', 2, 1),
    unitary('c', 1, -1),
    unitary('d', 1, 1),
  ];
  const row = spinClassFusion({ primary, orientation: 'even' }, 1);
  const at = (d: number) =>
    row.specialize({
      fieldSize: 9,
      eigenvalues: {
        a: new Rational(1, 82),
        b: new Rational(32, 82),
        c: new Rational(1, 10),
        d: new Rational(d, 10),
      },
    });
  expect(row.matches[0].map((t) => t.reversals)).toEqual([0, 2, 1, 1]);
  expect(row.soCentralizerOrder).toEqual(q.pow(2).add(1).mul(q.add(1)).pow(2));
  expect(at(6).projectiveOmega.stabilizer).toEqual(['1', 'V0']);
  expect(at(4).projectiveOmega.stabilizer).toEqual(['1', 'V1']);
  expect(at(6).halfSpin[1].stabilizer).toEqual(['1', 'V0']);
  expect(at(4).halfSpin[0].stabilizer).toEqual(['1', 'V1']);
  const back = spinClassFusion(row.opposite!, 1);
  expect(back.fibre.form).toEqual(row.fibre.form);
  expect(back.opposite?.primary.map((p) => 'element' in p && p.element.expression)).toEqual(
    primary.map((b) => b.element.expression),
  );
  masses(row, at(6));
  masses(row, at(4));
});

it('detects the linear self-match halfway round a primitive orbit', () => {
  const block = {
    ...free('x', 1),
    element: symbolicElement('x', { fieldDegree: 2 }),
    degree: 2,
    partition: [3],
  };
  const row = spinClassFusion({ primary: [block], orientation: 'even' }, 1);
  expect(row.matches[0]).toMatchObject([{ target: 0, power: 1, inverse: true, reversals: 6 }]);
  const at = (order: number) =>
    row.specialize({ fieldSize: 9, eigenvalues: { x: new Rational(1, order) } });
  expect(at(20).projectiveOmega.stabilizer).toEqual(['1', 'V0']);
  expect(at(40).kind).toBe('distinct');
  expect(() => at(5)).toThrow(/regularity/);
});

// In the marked SO4 torus the four even signed permutations of
// (1/2,3/2) at phases (1/12,9/12) sum to 1−2. Only b crosses one turn.
it('converts the transported lift to the reduced half determinant of the ordinary evaluator', () => {
  const primary = [free('a', -1), free('b', -1)];
  const options = {
    fieldSize: 13,
    eigenvalues: { a: new Rational(1, 12), b: new Rational(9, 12) },
  };
  for (const orientation of ['even', 'odd'] as const) {
    const row = spinClassFusion({ primary, orientation }, 5);
    const conversion = row.oppositeLift!;
    expect(conversion.powers.map((p) => p.exponent.toString())).toEqual([
      '(1)/2',
      '(-1)/2',
      '1',
      '(1)/2',
      '(-1)/2',
    ]);
    const lift = conversion.specialize(options);
    expect(lift === -1).toBe(orientation === 'even');
    const label = {
      factors: ['k', 'l'].map((character) => ({
        degree: 1,
        sign: 1 as const,
        partition: [1],
        character,
      })),
      multiplierCharacter: 'm',
    };
    function value(point: SpinFusionProjection, sign: 1 | -1) {
      const cycles = point.primary.flatMap((p) =>
        'element' in p
          ? [{ length: p.degree, sign: p.sign, element: p.element, multiplicity: 1 }]
          : [],
      );
      return faithfulGSpinCharacterExpression(rootdatum('so', 4), label, {
        vector: { kind: 'even-orthogonal', stratum: 'semisimple-cycles', cycles, orientation },
        lift: sign,
      }).specialize({ ...options, character: [1, 2, 1] });
    }
    const first = value(row.projection, 1);
    if (orientation === 'even') {
      expect(first.value.toBigInt()).toBe(-1n);
    }
    const second = value(row.opposite!, lift);
    expect(second.polynomial).toEqual(first.polynomial.scale(first.centre.volumes![0]));
  }
});
