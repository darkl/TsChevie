import type { OrdinaryFamily, OrdinaryFamilyPoint } from '../../index.js';
import type { OrdinaryMatrixRepresentative } from '../Types.js';
import { modularInverse } from '../../../algebra/Rational.js';
import { reference } from './Primitive.js';
import { orderFour, coxeter } from './Coxeter.js';
import { orthogonal } from './Orthogonal.js';
import { levi } from './Levi.js';
import { mixed } from './Mixed.js';
import { tripleMark } from './Triple.js';
import { wallTriple } from './Wall.js';
import { diagonal, translate } from './Diagonal.js';
import { localWord } from './Unipotent.js';
import { localPower } from './Local.js';
import { fields } from '../Field.js';
import { identity, matrices, equal, table, type Matrix } from '../Matrix.js';
import { checkSpectrum } from '../Spectrum.js';
import { minuscule, section, form } from './Module.js';
import { lift, type Group } from './Lift.js';
import { traces, parameters, scales } from './Characters.js';

/** Semisimple descent in the fundamental weight basis, including
 * the scalar twist for each regular or projective class. */
export function exceptionalE(
  g: Group,
  f: OrdinaryFamily,
  q: number,
  point: OrdinaryFamilyPoint,
  maxFixedBorels: number,
): OrdinaryMatrixRepresentative {
  const m = minuscule(([6, 7] as const)[Number(g.kind === 'e7')]);
  const t = lift(m, g, f, q, point);
  const b = fields(q, t.twisted).base;
  let conjugation = 1;
  if (t.twisted) {
    conjugation = q;
  }
  const a = matrices(b, conjugation);
  let local = localPower(m, g, f, b.data.characteristic);
  const fourth = orderFour(m, g, f);
  if (fourth !== undefined) {
    local = 1;
  }
  const n = m.weights.length;
  const split = t.turns.every((u, i) => {
    if (t.twisted) {
      return u.mul(q).add(t.turns[m.opposite[i]]).denominator === 1n;
    }
    return u.mul(q - 1).denominator === 1n;
  });
  let chart: NonNullable<OrdinaryMatrixRepresentative['minuscule']>['section'];
  let semisimple: Matrix,
    unipotent: Matrix = identity(n);
  let product;
  if (split) {
    product = diagonal(m, g, f, b, q, maxFixedBorels) ?? localWord(m, g, f, b, q);
  }
  let descended, restriction, fork, triple;

  if (local === undefined && product === undefined) {
    descended = mixed(m, g, f, b, q, t);
    if (descended === undefined) {
      restriction = levi(m, g, f, b, q, t);
    }
    if (descended === undefined && restriction === undefined) {
      fork = orthogonal(m, g, f, b, q, t);
    }
    if (descended === undefined && restriction === undefined && fork === undefined) {
      // The order-twelve triality return in the perpendicular D4
      // need not factor through elementary torus changes.
      triple = tripleMark(g, f);
      if (
        triple === undefined ||
        f.domain.kind !== 'exceptional-centre' ||
        f.domain.centralizerType !== 'A1+A1+A1' ||
        !/^2(,2)*$/.test(f.label)
      ) {
        throw new RangeError('Unsupported rational E-type unipotent label ' + f.label);
      }
      local = 1;
    }
  }
  const data = traces(m, b, t);
  if (fork !== undefined) {
    ({ unipotent, semisimple } = fork);
  } else if (restriction !== undefined) {
    ({ unipotent, semisimple } = restriction);
  } else if (descended !== undefined) {
    ({ unipotent, semisimple } = descended);
  } else if (local === undefined || (split && (local === 0 || product !== undefined))) {
    if (product !== undefined) {
      unipotent = product.matrix;
    }

    const values = t.turns.map(b.at);
    semisimple = table(n, (i, j) => Number(i === j) * values[i]);
  } else {
    let base;
    if (fourth?.position !== undefined) {
      base = reference(m, t);
    }
    const origin = base?.origin ?? t;
    let source = data;
    if (base !== undefined) {
      source = traces(m, b, origin);
    }
    const digits = parameters(m, b, t.scalar, source);
    const diagonal = scales(m, b, t.scalar);
    const regular = section(m, b, digits, diagonal);
    checkSpectrum(b, regular, source.e);
    let p = BigInt(b.data.characteristic);
    while (p < BigInt(n)) {
      p *= BigInt(b.data.characteristic);
    }
    const e = p * modularInverse(p, source.order);
    semisimple = a.power(regular, e);
    if (local !== 0) {
      const u = a.times(regular, a.solve(semisimple).inverse);
      unipotent = a.power(u, BigInt(local));
      if (equal(unipotent, identity(n)) || !equal(a.power(unipotent, p), identity(n))) {
        throw new Error('Invalid unipotent power of the regular section');
      }
    }
    const exponent = e + BigInt(local) * (1n + e * (source.order - 1n));
    chart = { nodes: m.order.slice(), digits, diagonal, exponent: String(exponent) };
    if (fourth !== undefined) {
      const packet = coxeter(m, b, origin, semisimple, unipotent, fourth, base?.turn);
      semisimple = packet.semisimple;
      unipotent = packet.unipotent;
      chart = { ...chart, exponent: String(e), coxeter: packet.chart };
    }
    if (triple !== undefined) {
      const sign = wallTriple(m, b, unipotent);
      if (sign !== triple.want) {
        semisimple = translate(m, b, semisimple);
        unipotent = translate(m, b, unipotent);
        if (wallTriple(m, b, unipotent) !== triple.want) {
          throw new Error('Incorrect section diagonal');
        }
      }
      chart = { ...chart, wallSign: sign, translation: Number(sign !== triple.want) };
    }
  }
  const matrix = a.times(semisimple, unipotent);
  checkSpectrum(b, matrix, data.e);
  if (!equal(matrix, a.times(unipotent, semisimple))) {
    throw new Error('Noncommuting Jordan factors');
  }
  const determinant = a.solve(matrix).determinant;
  if (
    determinant !== b.at(t.scalar.mul(n)) ||
    !equal(a.power(semisimple, data.order), identity(n))
  ) {
    throw new Error('Incorrect minuscule determinant or torus period');
  }
  let forms: Pick<OrdinaryMatrixRepresentative, 'gram' | 'multiplier'> = {};
  if (t.twisted || m.rank === 7) {
    const gram = form(m, b);
    // The regular centre of twisted E6 is a norm-one torus.
    let multiplier = 1;
    if (m.rank === 7) {
      multiplier = b.at(t.scalar.mul(2));
    }
    a.checkForm(semisimple, gram, multiplier);
    a.checkForm(unipotent, gram);
    forms = { gram, multiplier };
  }
  return {
    kind: 'matrix',
    point,
    field: b.data,
    matrix,
    semisimple,
    unipotent,
    primary: [],
    determinant,
    ...forms,
    minuscule: {
      model: g.kind,
      isogeny: g.isogeny,
      weights: m.weights.map((w) => w.slice()),
      scalar: t.scalar.toString(),
      order: String(data.order),
      torus: t.x.map(String),
      splitting: data.field,
      ...(fork !== undefined && { orthogonal: fork.chart }),
      ...(restriction !== undefined && { levi: restriction.chart }),
      ...(descended !== undefined && { roots: descended.chart }),
      ...(product !== undefined && {
        roots: {
          word: product.word,
          ...(product.rotation !== undefined && { rotation: product.rotation }),
          translation: product.translation,
          ...(product.descent !== undefined && { descent: product.descent }),
        },
      }),
      ...(chart !== undefined && { section: chart }),
    },
  };
}
