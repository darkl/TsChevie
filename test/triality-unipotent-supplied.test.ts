import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { matrixPower } from '../src/algebra/Matrix.js';
import {
  canonicalHalfPolynomial,
  type HalfPolynomialInput,
} from './fixtures/verify-symplectic-values.ts';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import {
  trialitySuppliedClassCases,
  type TrialitySuppliedClassCase,
} from './fixtures/TrialitySuppliedClassCases.ts';
import {
  involutionCharacterNames,
  involutionUnipotentTwice,
} from './fixtures/TrialityInvolutionOracle.ts';
import { trialityA1UnipotentRows } from './fixtures/TrialityA1ClassOracle.ts';
import { trialityA2AmbientRows } from './fixtures/TrialityA2ClassOracle.ts';
import { trialityCubicA1AmbientRows } from './fixtures/TrialityCubicA1ClassOracle.ts';
import {
  trialityRegularUnipotentColumns,
  trialityRegularUnipotentNames as names,
} from './fixtures/TrialityRegularUnipotentOracle.ts';
import { trialityA2EvenLabels, trialityA2OddLabels } from './fixtures/TrialityA2SeriesOracle.ts';

const fixture = readFixture(
  'triality-values.json',
  new URL('./fixtures/oracles/triality-values.json', import.meta.url),
);

/** Independent stored coefficients, selected by each source's row and rational column labels. */
function expectedValue(
  entry: TrialitySuppliedClassCase,
  row: number,
  characteristic: number,
): HalfPolynomialInput {
  const [family, column] = entry.published;
  if (family === 1 && entry.parameter.kind === 'unipotent') {
    const ref = requiredFixture(
      fixture.cases.find((c) => c.family === '3D4' && c.characteristic === characteristic),
    );
    return ref.unipotent[ref.unipotentRowNames.indexOf(names[row])][
      ref.columnNames.indexOf(entry.parameter.label)
    ];
  }
  if (family === 2) {
    const r = involutionCharacterNames.indexOf(names[row]);
    return new a.RationalLaurentPolynomial(
      new a.LaurentPolynomial(involutionUnipotentTwice[r][column]),
      2,
    );
  }
  if (family === 3 || family === 7) {
    const ref = requiredFixture(trialityA1UnipotentRows.find((r) => r.name === names[row]));
    return new a.LaurentPolynomial(ref.coefficients[column + (family === 7 ? 2 : 0)]);
  }
  if (family === 4 || family === 9) {
    const ref = requiredFixture(trialityA2AmbientRows.find((r) => r.name === names[row]));
    return new a.LaurentPolynomial((family === 4 ? ref.split : ref.unitary)[column]);
  }
  if (family === 5 || family === 10) {
    const ref = requiredFixture(trialityCubicA1AmbientRows.find((r) => r.name === names[row]));
    return new a.LaurentPolynomial((family === 5 ? ref.split : ref.nonsplit)[column]);
  }
  return new a.RationalLaurentPolynomial(
    requiredFixture(trialityRegularUnipotentColumns.find((c) => c.family === family)).values[row],
  );
}

it.each([
  ['3D4.0', 2, 29],
  ['3D4.11', 5, 33],
  ['3D4.13', 3, 33],
] as const)(
  'covers every published column stratum in %s through one public evaluator',
  (_, p, count) => {
    const { input, cases } = trialitySuppliedClassCases(p);
    expect(cases).toHaveLength(count);
    expect(new Set(cases.map((c) => c.published.join(','))).size).toBe(count);
    const families = [...new Set(cases.map((c) => c.published[0]))];
    expect(families).toEqual(
      Array.from({ length: 15 }, (_, i) => i + 1).filter((i) => p !== 2 || i !== 2),
    );
    for (const entry of cases) {
      for (const [row, name] of names.entries()) {
        const f = a.trialityJordanUnipotentValue(input, name, entry.parameter);
        expect(f.publishedCharacter).toEqual([1, row]);
        expect(f.publishedClass).toEqual(entry.published);
        expect(canonicalHalfPolynomial(f.value)).toEqual(
          canonicalHalfPolynomial(expectedValue(entry, row, p)),
        );
      }
    }
  },
);

it.each(['3D4', '3D4sc'] as const)(
  'preserves native rational columns and Fourier phases in %s and inverse triality',
  (name) => {
    const base = a.rootdatum(name);
    for (const F of [base.F, matrixPower(base.F, 2)]) {
      const input = new a.RootDatumCoset(base.W, F);
      for (const characteristic of [0, 2]) {
        const ref = requiredFixture(
          fixture.cases.find((c) => c.family === '3D4' && c.characteristic === characteristic),
        );
        const labels: readonly string[] =
          characteristic === 2 ? trialityA2EvenLabels : trialityA2OddLabels;
        for (const label of ref.columnNames) {
          for (const name of names) {
            const f = a.trialityJordanUnipotentValue(input, name, {
              kind: 'unipotent',
              characteristic,
              label,
            });
            expect(f.coset).toBe(input);
            expect(f.publishedClass).toEqual([1, labels.indexOf(label)]);
            expect(canonicalHalfPolynomial(f.value)).toEqual(
              ref.unipotent[ref.unipotentRowNames.indexOf(name)][ref.columnNames.indexOf(label)],
            );
          }
        }
      }
    }
  },
);

it('keeps the ordered exceptional involution phases and characteristic-two u6/u7 distinct', () => {
  const input = a.rootdatum('3D4');
  const involutions = a.trialityInvolutionClasses(input);
  for (const [j, sign] of [1, -1].entries()) {
    const f = a.trialityJordanUnipotentValue(input, 'phi2,2', involutions[j + 3]);
    expect(f.publishedClass).toEqual([2, j + 3]);
    expect(f.nonuniformAlmostCharacter.equals(a.q.pow(2).mul(sign))).toBe(true);
    expect(f.value).toEqual(new a.RationalLaurentPolynomial(a.q.pow(2).mul(-sign).add(1), 2));
    expect(f.uniformValue).toEqual(new a.RationalLaurentPolynomial(1, 2));
    const label = j === 0 ? '62(11)' : '62(2)';
    const u = a.trialityJordanUnipotentValue(input, 'phi2,1', {
      kind: 'unipotent',
      characteristic: 2,
      label,
    });
    expect(u.publishedClass).toEqual([1, j + 6]);
    expect(u.nonuniformAlmostCharacter.equals(a.q.pow(2).mul(sign))).toBe(true);
    expect(u.uniformValue.isZero).toBe(true);
    expect(u.value).toEqual(new a.RationalLaurentPolynomial(a.q.pow(2).mul(sign), 2));
    expect(u.specialize({ fieldSize: 4, eigenvalues: {} })).toBe(8n * BigInt(sign));
    expect(() => f.specialize({ fieldSize: 4, eigenvalues: {} })).toThrow(/characteristic/);
    expect(() => u.specialize({ fieldSize: 3, eigenvalues: {} })).toThrow(/characteristic/);
  }
});

it('validates native labels and characteristic before zeros and snapshots supplied records', () => {
  const input = a.rootdatum('3D4');
  const parameter = { kind: 'unipotent' as const, characteristic: 2, label: '62(11)' };
  const f = a.trialityJordanUnipotentValue(input, 'phi2,1', parameter);
  parameter.label = '62(2)';
  expect(f.parameter.label).toBe('62(11)');
  expect(Object.isFrozen(f.parameter)).toBe(true);
  expect(f.specialize({ fieldSize: 2, eigenvalues: {} })).toBe(2n);
  expect(
    a.trialityJordanUnipotentValue(input, 'phi2,1', parameter).specialize({
      fieldSize: 2,
      eigenvalues: {},
    }),
  ).toBe(-2n);
  const zero = a.trialityJordanUnipotentValue(input, 'phi1,6', parameter);
  expect(zero.value.isZero).toBe(true);
  expect(() => zero.specialize({ fieldSize: 3, eigenvalues: {} })).toThrow(/characteristic/);
  expect(() =>
    a.trialityJordanUnipotentValue(input, 'phi1,6', {
      ...parameter,
      label: 'unknown',
    }),
  ).toThrow(/unipotent label/);
  expect(() =>
    a.trialityJordanUnipotentValue(input, 'phi1,6', {
      ...parameter,
      characteristic: 0,
    }),
  ).toThrow(/unipotent label/);
});
