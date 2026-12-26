import { expect, it } from 'vitest';
import * as a from '../../src/index.js';
import { goOuterDatum } from '../fixtures/OrthogonalSimilitudes.ts';
import { nonsplitOuter, splitOuter } from '../fixtures/OuterO12.js';

const { evenOrthogonalOuterClassTypes: catalog, q, rootdatum, Rational } = a;
const unitary = { degree: 1, sign: -1, partition: [1] } as const;
const mirror = { fixed: 'reflection', primary: [] } as const;

it('reads the translated binary coordinate and distinguishes the two isolated forms', () => {
  for (const [form, complement] of [
    ['split', 'nonsplit'],
    ['nonsplit', 'split'],
  ] as const) {
    const classes = catalog(goOuterDatum(5, form));
    const fixed = { partition: [6, 1, 1], epsilonZeroParts: [], componentCoordinates: [false] };
    const zero = classes.classInfo({ primary: [unitary], fixed });
    const one = classes.classInfo({
      primary: [unitary],
      fixed: { ...fixed, componentCoordinates: [true] },
    });
    expect(zero.componentBlocks).toEqual([[1], [6]]);
    expect(zero.fixedForm).toBe(complement);
    expect(zero.localClass.componentClass).toBe(0);
    expect(one.localClass.componentClass).toBe(1);
    expect(zero.name).not.toBe(one.name);
    for (const info of [zero, one]) {
      const roundTrip = classes.recognize(info.parameter);
      expect(roundTrip.profile).toEqual(info.profile);
      expect(
        classes.classInfo({ primary: [unitary], fixed: info.localClass.parameter.fixed }).name,
      ).toBe(info.name);
    }
    expect(
      zero.centralizerOrderPolynomial
        .mul(q.add(1))
        .equals(one.centralizerOrderPolynomial.mul(q.sub(1))),
    ).toBe(true);
  }
});

it('retains both reciprocal arguments on a mixed projective class', () => {
  const c = catalog(rootdatum('pso-', 4), 'PGO');
  const profile = { primary: [unitary], fixed: 'regular' } as const;
  const label = {
    characteristic: 2,
    factors: [{ ...unitary, character: 'xi' }],
    residual: { rank: 1, form: 'split', characterIndex: 0 },
  } as const;
  const info = c.classInfo(profile);
  const x = info.parameter.cycles[0].element.expression;
  expect(info.centralizerOrderPolynomial.equals(q.add(1).mul(2))).toBe(true);
  for (const sign of [1, -1] as const) {
    const value = c.expression(label, info.parameter, sign);
    expect(value.terms.map((t) => t.theta.argument)).toEqual([
      [x],
      [{ kind: 'power', value: x, exponent: -1 }],
    ]);
    expect(value.terms.every((t) => t.coefficient.equals(-sign))).toBe(true);
    const y = value.specialize({
      fieldSize: 2,
      eigenvalues: { x1: new Rational(1, 3) },
      character: [1],
    });
    expect(y.value.equals(sign)).toBe(true);
  }
});

it('identifies adjacent marked summands and preserves epsilon at repeated sizes', () => {
  const classes = catalog(rootdatum('so', 8));
  const four = { kind: 'cyclic', length: 4, form: 'split' } as const;
  const two = { kind: 'cyclic', length: 2, form: 'split' } as const;
  const active = classes.classInfo({ primary: [], fixed: [four, two, two] });
  const alias = classes.classInfo({
    primary: [],
    fixed: [{ ...two, form: 'nonsplit' }, two, { ...four, form: 'nonsplit' }],
  });
  const paired = classes.classInfo({
    primary: [],
    fixed: [four, { kind: 'paired', length: 2, form: 'split' }],
  });
  expect(alias.name).toBe(active.name);
  expect(active.profile.fixed.epsilonZeroParts).toEqual([]);
  expect(paired.profile.fixed.epsilonZeroParts).toEqual([2]);
  expect(paired.name).not.toBe(active.name);
  expect(() =>
    classes.classInfo({ primary: [], fixed: [four, two, { ...two, form: 'nonsplit' }] }),
  ).toThrow(/Witt/);
  for (const fixed of [
    { ...active.profile.fixed, epsilonZeroParts: [4] },
    { ...active.profile.fixed, componentCoordinates: [true] },
    { ...active.profile.fixed, partition: [6, 1, 1], epsilonZeroParts: [1] },
    { ...active.profile.fixed, partition: [4, 4] },
    { ...active.profile.fixed, partition: [4, 3, 1] },
    { ...active.profile.fixed, partition: [6] },
  ]) {
    expect(() => classes.classInfo({ primary: [], fixed })).toThrow();
  }
  expect(() =>
    classes.classInfo({ primary: [{ ...unitary, degree: 4 }], fixed: 'regular' }),
  ).toThrow();
});

it('coalesces a supplied Frobenius mate before counting independent trace orbits', () => {
  const classes = catalog(rootdatum('so', 12));
  const z = a.symbolicElement('z', {
    fieldDegree: 4,
    norm: a.symbolicConstant(1),
    normToDegree: 2,
  });
  const block = {
    length: 2,
    sign: -1,
    element: z,
    multiplicity: 1,
    unipotentPartition: [1],
  } as const;
  const info = classes.recognize({
    kind: 'even-field',
    cycles: [block, { ...block, element: a.symbolicFrobenius(z) }],
    fixed: 'reflection',
  });
  expect(info.parameter.cycles).toHaveLength(1);
  expect(info.traceOrbits).toHaveLength(1);
  expect(info.profile.primary).toEqual([{ degree: 2, sign: -1, partition: [1, 1] }]);
  expect(info.classMultiplicity.equals(classes.orbitCount(2, -1))).toBe(true);
  info.validateRepresentative({ fieldSize: 2, eigenvalues: { z: new Rational(1, 5) } });
  expect(() =>
    info.validateRepresentative({ fieldSize: 2, eigenvalues: { z: new Rational(1, 3) } }),
  ).toThrow();
});

it('evaluates the power-map anchored mixed O12 columns through intrinsic families', () => {
  const cusp = a
    .unipotentCharacters(rootdatum('so', 8))
    .characters.findIndex((c) => c.name === 'D4');
  for (const [form, degree, primary, column] of [
    ['split', 1, [{ ...unitary, partition: [2] }], splitOuter[232 - 222]],
    ['nonsplit', 2, [unitary, { ...unitary, degree: 2 }], nonsplitOuter[236 - 205]],
  ] as const) {
    const group = goOuterDatum(6, form);
    const classes = catalog(group);
    const profile = { fixed: 'reflection', primary } as const;
    const row = {
      characteristic: 2,
      factors: [{ ...unitary, degree, character: 'xi', partition: [3 - degree] }],
      residual: { rank: 4, characterIndex: cusp },
    } as const;
    const { extension } = a.evenOrthogonalOuterExtensionData(group, row);
    const value = classes.expression(row, profile, extension);
    const [order, expected] = column;
    expect(classes.classInfo(profile).centralizerOrderPolynomial.evaluate(2).toBigInt()).toBe(
      order,
    );
    expect(
      value
        .specialize({
          fieldSize: 2,
          character: [1],
          eigenvalues: { x1: new Rational(1, 3), x2: new Rational(1, 5) },
        })
        .value.equals(expected),
    ).toBe(true);
  }
});

it('keeps the unique scalar root on GO and removes the entire fibre on PGO', () => {
  const group = rootdatum('so-', 4);
  const go = catalog(group, 'GO');
  const pgo = catalog(rootdatum('pso-', 4), 'PGO');
  const lifted = go.classInfo(mirror);
  const quotient = pgo.classInfo(mirror);
  expect(lifted.name).toBe(quotient.name);
  expect(lifted.classMultiplicity.equals(q.sub(1))).toBe(true);
  expect(quotient.classMultiplicity.equals(1)).toBe(true);
  expect(lifted.classSizePolynomial.equals(quotient.classSizePolynomial)).toBe(true);
  expect(quotient.scalarFiber.equals(q.sub(1))).toBe(true);
  expect(go.classCountFormula.equals(q.pow(2).sub(1))).toBe(true);
  expect(pgo.classCount(4)).toBe(5n);
  expect(go.recognize(lifted.parameter).profile).toEqual(quotient.profile);
  const orthogonal = {
    characteristic: 2,
    factors: [{ ...unitary, character: 'xi' }],
    residual: { rank: 1, form: 'split', characterIndex: 0 },
  } as const;
  const scalarCharacter = 'omega';
  const formula = go.expression({ orthogonal, scalarCharacter, extension: 1 }, mirror);
  const base = pgo.expression(orthogonal, mirror, 1);
  expect(base.terms[0].coefficient.equals(q.sub(1))).toBe(true);
  expect(formula.terms[0].coefficient.equals(q.sub(1))).toBe(true);
  const point = { fieldSize: 4, eigenvalues: { mu: new Rational(1, 3) } };
  lifted.validateRepresentative(point);
  const value = formula.specialize({ ...point, character: [1, 1] }).value;
  expect(value.equals(a.CyclotomicNumber.rootOfUnity(3, 2).mul(3))).toBe(true);
  const root = a.symbolicElement('c', { fieldDegree: 1 });
  const marked = go.recognize({ ...lifted.parameter, scalarRoot: root });
  expect(() =>
    marked.validateRepresentative({
      ...point,
      eigenvalues: { ...point.eigenvalues, c: new Rational(1, 3) },
    }),
  ).toThrow();
  expect(() => catalog(group, 'PGO')).toThrow();
});

it('lists every compatible epsilon and component mark before choosing an ordinary class', () => {
  const classes = catalog(rootdatum('so-', 20));
  const partition = [4, 6, 2, 4, 2];
  const primary = [unitary];
  const all = [...classes.refinements({ primary, fixed: { partition } })];
  // Only epsilon(4)=0 with epsilon(2)=1 separates the cyclic sizes 2 and 6.
  expect(all.map((x) => x.profile.fixed.epsilonZeroParts.join(',')).sort()).toEqual([
    '',
    '2',
    '2,4',
    '4',
    '4',
  ]);
  const two = [...classes.refinements({ primary, fixed: { partition, epsilonZeroParts: [4] } })];
  expect(two.map((x) => x.profile.fixed.componentCoordinates)).toEqual([[false], [true]]);
  expect(new Set(all.map((x) => x.name)).size).toBe(5);
  for (const info of all) {
    expect(classes.recognize(info.parameter).name).toBe(info.name);
    expect(info.localClass.componentCoordinates).toEqual(info.profile.fixed.componentCoordinates);
  }
  expect(() => [
    ...classes.refinements({ primary, fixed: { partition, epsilonZeroParts: [6] } }),
  ]).toThrow();
});

it('retains the exact class conditions on a vanishing induced row', () => {
  const classes = catalog(rootdatum('so', 4));
  const row = { characteristic: 2, factors: [], residual: { rank: 2, characterIndex: 1 } } as const;
  const profile = { primary: [{ ...unitary, sign: 1 }], fixed: 'regular' } as const;
  const zero = classes.expression(row, profile, 'induced');
  expect(zero.terms).toEqual([]);
  expect(zero.degree.equals(q.mul(2))).toBe(true);
  const point = { fieldSize: 4, character: [], eigenvalues: { x1: new Rational(1, 3) } };
  expect(zero.specialize(point).value.equals(0)).toBe(true);
  expect(() => zero.specialize({ ...point, eigenvalues: { x1: 0 } })).toThrow();
  expect(() => zero.specialize({ ...point, fieldSize: 7 })).toThrow();
});
