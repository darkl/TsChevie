import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { ONE, ZERO, LaurentPolynomial as Poly } from '../../../../algebra/LaurentPolynomial.js';
import { identity, type Matrix } from '../../../../algebra/Matrix.js';
import { integer } from '../../../../algebra/Rational.js';
import {
  freezePolynomialMatrix,
  torusEvaluation,
  torusPhaseNumerator,
  type TorusEvaluation,
} from '../../symbolic/TorusPhase.js';
import { adjointE6Green } from './Green.js';
import { e6Frame, type E6Character, type E6JordanClass } from './Jordan.js';
import { chartAt, type E6Chart, type E6Phase } from './Parameters.js';
import { ambientCorrection, properCorrection } from './Signed.js';
import { ambientProjection, properProjection, type E6Sink } from './Tori.js';

/** A polynomial coefficient times the displayed root-of-unity phase in turns. */
export interface E6CharacterTerm {
  readonly coefficient: Value;
  readonly theta: Pick<E6Phase, 'numerator' | 'denominator'>;
}

/** A symbolic value on a marked pair of torus domains. */
export interface E6CharacterExpression extends TorusEvaluation {
  readonly kind: 'irreducible' | 'uniform-projection';
  readonly characterChart: number;
  readonly classChart: number;
  readonly terms: readonly E6CharacterTerm[];
}

/** Zero-based chart indices select the two rational translates independently. */
export interface E6CharacterOptions {
  readonly characterChart?: number;
  readonly classChart?: number;
  /** By default include every nonprincipal term. Use uniform to inspect (6) separately. */
  readonly projection?: 'uniform';
}

const I = identity(6);
const coordinate = I.map((r) => r.map((a) => Poly.of(a)));

// Compute xᵗ(qD-I) once for an entire rational normalizer orbit. Clear
// the geometric-series denominator but keep the cubic lattice factor.
// Contract against just the 72 possible root rows of transported points.
/** Pair integral torus weights with a chart, retaining fixed lattice denominators. */
export function pairing(x: E6Chart, y: E6Chart) {
  const scale = x.denominator.coefficient(x.denominator.degree);
  const cancel = x.denominator.divExact(scale);
  const denominator = y.denominator.mul(scale);
  const weights = new Map<Matrix, Poly[][]>();
  const positions = new Map<readonly number[], Poly[]>();
  function project(r: readonly number[]) {
    let result = positions.get(r);
    if (result === undefined) {
      result = y.numerator[0].map((_, j) =>
        r.reduce((s, a, i) => s.add(y.numerator[i][j].mul(a)), ZERO),
      );
      positions.set(r, result);
    }
    return result;
  }
  const constant = Object.freeze({
    numerator: freezePolynomialMatrix(x.numerator[0].map(() => y.numerator[0].map(() => ZERO))),
    denominator: ONE,
  });
  return function phase(D?: Matrix, A: Matrix = I): E6CharacterTerm['theta'] {
    if (D === undefined) {
      return constant;
    }
    let W = weights.get(D);
    if (W === undefined) {
      W = torusPhaseNumerator(x.numerator, coordinate, D, I).map((r) =>
        r.map((v) => v.divExact(cancel)),
      );
      weights.set(D, W);
    }
    const target = A.map(project);
    const numerator = W.map((row) => {
      const entries = target[0].map(() => ZERO);
      for (const [i, v] of row.entries()) {
        if (v.isZero) {
          continue;
        }
        for (const [j, u] of target[i].entries()) {
          if (u.isZero) {
            continue;
          }
          let product = u;
          if (!v.equals(1)) {
            product = v.mul(u);
          }
          if (entries[j].isZero) {
            entries[j] = product;
          } else {
            entries[j] = entries[j].add(product);
          }
        }
      }
      return entries;
    });
    if (numerator.every((row) => row.every((p) => p.isZero))) {
      return constant;
    }
    return Object.freeze({ numerator: freezePolynomialMatrix(numerator), denominator });
  };
}

/** Ambient parent before applying its central linear character. */
export function central(
  row: Pick<E6Character, 'indices'>,
  column: E6JordanClass,
  delta: 1 | -1,
  project: boolean,
) {
  const slot = row.indices[0];
  if (column.domain.type === 'E6') {
    const data = adjointE6Green(column.domain.field.form);
    const value = Value.of(data.values[slot][column.columns[0]]);
    if (!project) {
      return value;
    }
    return value.add(ambientCorrection(slot, column, delta).scale(-1));
  }
  const uniform = ambientProjection(slot, column);
  if (project) {
    return uniform;
  }
  return uniform.add(ambientCorrection(slot, column, delta));
}

/**
 * Evaluate an ordinary character of the full adjoint E6 or ²E6 in characteristic two.
 * The coefficient of each exponential stays formal in q. Entries from different
 * Frobenius or residue branches cannot be paired. Even a zero expression checks
 * both open parameter domains on specialization.
 * @example
 * const g=adjointE6JordanCatalog({form:'twisted',qMod3:2});
 * const row=g.characters.find(r=>r.label==='χ29')!;
 * const c=g.classes.find(c=>c.determinant===1)!;
 * adjointE6Character(row,c).specialize(2); // 3 + 8ζ₃
 */
export function adjointE6Character(
  row: E6Character,
  column: E6JordanClass,
  options: E6CharacterOptions = {},
): E6CharacterExpression {
  const r = row.domain,
    c = column.domain;
  if (r.field.form !== c.field.form || r.field.qMod3 !== c.field.qMod3) {
    throw new RangeError('E6 row and class require the same field branch');
  }
  e6Frame(row);
  e6Frame(column);
  const { characterChart = 0, classChart = 0 } = options;
  const phase = pairing(chartAt(r.charts, characterChart), chartAt(c.charts, classChart));
  let delta: 1 | -1 = 1;
  if (r.field.form === 'twisted') {
    delta = -1;
  }
  const project = options.projection === 'uniform';
  const terms = new Map<string, E6CharacterTerm>();
  const add: E6Sink = (value, D, A) => {
    if (value.isZero) {
      return;
    }
    const theta = phase(D, A);
    const key = theta.numerator.join(';');
    const previous = terms.get(key);
    let coefficient = value;
    if (previous !== undefined) {
      coefficient = value.add(previous.coefficient);
    }
    if (coefficient.isZero) {
      terms.delete(key);
    } else {
      terms.set(key, Object.freeze({ coefficient, theta }));
    }
  };
  if (r.type === 'E6') {
    // The same linear character multiplies the principal and signed terms.
    const value = central(row, column, delta, project);
    if (c.isolatedCosets.length > 0) {
      // In the dual centre the three Smith lifts are 0,x0,2x0.
      add(
        value.scale(CyclotomicNumber.rootOfUnity(3, characterChart * c.isolatedCosets[classChart])),
      );
    } else {
      add(value, c.centralizer.F);
    }
  } else {
    properProjection(row, column, add);
    if (!project) {
      properCorrection(row, column, delta, add);
    }
  }
  const collected = Object.freeze([...terms.values()]);
  const evaluate = torusEvaluation(
    collected,
    (size, k, j) => {
      r.point(size, k, characterChart);
      c.point(size, j, classChart);
    },
    (values) => [1n, ...values.map(integer)],
  );
  let kind: E6CharacterExpression['kind'] = 'irreducible';
  if (project) {
    kind = 'uniform-projection';
  }
  return Object.freeze({ kind, characterChart, classChart, terms: collected, ...evaluate });
}
