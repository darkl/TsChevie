import assert from 'node:assert/strict';
import type {
  ConstrainedDeligneLusztigExpression,
  Rational,
  SymbolicElement,
} from '../../src/index.js';
import { signedCycleFixtures, type SymbolicCycle } from './deligne-lusztig-signed-cycles.ts';
import { polynomialSymplecticCounts } from './SymplecticPolynomialOracle.ts';

type PublicAPI = Pick<
  typeof import('../../src/index.js'),
  | 'rootdatum'
  | 'symbolicElement'
  | 'symbolicConstant'
  | 'deligneLusztigExpression'
  | 'CyclotomicHalfPolynomial'
  | 'Rational'
>;

export interface RegularCycleParameter {
  readonly kind: 'symplectic';
  readonly stratum: 'regular-cycles';
  readonly multiplier: SymbolicElement;
  readonly cycles: readonly {
    readonly length: number;
    readonly sign: 1 | -1;
    readonly element: SymbolicElement;
  }[];
}

/** Declare signed Frobenius cycles before choosing q or a torus character. */
export function regularCycleParameter(
  api: PublicAPI,
  cycles: readonly SymbolicCycle[],
  similitude: boolean,
): RegularCycleParameter {
  let multiplier = api.symbolicConstant(1);
  if (similitude) {
    multiplier = api.symbolicElement('mu', { fieldDegree: 1 });
  }
  return {
    kind: 'symplectic',
    stratum: 'regular-cycles',
    multiplier,
    cycles: cycles.map((cycle) => {
      let element = api.symbolicElement(cycle.name, { fieldDegree: cycle.length });
      if (cycle.sign === -1) {
        element = api.symbolicElement(cycle.name, {
          fieldDegree: 2 * cycle.length,
          norm: multiplier,
          normToDegree: cycle.length,
        });
      }
      return { length: cycle.length, sign: cycle.sign, element };
    }),
  };
}

/** Compare complete canonical coefficients, theta trees and class conditions in rank three. */
export function verifyRegularCycleFixtures(api: PublicAPI): number {
  let count = 0;
  for (const form of ['sp', 'csp'] as const) {
    for (const c of signedCycleFixtures(form === 'csp')) {
      const parameter = regularCycleParameter(api, c.cycles, form === 'csp');
      const expression = api.deligneLusztigExpression(
        api.rootdatum(form, 2 * c.rank),
        c.word,
        parameter,
      );
      const actual = expression.terms
        .map((term) =>
          JSON.stringify({
            coefficient: api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
            argument: term.theta.argument,
          }),
        )
        .sort();
      const expected = c.arguments
        .map((argument) => JSON.stringify({ coefficient: [[0, ['1']]], argument }))
        .sort();
      assert.deepEqual(actual, expected, c.name);
      assert.deepEqual(expression.conditions, c.conditions, c.name);
      assert.deepEqual(expression.elements, [
        ...parameter.cycles.map((cycle) => cycle.element),
        parameter.multiplier,
      ]);
      assert(Object.isFrozen(expression.parameter));
      count++;
    }
  }
  return count;
}

interface CycleShape {
  readonly positive: readonly number[];
  readonly negative: readonly number[];
}

function partitions(n: number, maximum: number = n): readonly (readonly number[])[] {
  if (n === 0) {
    return [[]];
  }
  const result: number[][] = [];
  for (let first = Math.min(n, maximum); first >= 1; first--) {
    for (const rest of partitions(n - first, first)) {
      result.push([first, ...rest]);
    }
  }
  return result;
}

function shapes(rank: number): readonly CycleShape[] {
  const result: CycleShape[] = [];
  for (let size = rank; size >= 0; size--) {
    for (const positive of partitions(size)) {
      for (const negative of partitions(rank - size)) {
        result.push({ positive, negative });
      }
    }
  }
  return result;
}

/** A test-only word construction; the polynomial oracle never uses Weyl words. */
function shapeWord(shape: CycleShape): readonly number[] {
  const word: number[] = [];
  let start = 0;
  for (const sign of [1, -1] as const) {
    let lengths = shape.positive;
    if (sign === -1) {
      lengths = shape.negative;
    }
    for (const length of lengths) {
      for (let i = start + 1; i < start + length; i++) {
        word.push(i);
      }
      if (sign === -1) {
        for (let i = start; i >= 0; i--) {
          word.push(i);
        }
        for (let i = 1; i <= start; i++) {
          word.push(i);
        }
      }
      start += length;
    }
  }
  return word;
}

/** Count rational classes by specializing the public formula on each torus's full norm fiber. */
export function verifyPolynomialCounts(
  api: PublicAPI,
  q: number,
  rank: number,
  mu: number,
  form: 'sp' | 'csp',
): number {
  const expected = polynomialSymplecticCounts(q, rank, mu);
  const seen = new Map<string, number>();
  const muPhase = new api.Rational(0);
  let multiplier = muPhase;
  if (mu !== 1) {
    // The small independent cases use the nonsquare generator 2 in F3 or F5.
    assert(q === 3 || q === 5);
    multiplier = new api.Rational(1, q - 1);
  }
  for (const shape of shapes(rank)) {
    const cycles: SymbolicCycle[] = [
      ...shape.positive.map((length) => ({ length, sign: 1 as const, name: '' })),
      ...shape.negative.map((length) => ({ length, sign: -1 as const, name: '' })),
    ].map((cycle, index) => ({ ...cycle, name: 'x' + String(index) }));
    const parameter = regularCycleParameter(api, cycles, form === 'csp');
    const expression: ConstrainedDeligneLusztigExpression = api.deligneLusztigExpression(
      api.rootdatum(form, 2 * rank),
      shapeWord(shape),
      parameter,
    );
    let expectedMatches = 1;
    const multiplicities = new Map<string, number>();
    for (const cycle of cycles) {
      const key = `${cycle.sign}:${cycle.length}`;
      const multiplicity = (multiplicities.get(key) ?? 0) + 1;
      multiplicities.set(key, multiplicity);
      expectedMatches *= 2 * cycle.length * multiplicity;
    }
    assert.equal(expression.terms.length, expectedMatches);
    const fibers = cycles.map((cycle) => {
      let size = q ** cycle.length - 1;
      let shift = new api.Rational(0);
      if (cycle.sign === -1) {
        size = q ** cycle.length + 1;
        shift = multiplier;
      }
      return Array.from({ length: size }, (_, i) => shift.add(i).div(size));
    });
    const assignments: Record<string, Rational> = { mu: multiplier };
    let points = 0;
    const visit = (index: number): void => {
      if (index === cycles.length) {
        try {
          const result = expression.specialize({ fieldSize: q, eigenvalues: assignments });
          assert.equal(result.value.toBigInt(), BigInt(expression.terms.length));
          points++;
        } catch (error) {
          if (!(error instanceof RangeError) || !/class regularity/.test(error.message)) {
            throw error;
          }
        }
        return;
      }
      for (const value of fibers[index]) {
        assignments[cycles[index].name] = value;
        visit(index + 1);
      }
    };
    visit(0);
    assert(expression.terms.length > 0);
    assert.equal(points % expression.terms.length, 0);
    const count = points / expression.terms.length;
    const key = shape.positive.join(',') + '|' + shape.negative.join(',');
    assert.equal(count, expected.get(key) ?? 0, `${form}${2 * rank} q=${q} mu=${mu} ${key}`);
    if (count !== 0) {
      seen.set(key, count);
    }
  }
  assert.deepEqual([...seen].sort(), [...expected].sort());
  return [...seen.values()].reduce((sum, value) => sum + value, 0);
}

/** Keep chart declarations fresh while retaining the caller's exact theta variables and norms. */
export function verifyRegularCycleNames(api: PublicAPI): void {
  const mu = api.symbolicElement('z1', { fieldDegree: 1 });
  const a = api.symbolicElement('_z1', { fieldDegree: 6, norm: mu, normToDegree: 3 });
  const expression = api.deligneLusztigExpression(api.rootdatum('csp', 6), [0, 1, 2], {
    kind: 'symplectic',
    stratum: 'regular-cycles',
    multiplier: mu,
    cycles: [{ length: 3, sign: -1, element: a }],
  });
  assert.equal(expression.terms.length, 6);
  const coordinate = expression.coordinates[0].expression;
  assert.equal(coordinate.kind, 'eigenvalue');
  if (coordinate.kind !== 'eigenvalue') {
    throw new Error('A torus cycle requires its coordinate declaration');
  }
  assert.notEqual(coordinate.name, 'z1');
  assert.notEqual(coordinate.name, '_z1');
  assert(
    expression.terms.some(
      (term) => JSON.stringify(term.theta.argument[0]) === JSON.stringify(a.expression),
    ),
  );
  assert(
    expression.terms.every(
      (term) => JSON.stringify(term.theta.argument[1]) === JSON.stringify(mu.expression),
    ),
  );
  assert.equal(
    expression
      .specialize({
        fieldSize: 3,
        eigenvalues: { z1: new api.Rational(1, 2), _z1: new api.Rational(1, 56) },
      })
      .value.toBigInt(),
    6n,
  );
}

/** Reuse every exact rank-three formula and all independent small-field type counts in a consumer. */
export function verifySignedCycleFixtures(api: PublicAPI): {
  formulas: number;
  polynomialCases: number;
  regularClasses: number;
} {
  const formulas = verifyRegularCycleFixtures(api);
  verifyRegularCycleNames(api);
  let regularClasses = 0;
  let polynomialCases = 0;
  for (const q of [2, 3, 5]) {
    for (const rank of [1, 2, 3]) {
      regularClasses += verifyPolynomialCounts(api, q, rank, 1, 'sp');
      regularClasses += verifyPolynomialCounts(api, q, rank, 1, 'csp');
      polynomialCases += 2;
      if (q !== 2) {
        regularClasses += verifyPolynomialCounts(api, q, rank, 2, 'csp');
        polynomialCases++;
      }
    }
  }
  return { formulas, polynomialCases, regularClasses };
}
