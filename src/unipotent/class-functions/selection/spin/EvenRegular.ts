import { CyclotomicRadicalValue } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { q } from '../../../../algebra/LaurentPolynomial.js';
import { centralTorusExpression } from '../../symbolic/CentralExpression.js';
import { integer, polynomial, type NativePoint } from '../Exact.js';
import { coefficients } from '../Multiplicity.js';
import { coordinate } from '../Primary.js';
import { selector, type Entry, type Prepared } from '../Selection.js';
import { chart } from '../Tori.js';
import type { ParameterModel, OrdinaryParameterValues } from '../Parameters.js';
import type { OrdinaryCharacterSelector, OrdinaryFamily } from '../Types.js';
import type { RegularSpinGroup } from './Types.js';

/** The central isogeny has trivial kernel on geometric points in
 * characteristic two. Retain the full action on the two central axes. */
export function evenRegular<R, C>(
  group: RegularSpinGroup,
  rows: () => Iterable<Entry<R>, void, undefined>,
  columns: () => Iterable<Entry<C>, void, undefined>,
  prepare: (r: R, c: C) => Prepared,
  model: (family: OrdinaryFamily) => ParameterModel,
): OrdinaryCharacterSelector {
  const graph = Number(group.form === 'nonsplit');
  const sign = 1 - 2 * graph;
  const action = [
    [1, 0 - graph],
    [0, sign],
  ];
  const centre = centralTorusExpression(action);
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
    if (
      v.length !== 2 ||
      v[0] < 0n ||
      v[0] >= size - 1n ||
      v[1] < 0n ||
      v[1] >= size - BigInt(sign)
    ) {
      throw new RangeError('Choose canonical regular Spin central digits');
    }
    return v;
  }
  // qF-I is triangular. Its diagonal gives a rectangular fundamental
  // domain both for column digits and for weights on the dual lattice.
  function product(f: OrdinaryFamily): ParameterModel {
    const base = model({ ...f, inputs: f.inputs.slice(0, -2) });
    const row = f.side === 'character',
      n = f.inputs.length - 2;
    function lift(x: ReturnType<ParameterModel['fromPoint']>, v: readonly bigint[]) {
      const tail = v.map(String),
        values = [...x.parameters.values, ...tail];
      if (row) {
        return { parameters: { values }, point: { ...x.point, character: values } };
      }
      return { parameters: { values }, point: { ...x.point, classCoordinates: tail } };
    }
    return {
      describe() {
        const p = base.describe();
        if (p.kind !== 'orthogonal-orbits' && p.kind !== 'reciprocal-dual') {
          throw new Error('Expected orthogonal parameters');
        }
        let prefix = 'x';
        if (row) {
          prefix = 'k';
        }
        const free = [...p.free, n, n + 1];
        return { ...p, free, names: free.map((i) => prefix + (i + 1)), centralFrobenius: action };
      },
      *points(size: bigint) {
        for (const x of base.points(size)) {
          for (let i = 0n; i < size - 1n; i++) {
            for (let j = 0n; j < size - BigInt(sign); j++) {
              yield lift(x, [i, j]);
            }
          }
        }
      },
      fromPoint(p: NativePoint) {
        let v = p.coordinates;
        if (row) {
          v = p.character;
        }
        return lift(
          base.fromPoint({ ...p, character: p.character.slice(0, -2), coordinates: [] }),
          digits(v, p.fieldSize),
        );
      },
      fromParameters(size: bigint, args: OrdinaryParameterValues) {
        const v = args.values.map(integer);
        return lift(
          base.fromParameters(size, { ...args, values: args.values.slice(0, -2) }),
          digits(v, size),
        );
      },
    };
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
    undefined,
    product,
  );
}
