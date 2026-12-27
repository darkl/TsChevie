import { CyclotomicHalfPolynomial as Value } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber as Cyc } from '../../../../../algebra/CyclotomicNumber.js';
import { q, ZERO } from '../../../../../algebra/LaurentPolynomial.js';
import { fractions, inverse } from '../../../../../algebra/Matrix.js';
import { integer, Rational } from '../../../../../algebra/Rational.js';
import { freezePolynomialMatrix, torusEvaluation } from '../../../symbolic/TorusPhase.js';
import type { E6Weight, E6Character } from '../Jordan.js';
import { chartAt, type E6Chart } from '../Parameters.js';
import { properCorrection } from '../Signed.js';
import { properProjection, type E6Sink } from '../Tori.js';
import { central, pairing, type E6CharacterExpression, type E6CharacterTerm } from '../Values.js';
import { e6Weyl } from '../Weyl.js';
import type { CubicE6Class, CubicE6Character, CubicE6Options } from './Catalog.js';
import { sign, third } from './Fibres.js';
import { pureGreen, pureDifference } from './Green.js';
import { seeds } from './Seeds.js';
import { mixed } from './Induction.js';

type Theta = E6CharacterTerm['theta'];

// The first six coordinates of a dual CE6 point x are adjoint.
// The contravariant pairing uses K⁻¹x, with its full denominator three.
const lifts = new WeakMap<E6Chart, E6Chart>();
function lift(chart: E6Chart) {
  let result = lifts.get(chart);
  if (result === undefined) {
    const K = inverse(fractions(e6Weyl().group.cartan));
    const numerator = K.map((row) =>
      chart.numerator[0].map((_, j) =>
        row.reduce((s, a, i) => s.add(chart.numerator[i][j].mul(a.mul(3).toBigInt())), ZERO),
      ),
    );
    result = { thirds: chart.thirds, numerator, denominator: chart.denominator.mul(3) };
    lifts.set(chart, result);
  }
  return result;
}

// Substitute y_sc=K⁻¹(y−νv) and 3r=xv+δb/N into the rank-seven
// pairing. The remaining term bν/3 couples both cyclic coordinates.
function extend(
  t: Theta,
  r: CubicE6Character,
  c: CubicE6Class,
  delta: number,
  direct: boolean,
): Theta {
  const N = q.sub(delta);
  let period = N.mul(3),
    step = 3;
  if (direct) {
    period = N;
    step = 1;
  }
  const k = t.numerator.length,
    l = t.numerator[0].length;
  const numerator = Array.from({ length: k + 1 }, (_, i) =>
    Array.from({ length: l + 1 }, (_, j) => {
      let a = 0,
        b = 0;
      if (i === 0) {
        a = -r.residue;
      }
      if (j === 0) {
        b = delta * c.residue;
      }
      if (i === k) {
        a = step;
      }
      if (j === l) {
        b = step;
      }
      return (t.numerator[i]?.[j] ?? ZERO).mul(period).add(t.denominator.mul(a * b));
    }),
  );
  return Object.freeze({
    numerator: freezePolynomialMatrix(numerator),
    denominator: t.denominator.mul(period),
  });
}

function differences(row: E6Weight, c: CubicE6Class, j: number, y: E6Chart, add: E6Sink) {
  const k = c.translation;
  if (k === undefined) {
    return;
  }
  const col = c.projected;
  // Opposition negates the Lang mark, keeping the semisimple character.
  // Summing the two Fourier terms gives 2 at equality and -1 elsewhere.
  const shift = k - j;
  function trace(offset: number = 0) {
    if (third(shift + offset) === 0) {
      return 2;
    }
    return -1;
  }
  if (col.domain.type === 'E6') {
    const u = col.columns[0];
    let total = Value.of(pureDifference(row, u)).scale(new Rational(1, 2));
    for (const { seed, weight } of seeds(row)) {
      total = total.add(Value.of(pureGreen(seed.relative, u)).scale(weight));
    }
    add(total.scale(trace()));
    return;
  }
  for (const { seed, weight } of seeds(row)) {
    for (const { A, value, offset } of mixed(seed, col, y)) {
      add(value.scale(weight.mul(trace(offset))), seed.D, A);
    }
  }
}

function evaluate(
  r: CubicE6Character,
  c: CubicE6Class,
  x: number,
  y: number,
  terms: readonly E6CharacterTerm[],
): E6CharacterExpression {
  const evaluation = torusEvaluation(
    terms,
    (size, k, l) => {
      r.validate(size, k, x);
      c.validate(size, l, y);
    },
    (a) => [1n, ...a.map(integer)],
  );
  return Object.freeze({
    kind: 'irreducible',
    characterChart: x,
    classChart: y,
    terms: Object.freeze(terms),
    ...evaluation,
  });
}

/** Assemble a regular character or one ordered constituent on its actual central lift. */
export function cubicValue(
  r: CubicE6Character,
  w: E6Weight | E6Character,
  c: CubicE6Class,
  o: CubicE6Options,
): E6CharacterExpression {
  const x = o.characterChart ?? r.defaultChart,
    y = o.classChart ?? c.defaultChart;
  const X = chartAt(r.domain.charts, x),
    Y = chartAt(c.domain.charts, y);
  const delta = sign(r.domain.field);
  const regular = r.group === 'regular';
  const col = c.projected;
  if ('expression' in w) {
    const entry = w.expression(col, { characterChart: x, classChart: y });
    if (!regular) {
      return entry;
    }
    return evaluate(
      r,
      c,
      x,
      y,
      entry.terms.map(({ coefficient, theta }) =>
        Object.freeze({ coefficient, theta: extend(theta, r, c, delta, true) }),
      ),
    );
  }
  const pair = pairing(lift(X), Y);
  const collected = new Map<string, E6CharacterTerm>();
  let scalar = Cyc.rootOfUnity(3, r.centralExponent * c.lift);
  if (r.constituent !== undefined) {
    scalar = scalar.mul(new Rational(1, 3));
  }
  const add: E6Sink = (value, D, A) => {
    if (value.isZero) {
      return;
    }
    let theta = pair(D, A);
    if (regular) {
      theta = extend(theta, r, c, delta, false);
    }
    const key = theta.denominator + '|' + theta.numerator.join(';');
    let coefficient = value.scale(scalar);
    const prev = collected.get(key);
    if (prev !== undefined) {
      coefficient = coefficient.add(prev.coefficient);
    }
    if (coefficient.isZero) {
      collected.delete(key);
    } else {
      collected.set(key, Object.freeze({ coefficient, theta }));
    }
  };
  if (w.domain.type === 'E6') {
    add(central(w, col, delta, false));
  } else {
    properProjection(w, col, add);
    properCorrection(w, col, delta, add);
  }
  if (r.constituent !== undefined) {
    differences(w, c, r.constituent, Y, add);
  }
  return evaluate(r, c, x, y, [...collected.values()]);
}
