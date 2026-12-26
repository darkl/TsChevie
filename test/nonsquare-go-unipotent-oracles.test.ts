import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { polynomialCombination } from '../src/unipotent/green/GreenKernel.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import { goOuterDatum, type OrthogonalForm } from './fixtures/OrthogonalSimilitudes.ts';

const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const c = a.symbolicElement('c', { fieldDegree: 2 });
const forms: readonly OrthogonalForm[] = ['split', 'nonsplit'];
const greenData = readFixture(
  'classical-bc.json',
  new URL('./fixtures/oracles/classical-bc.json', import.meta.url),
);

function marked(rows: a.SymbolRows): a.SymbolRows {
  if (
    rows[0].length < rows[1].length ||
    (rows[0].length === rows[1].length && Math.max(...rows[0]) < Math.max(...rows[1]))
  ) {
    return [rows[1], rows[0]];
  }
  return rows;
}

// Invert the proved ordered Fourier matrix directly from its subset pairing.
// This tests complete public character expressions against local Julia data.
function almostColumn(
  n: number,
  form: OrthogonalForm,
  target: a.SymbolRows,
  parameter: a.GONonsquareOuterClass,
  fork?: a.OrthogonalCharacterCore,
): a.ValuePolynomial {
  const group = goOuterDatum(n, form);
  const singles = target
    .flat()
    .filter((x) => !target[0].includes(x) || !target[1].includes(x))
    .sort((a, b) => a - b);
  const doubles = target[0].filter((x) => target[1].includes(x));
  const toggles = (top: readonly number[]): readonly number[] =>
    singles.filter((x, i) => top.includes(x) !== ((singles.length - i) % 2 === 1));
  const output = toggles(target[0]);
  const terms: (readonly [a.ValuePolynomial, a.Rational])[] = [];
  for (const [characterIndex, record] of a.unipotentCharacters(group).characters.entries()) {
    if (record.parameter.kind !== 'symbol') {
      continue;
    }
    const A = marked(record.parameter.symbol.rows);
    const union = A.flat().sort((a, b) => a - b);
    if (union.join(',') !== [...singles, ...doubles, ...doubles].sort((a, b) => a - b).join(',')) {
      continue;
    }
    const I = toggles(A[0]);
    const sign = (-1) ** (I.length * output.length + I.filter((x) => output.includes(x)).length);
    let row: a.GOUnipotentCharacter | a.GOOrdinaryCharacter = {
      row: 'unipotent',
      characterIndex,
      extension: 1,
      multiplierCharacter: 'omega',
    };
    if (fork !== undefined) {
      row = {
        row: 'ordinary',
        extension: 1,
        connected: {
          orthogonal: { residual: { form, rank: n, characterIndex }, negative: fork, factors: [] },
          extension: 1,
          multiplierCharacter: 'omega',
        },
      };
    }
    const expression = a.goNonsquareOuterCharacterExpression(
      goOuterDatum(n + (fork?.rank ?? 0), form),
      row,
      parameter,
    );
    if (fork !== undefined) {
      expect(expression.terms.every((t) => t.quadraticMinusOne === true)).toBe(true);
    }
    terms.push([
      expression.terms[0]?.coefficient ?? a.q.mul(0),
      new a.Rational(sign, 2n ** BigInt(singles.length / 2 - 1)),
    ]);
  }
  expect(terms).toHaveLength(2 ** (singles.length - 2));
  return polynomialCombination(terms);
}

it('recovers shifted B5 Green rows and both rational masks at positive relative rank', () => {
  const table = requiredFixture(
    greenData.cases.find(
      (entry) => entry.family === 'pso' && entry.dimension === 11 && entry.fieldSize === 'symbolic',
    ),
  );
  const columns: readonly a.SymbolRows[] = [
    [[0, 1, 2, 3, 4, 7], []],
    [[0, 1, 2, 3, 4, 5, 6], [2]],
  ];
  const labels = ['53111(11,11)', '53111(11,2)', '53111(2,11)', '731(11,11)', '731(2,11)'];
  for (const form of forms) {
    const epsilon = (-1) ** Number(form === 'nonsplit');
    for (const label of labels) {
      const j = table.columnNames.indexOf(label);
      expect(j).toBeGreaterThanOrEqual(0);
      const local = table.green.slice(-2).map((row) => {
        let value = a.q.mul(0);
        for (const [exponent, real, imaginary] of row[j]) {
          expect(imaginary).toBe('0');
          value = value.add(a.q.pow(2 * Number(exponent)).mul(BigInt(real)));
        }
        return value;
      });
      // Doubling the positive part of the D2 fork supplies the only remaining
      // slot. Thus the ordered column is the first local torus alone times -εδ.
      const withFork = almostColumn(
        9,
        form,
        [[0, 1, 2, 3, 4, 5], []],
        {
          multiplier: mu,
          scalarRoot: c,
          cycles: [],
          exchanged: { rank: 5, unipotentLabel: label },
        },
        { rank: 2, characterIndex: 1 },
      );
      expect(canonicalPolynomial(withFork)).toEqual(canonicalPolynomial(local[0].mul(-epsilon)));
      for (const [i, target] of columns.entries()) {
        const expected = new a.RationalLaurentPolynomial(
          local[0].add(local[1].mul((-1) ** i)).mul(epsilon),
          2,
        );
        const actual = almostColumn(11, form, target, {
          multiplier: mu,
          scalarRoot: c,
          cycles: [],
          exchanged: { rank: 5, unipotentLabel: label },
        });
        expect(canonicalPolynomial(actual)).toEqual(canonicalPolynomial(expected));
      }
    }
  }
}, 30_000);

it('transports the whole-block Witt sign through norm primaries on mixed Jordan classes', () => {
  const z = a.symbolicElement('z', { fieldDegree: 2, norm: mu });
  for (const form of forms) {
    const epsilon = (-1) ** Number(form === 'nonsplit');
    for (const [m, partition] of [
      [1, [1]],
      [2, [2]],
      [3, [2, 1]],
    ] as const) {
      const n = 9 + m;
      const actual = almostColumn(n, form, [[0, 1, 2, 3, 4, n - 4], []], {
        multiplier: mu,
        scalarRoot: c,
        cycles: [
          { length: 1, sign: -1, element: z, multiplicity: m, unipotentPartition: partition },
        ],
        exchanged: { rank: 4, unipotentLabel: '531(11,11)' },
      });
      // Trivial U_m character averages to one on every Jordan partition.
      expect(canonicalPolynomial(actual)).toEqual(
        canonicalPolynomial(a.q.pow(8).mul(epsilon * (-1) ** m)),
      );
    }
  }
}, 30_000);

it('handles higher global relative rank, long primaries and repeated primary orbits', () => {
  const z = a.symbolicElement('z', { fieldDegree: 4, norm: mu, normToDegree: 2 });
  for (const form of forms) {
    for (const label of ['531(11,11)', '531(2,11)']) {
      const parameter: a.GONonsquareOuterClass = {
        multiplier: mu,
        scalarRoot: c,
        cycles: [{ length: 2, sign: -1, element: z, multiplicity: 2, unipotentPartition: [2] }],
        exchanged: { rank: 4, unipotentLabel: label },
      };
      const actual = almostColumn(13, form, [[0, 1, 2, 3, 4, 9], []], parameter);
      const sign = (-1) ** (Number(form === 'nonsplit') + Number(label === '531(2,11)'));
      expect(canonicalPolynomial(actual)).toEqual(canonicalPolynomial(a.q.pow(8).mul(sign)));
      const split: a.GONonsquareOuterClass = {
        ...parameter,
        cycles: [
          { length: 2, sign: -1, element: z, multiplicity: 1 },
          { length: 2, sign: -1, element: z, multiplicity: 1 },
        ],
      };
      const repeated = almostColumn(13, form, [[0, 1, 2, 3, 4, 9], []], split);
      expect(canonicalPolynomial(repeated)).toEqual(canonicalPolynomial(actual));
    }
  }
}, 30_000);

it('matches higher local relative rank against the five stored B6 return tori', () => {
  const fixture = readFixture(
    'classical-bc-higher.json',
    new URL('./fixtures/oracles/classical-bc-higher.json', import.meta.url),
  );
  const table = requiredFixture(
    fixture.cases.find(
      (entry) => entry.family === 'pso' && entry.dimension === 13 && entry.fieldSize === 'symbolic',
    ),
  );
  const weights = [1, 2, 1, 2, 2];
  for (const label of ['5311111(11,11)', '5311111(11,2)', '931(11,11)', '931(2,11)']) {
    const column = table.columnNames.indexOf(label);
    expect(column).toBeGreaterThanOrEqual(0);
    let numerator = a.q.mul(0);
    for (const [i, green] of table.green.slice(-5).entries()) {
      for (const [exponent, real, imaginary] of green[column]) {
        expect(imaginary).toBe('0');
        numerator = numerator.add(
          a.q.pow(2 * Number(exponent)).mul(BigInt(real) * BigInt(weights[i])),
        );
      }
    }
    for (const form of forms) {
      const expected = new a.RationalLaurentPolynomial(
        numerator.mul((-1) ** Number(form === 'nonsplit')),
        8,
      );
      const actual = almostColumn(13, form, [[0, 1, 2, 3, 4, 9], []], {
        multiplier: mu,
        scalarRoot: c,
        cycles: [],
        exchanged: { rank: 6, unipotentLabel: label },
      });
      expect(canonicalPolynomial(actual)).toEqual(canonicalPolynomial(expected));
    }
  }
}, 30_000);
