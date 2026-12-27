import { CyclotomicRadicalValue } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { q } from '../../../../algebra/LaurentPolynomial.js';
import { centralTorusExpression } from '../../symbolic/CentralExpression.js';
import { polynomial, type NativePoint } from '../Exact.js';
import { coefficients } from '../Multiplicity.js';
import { coordinate } from '../Primary.js';
import { selector, type Entry, type Prepared } from '../Selection.js';
import { chart } from '../Tori.js';
import type { OrdinaryCharacterSelector } from '../Types.js';
import type { RegularSpinGroup } from './Types.js';

/** The central isogeny has trivial kernel on geometric points in
 * characteristic two. Retain the full action on the two central axes. */
export function evenRegular<R, C>(
  group: RegularSpinGroup,
  rows: () => Iterable<Entry<R>, void, undefined>,
  columns: () => Iterable<Entry<C>, void, undefined>,
  prepare: (r: R, c: C) => Prepared,
): OrdinaryCharacterSelector {
  const graph = Number(group.form === 'nonsplit');
  const sign = 1 - 2 * graph;
  const centre = centralTorusExpression([
    [1, -graph],
    [0, sign],
  ]);
  const order = q.sub(1).mul(q.sub(sign));
  function* extend<T>(
    entries: Iterable<Entry<T>, void, undefined>,
    prefix: string,
  ): Generator<Entry<T>, void, undefined> {
    for (const entry of entries) {
      const { centralizerOrder } = entry;
      yield {
        ...entry,
        inputs: [
          ...entry.inputs,
          coordinate({ name: prefix + 'R', modulus: q.sub(1) }),
          coordinate({ name: prefix + 'B', modulus: q.sub(sign) }),
        ],
        multiplicity: polynomial(coefficients(entry.multiplicity).mul(order)),
        ...(centralizerOrder !== undefined && {
          centralizerOrder: polynomial(coefficients(centralizerOrder).mul(order)),
        }),
      };
    }
  }
  function digits(input: readonly bigint[], size: bigint) {
    const v = input.slice(-2);
    if (v[0] < 0n || v[0] >= size - 1n || v[1] < 0n || v[1] >= size - BigInt(sign)) {
      throw new RangeError('Choose canonical regular Spin central digits');
    }
    return v;
  }
  return selector(
    group,
    () => extend(rows(), 'k'),
    () => extend(columns(), 'j'),
    (r, c) => {
      const base = prepare(r, c);
      return {
        ...base,
        central: chart(centre.theta),
        specialize(p: NativePoint) {
          const { fieldSize, character, coordinates } = p;
          const phase = centre.specialize(fieldSize, {
            weight: digits(character, fieldSize),
            digits: digits(coordinates, fieldSize),
          });
          const v = base.specialize({
            ...p,
            character: character.slice(0, -2),
            coordinates: coordinates.slice(0, -2),
          });
          if (v instanceof CyclotomicRadicalValue) {
            return new CyclotomicRadicalValue(v.a.mul(phase), v.b.mul(phase), v.radicand);
          }
          return v.mul(phase);
        },
      };
    },
  );
}
