import { Rational } from '../../algebra/Rational.js';
import type { OrdinaryFamily, OrdinaryFamilyPoint, OrdinaryGroup } from '../index.js';
import { fields, type Fields } from './Field.js';
import { identity, matrices, equal, reversal, type Matrix } from './Matrix.js';
import { multiplication } from './TypeA.js';
import type {
  OrdinaryMatrixRepresentative as Representative,
  OrdinaryPrimaryBlock,
} from './Types.js';

type Plane = Extract<OrdinaryGroup, { kind: 'plane' }>;

/** Sections for invariants, inverse pairs and coinvariants. In a
 * nonsplit unit group x is a single quadratic-field exponent. */
function coordinates({ form, group }: Plane, label: string, q: bigint, point: OrdinaryFamilyPoint) {
  const split = form === 'split';
  const [i, j = 0n] = point.parameters.values.map(BigInt);
  const fixed = label === 'fixed',
    outer = label === 'outer';
  const units = group === 'GSO' || group === 'GO' || group === 'GSpin';
  const projective = group === 'PSO' || group === 'PGO';
  const image = group === 'PO-image' || group === 'PSO-image';
  const squares = group === 'Omega' || group === 'POmega';
  let n = q + 1n;
  if (split) {
    n = q - 1n;
  }
  const g = 2n - (n % 2n),
    b = 2n - ((n / g) % 2n);
  let x = i,
    y = j;
  if (units) {
    if (fixed) {
      if (split) {
        y = i;
      } else {
        x = i * (q + 1n);
      }
    }
  } else {
    if (fixed) {
      let d = n;
      if (image) {
        d /= g;
      }
      x *= d / (2n - (d % 2n));
    }
    if (squares) {
      x *= g;
    }
    if (!projective) {
      if (split) {
        y = (n - x) % n;
      } else {
        x *= q - 1n;
      }
    }
  }
  let quotient: Representative['quotient'];
  if (projective) {
    let stabilizer: 1 | 2 = 1;
    if (group === 'PGO' && g === 2n && (outer || (fixed && i !== 0n))) {
      stabilizer = 2;
    }
    quotient = { kernel: 'scalars', stabilizer };
  }
  if (image || group === 'POmega') {
    let stabilizer: 1 | 2 = 1;
    if (group === 'PO-image' && b === 2n && (outer || (fixed && i !== 0n))) {
      stabilizer = 2;
    }
    quotient = { kernel: 'sign', stabilizer };
  }
  return { x, y, split, outer, quotient };
}

/** Write the quadratic etale algebra in a Witt basis. In odd
 * characteristic delta² is the chosen generator of the entry field.
 * At two use a trace-one vector and record its norm. */
function planeModel(tower: Fields, split: boolean, x: bigint, y: bigint) {
  const b = tower.base,
    q = b.size;
  if (split) {
    const unit = [
      [b.pow(b.generator, x), 0],
      [0, b.pow(b.generator, y)],
    ];
    return {
      unit,
      reflection: reversal(2),
      gram: reversal(2),
      quadratic: [
        [0, 1],
        [0, 0],
      ],
    };
  }
  const E = tower.over(2),
    z = E.generator,
    a = matrices(b);
  const raw = multiplication(E, q, 2, E.pow(z, x));
  let delta: number, reflection: Matrix, gram: Matrix, quadratic: Matrix;
  if (q % 2 === 0) {
    delta = E.mul(z, E.inverse(E.add(z, E.pow(z, q))));
    reflection = [
      [1, 1],
      [0, 1],
    ];
    gram = reversal(2);
    quadratic = [
      [1, 1],
      [0, E.pow(delta, q + 1)],
    ];
  } else {
    delta = E.pow(z, (q + 1) / 2);
    reflection = [
      [1, 0],
      [0, b.neg(1)],
    ];
    gram = [
      [1, 0],
      [0, b.neg(b.generator)],
    ];
    quadratic = gram;
  }
  const basis = [
    [1, delta % q],
    [0, Math.floor(delta / q)],
  ];
  const unit = a.conjugate(a.solve(basis).inverse, raw);
  return { unit, reflection, gram, quadratic };
}

function spectrum(
  q: bigint,
  split: boolean,
  outer: boolean,
  x: bigint,
  y: bigint,
): OrdinaryPrimaryBlock[] {
  const m = q - 1n;
  function pair(a: bigint, c: bigint, d: bigint) {
    const t = String(new Rational(a, d));
    if (a === c) {
      return [{ degree: 1, turn: t, partition: [1, 1] }];
    }
    return [
      { degree: 1, turn: t, partition: [1] },
      { degree: 1, turn: String(new Rational(c, d)), partition: [1] },
    ];
  }
  if (outer) {
    const v = (x + y) % m;
    if (q % 2n === 0n) {
      return [{ degree: 1, turn: String(new Rational(((v * q) / 2n) % m, m)), partition: [2] }];
    }
    if (v % 2n !== 0n) {
      return [{ degree: 2, turn: String(new Rational(v, 2n * m)), partition: [1] }];
    }
    return pair(v, v + m, 2n * m);
  }
  if (split) {
    return pair(x, y, m);
  }
  const h = q * q - 1n;
  if (x % (q + 1n) === 0n) {
    return pair(x, x, h);
  }
  return [{ degree: 2, turn: String(new Rational(x, h)), partition: [1] }];
}

/** Multiplication in the split or quadratic algebra followed, on the
 * outer coset, by coordinate exchange or quadratic conjugation. */
export function planeRepresentative(
  group: Plane,
  f: OrdinaryFamily,
  q: number,
  point: OrdinaryFamilyPoint,
): Representative {
  const tower = fields(q, false),
    b = tower.base,
    a = matrices(b);
  const { x, y, split, outer, quotient } = coordinates(group, f.label, BigInt(q), point);
  const { unit, reflection, gram, quadratic } = planeModel(tower, split, x, y);
  const multiplier = b.pow(b.generator, x + y);
  let matrix = unit;
  if (outer) {
    matrix = a.times(unit, reflection);
  }
  const determinant = a.solve(matrix).determinant;
  let expected = multiplier;
  if (outer) {
    expected = b.neg(expected);
  }
  if (determinant !== expected) {
    throw new Error('Wrong plane determinant');
  }
  a.checkForm(matrix, gram, multiplier);
  let semisimple = matrix,
    unipotent = identity(2);
  if (q % 2 === 0) {
    const h = a.times(a.star(matrix), a.times(quadratic, matrix));
    if (h.some((row, i) => row[i] !== b.mul(multiplier, quadratic[i][i]))) {
      throw new Error('Wrong plane quadratic form');
    }
    if (outer) {
      const c = b.pow(multiplier, q / 2);
      semisimple = [
        [c, 0],
        [0, c],
      ];
      unipotent = matrix.map((row) => row.map((v) => b.mul(v, b.inverse(c))));
      if (!equal(a.times(unipotent, unipotent), identity(2))) {
        throw new Error('Wrong outer unipotent');
      }
    }
  }
  return {
    kind: 'matrix',
    point,
    field: b.data,
    gram,
    ...(q % 2 === 0 && { quadratic }),
    matrix,
    semisimple,
    unipotent,
    determinant,
    multiplier,
    primary: spectrum(BigInt(q), split, outer, x, y),
    ...(quotient !== undefined && { quotient }),
  };
}
