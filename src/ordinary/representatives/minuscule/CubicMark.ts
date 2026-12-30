import { Rational } from '../../../algebra/Rational.js';
import { pairing } from '../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { OrdinaryFamily } from '../../index.js';
import type { Field } from '../Field.js';
import type { Module } from './Module.js';
import type { lift } from './Lift.js';

/** The two Lang coordinates on the proper type A supports. A translated lift adds δk in the centre of
 * simply connected E₆, independently of the exponent of s. */
export function cubicMark(f: OrdinaryFamily) {
  const column = f.marks.find((m) => m.kind === 'e6-column');
  const component = f.marks.find((m) => m.kind === 'component');
  const j =
    column?.determinant ??
    component?.exponent ??
    f.marks.find((m) => m.kind === 'e7-column')?.reference.cubic;
  const k = column?.translation;
  if (j !== undefined || k !== undefined) {
    return { determinant: j ?? 0, translation: k ?? 0 };
  }
  return undefined;
}

/** Conjugate by h with h⁻¹F(h)=s^j z^(δk). On a returning
 * root α unwind (qτ−1)y = jx + δkv/|Z| around its orbit.
 * Its denominator divides q^d−1 since the defect centralizes
 * every root of the local diagram. No choice of cube root. */
export function conjugation(
  m: Module,
  t: ReturnType<typeof lift>,
  E: Field,
  q: number,
  target: readonly number[],
  mark: NonNullable<ReturnType<typeof cubicMark>>,
) {
  const delta = 1 - 2 * Number(t.twisted);
  const order = ([3, 2] as const)[Number(m.rank === 7)];
  const weight = t.x.map((x, i) =>
    x.mul(mark.determinant).add(new Rational(m.charge[i] * delta * mark.translation, order)),
  );
  const values = m.K.map((row) => pairing(row, weight));
  return (r: number) => {
    let v = 0n,
      power = 1n,
      current = r;
    do {
      v += power * pairing(m.datum.roots[current], values).toBigInt();
      current = target.indexOf(current);
      power *= BigInt(q);
    } while (current !== r);
    return E.at(new Rational(v, power - 1n));
  };
}
