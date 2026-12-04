// Split type-A Springer and closure conventions follow MIT Chevie.jl Ucl.jl/weyla.jl.
// Frank Luebeck & Jean Michel (C) 1992--2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { freezeMatrix } from '../algebra/Matrix.js';
import { gcd, safeNumber } from '../algebra/Rational.js';
import { cartanmat } from '../coxeter/CartanFamilies.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import { classicalClosureCovers } from './ClassicalClassParameters.js';
import {
  cyclicTypeAComponentNames,
  cyclicTypeALevi,
  cyclicTypeALocalSystems,
  cyclicTypeASeries,
} from './CyclicTypeAData.js';
import type { SpringerSeries, UnipotentClass, UnipotentClassMetadata } from './UnipotentFamily.js';

/**
 * Split-A metadata for a geometric center or its Frobenius-effective quotient.
 * Primitive characters of order d have support d*mu and relative group A_(n/d-1).
 * The geometry and component-character indices stay on the caller's full reduced
 * cyclic groups. effectiveCenter selects stable series and rational quotient labels.
 * Closure covers are geometric partition dominance and can be shared across fields.
 */
export function typeAClassMetadata(
  group: RootDatum,
  classes: readonly UnipotentClass[],
  effectiveCenter: number,
  closureCovers: UnipotentClassMetadata['closureCovers'] = classicalClosureCovers(classes),
): UnipotentClassMetadata {
  const series = cyclicTypeASeries(group.semisimpleRank + 1, effectiveCenter);
  const springerSeries: readonly SpringerSeries[] = Object.freeze(
    series.map((s, i) => {
      let harishChandraSeries: number | null = null;

      if (i === 0) {
        harishChandraSeries = 0;
      }

      return Object.freeze({
        relativeRank: s.degree - 1,
        relativeCartan: freezeMatrix(cartanmat('A', s.degree - 1)),
        levi: cyclicTypeALevi(group, s.order),
        defect: 0,
        centralCharacter: Object.freeze([Object.freeze({ order: s.order, exponent: s.exponent })]),
        harishChandraSeries,
        localSystems: cyclicTypeALocalSystems(classes, s),
      });
    }),
  );
  const rationalClasses: Array<readonly [number, number]> = [];
  const rationalClassNames: string[] = [];

  for (const [i, support] of classes.entries()) {
    const order = safeNumber(gcd(BigInt(support.componentGroupOrder), BigInt(effectiveCenter)));
    const names = cyclicTypeAComponentNames(order).classes;

    // F acts by q on C_a. Its twisted classes are the cosets of (q-1)C_a,
    // represented by consecutive powers of the geometric generator. Character
    // inflation instead multiplies exponents by a/order; using that multiplier
    // here would collapse SL4(F3)'s nonidentity coset to the identity coset.
    for (let power = 0; power < order; power++) {
      rationalClasses.push(Object.freeze([i, power] as const));
      let label = support.name;

      if (order > 1) {
        label += `(${names[power]})`;
      }

      rationalClassNames.push(label);
    }
  }

  return Object.freeze({
    springerSeries,
    closureCovers,
    rationalClasses: Object.freeze(rationalClasses),
    rationalClassNames: Object.freeze(rationalClassNames),
  });
}
