import { expect, it } from 'vitest';
import * as a from '../../src/index.js';
import { readFixture, requiredFixture } from '../fixtures/FixtureIO.ts';
import { canonicalHalfPolynomial } from '../fixtures/verify-symplectic-values.ts';

const { evenOrthogonalFullClassTypes: catalog, q, rootdatum, Rational } = a;
const ordered = readFixture(
  'even-twisted-d-values.json',
  new URL('../fixtures/oracles/even-twisted-d-values.json', import.meta.url),
);

it('preserves distinct twisted D4 rational labels and their ordered nonuniform coefficients', () => {
  const classes = catalog(rootdatum('pso-', 8), 'PGO');
  const reference = requiredFixture(ordered.cases.find((c) => c.rank === 4));
  const names = new Set<string>();
  for (const unipotentLabel of ['62(11)', '62(2)', '3311(11)', '3311(2)']) {
    const plusOne = { rank: 4, form: 'nonsplit', unipotentLabel } as const;
    const f = classes.classInfo({ primary: [], plusOne });
    expect(f.connectedClasses).toHaveLength(1);
    expect(f.centralizerIndex).toBe(2);
    expect(f.parameter.plusOne?.unipotentLabel).toBe(unipotentLabel);
    names.add(f.name);
    const column = reference.columnNames.indexOf(unipotentLabel);
    expect(column).toBeGreaterThanOrEqual(0);
    for (const [characterIndex, values] of reference.unipotent.entries()) {
      const character = {
        characteristic: 2,
        factors: [],
        residual: { rank: 4, form: 'nonsplit', characterIndex },
      } as const;
      const expression = classes.expression(character, f.profile, 1);
      const actual = expression.terms[0]?.coefficient ?? q.mul(0);
      expect(canonicalHalfPolynomial(actual)).toEqual(values[column]);
    }
  }
  expect(names.size).toBe(4);
});

it('fuses only the two connected axes and evaluates the induced pair on both components', () => {
  const classes = catalog(rootdatum('so', 4));
  const axis = { rank: 2, form: 'split', unipotentLabel: '11,2' } as const;
  const paired = classes.classInfo({ primary: [], plusOne: axis });
  expect(paired.connectedClasses.map((c) => c.plusOne?.unipotentLabel)).toEqual(['11,2', '2,11']);
  expect(paired.centralizerOrderPolynomial.equals(q.pow(2).mul(q.pow(2).sub(1)))).toBe(true);
  const character = {
    characteristic: 2,
    factors: [],
    residual: { rank: 2, characterIndex: 1 },
  } as const;
  for (const axisClass of paired.connectedClasses) {
    const selected = classes.recognize(axisClass.parameter);
    expect(selected.name).toBe(paired.name);
    expect(selected.parameter).toEqual(axisClass.parameter);
    const induced = classes.expression(character, selected.parameter, 'induced');
    expect(induced.degree.equals(q.mul(2))).toBe(true);
    // St ⊠ 1 + 1 ⊠ St has value q on either tensor axis.
    expect(induced.terms).toHaveLength(1);
    expect(induced.terms[0].coefficient.equals(q)).toBe(true);
    expect(() => classes.expression(character, selected.parameter, 1)).toThrow(/induced/);
  }
  const outside = { primary: [], fixed: 'reflection' } as const;
  expect(classes.expression(character, outside, 'induced').terms).toEqual([]);
  expect(() => classes.classInfo({ primary: [], plusOne: axis, orientation: 'odd' })).toThrow();
});

it('evaluates the same GO row on a connected mixed family and a Dickson-odd one', () => {
  const group = rootdatum('so-', 4);
  const classes = catalog(group, 'GO');
  const pgo = catalog(rootdatum('pso-', 4), 'PGO');
  const primary = [{ degree: 1, sign: -1, partition: [1] }] as const;
  const fixedPlane = { primary, plusOne: { rank: 1, form: 'split' } } as const;
  const point = classes.classInfo(fixedPlane);
  expect(point.parameter.orthogonal.orientation).toBe('unique');
  expect(point.centralizerOrderPolynomial.equals(q.sub(1).mul(q.pow(2).sub(1)).mul(2))).toBe(true);
  expect(point.classMultiplicity.equals(new a.RationalLaurentPolynomial(q.mul(q.sub(1)), 2))).toBe(
    true,
  );
  expect(point.classSizePolynomial.equals(pgo.classInfo(fixedPlane).classSizePolynomial)).toBe(
    true,
  );
  const orthogonal = {
    characteristic: 2,
    factors: [{ ...primary[0], character: 'xi' }],
    residual: { rank: 1, form: 'split', characterIndex: 0 },
  } as const;
  const x1 = new Rational(1, 5),
    mu = new Rational(1, 3);
  const args = { fieldSize: 4, character: [1, 1], eigenvalues: { mu, x1 } };
  const outside = { primary, fixed: 'regular' } as const;
  for (const profile of [fixedPlane, outside]) {
    const family = classes.classInfo(profile);
    const chart = classes.recognize(family.parameter);
    expect(chart.name).toBe(family.name);
    chart.validateRepresentative(args);
    expect(() => chart.validateRepresentative({ ...args, eigenvalues: { mu, x1: 0 } })).toThrow();
    const values = ([1, -1] as const).map((extension) => {
      const source = pgo.expression(orthogonal, profile, extension);
      const value = classes.expression(
        { orthogonal, scalarCharacter: 'omega', extension },
        chart.parameter,
      );
      const actual = value.specialize(args).value;
      const base = source.specialize({ ...args, character: [1] }).value;
      expect(actual.equals(base.mul(a.CyclotomicNumber.rootOfUnity(3, 2)))).toBe(true);
      return actual;
    });
    if (family.component === 'connected') {
      expect(values[0].equals(values[1])).toBe(true);
    } else {
      expect(values[0].equals(values[1].neg())).toBe(true);
    }
  }
});

it('combines a repeated primary before recognition and retains its parameter names', () => {
  const classes = catalog(rootdatum('so', 8));
  const element = a.symbolicElement('z', { fieldDegree: 2 });
  const x = { element, length: 2, sign: 1, multiplicity: 1 } as const;
  const cycles = [x, { ...x, element: a.symbolicFrobenius(element) }];
  const parameter = {
    kind: 'even-orthogonal',
    stratum: 'semisimple-cycles',
    characteristic: 2,
    orientation: 'odd',
    cycles,
  } as const;
  const f = classes.recognize(parameter);
  expect(f.parameter.cycles).toHaveLength(1);
  expect(f.profile.primary).toEqual([{ degree: 2, sign: 1, partition: [1, 1] }]);
  expect(f.centralizerIndex).toBe(1);
  f.validateRepresentative({ fieldSize: 4, eigenvalues: { z: new Rational(1, 15) } });
  expect(() =>
    f.validateRepresentative({ fieldSize: 4, eigenvalues: { z: new Rational(1, 5) } }),
  ).toThrow();
  expect(() => classes.recognize({ ...parameter, orientation: 'unique' })).toThrow();
});
