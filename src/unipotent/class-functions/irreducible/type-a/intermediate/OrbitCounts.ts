import { q, ZERO } from '../../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial as Polynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import { valueProduct, rationalValue } from '../../../../green/factorization/GreenPolynomials.js';
import { divisors } from '../../../catalogs/DeterminantCounts.js';
import { mobius } from '../../../catalogs/PrimaryCounting.js';
import { primaryBlockSize } from '../../../catalogs/PrimaryProfiles.js';
import {
  addClassCounts,
  scaleClassCount,
} from '../../../catalogs/projective/ProjectiveTraceCounts.js';
import { cycleSelections } from '../../../catalogs/projective/ScalarOrbitCounts.js';
import { common } from './OrbitProfiles.js';
import type { IntermediateTypeADomain, IntermediateTypeAProfile } from './CatalogTypes.js';

const zero = new Polynomial(0);
const one = new Polynomial(1);

interface State {
  readonly counts: readonly number[];
  readonly determinant: number;
  readonly weight: Polynomial;
}

interface Colour {
  readonly degree: number;
  readonly residue: number;
  readonly size: number;
  readonly required: number;
}

function colours(profile: IntermediateTypeAProfile): Colour[] {
  const groups = new Map<string, Colour>();
  for (const p of profile.primary) {
    const { degree, residue } = p;
    const key = [degree, residue, ...p.partition].join(',');
    const required = (groups.get(key)?.required ?? 0) + 1;
    groups.set(key, { degree, residue, size: primaryBlockSize(p), required });
  }
  return [...groups.values()];
}

// An orbit of exact period a and determinant exponent k modulo D.
// Restriction to the e-th fixed group multiplies the determinant by a/e.
export function determinantOrbitSupply(a: number, k: number, D: number, step: number): Polynomial {
  let sum = ZERO;
  for (const e of divisors(a)) {
    const divisor = common(a / e, D);
    if (k % divisor === 0) {
      sum = sum.add(
        q
          .pow(e)
          .sub(step ** e)
          .mul(mobius(a / e) * divisor),
      );
    }
  }
  return new Polynomial(sum, a * D);
}

function advance(
  states: Map<string, State>,
  tags: readonly Colour[],
  required: readonly number[],
  copies: number,
  k: number,
  D: number,
  available: Polynomial,
) {
  const result = new Map<string, State>();
  const choices = [...cycleSelections(required, copies, available)];
  for (const { counts, determinant, weight } of states.values()) {
    for (const choice of choices) {
      const updated = counts.map((x, i) => x + choice.counts[i]);
      if (updated.some((x, i) => x > tags[i].required)) {
        continue;
      }
      const size = choice.counts.reduce((s, x, i) => s + (x / copies) * tags[i].size, 0);
      const index = (determinant + size * k) % D;
      const key = [index, ...updated].join(',');
      const prev = result.get(key)?.weight ?? zero;
      result.set(key, {
        counts: updated,
        determinant: index,
        weight: addClassCounts(prev, rationalValue(valueProduct([weight, choice.value]))),
      });
    }
  }
  return result;
}

/** Möbius inversion on translation subgroups. At the additional order f,
 * a compressed orbit with exponent k splits into c=gcd(f,k) orbits.
 * Each of the c colours must agree, and its residue is k/c modulo h. */
export function determinantDistribution(domain: IntermediateTypeADomain) {
  const { dimension: n, fieldIndex, step } = domain;
  const D = common(fieldIndex, n);
  const cache = new Map<string, Polynomial>();

  function supply(a: number, k: number) {
    const key = a + ',' + k;
    let count = cache.get(key);
    if (count === undefined) {
      count = determinantOrbitSupply(a, k, D, step);
      cache.set(key, count);
    }
    return count;
  }

  return (profile: IntermediateTypeAProfile): readonly Polynomial[] => {
    const { order: h } = profile;
    const tags = colours(profile);
    const result = Array<Polynomial>(D).fill(zero);
    for (const f of divisors(D / h)) {
      const sign = mobius(f);
      if (sign === 0) {
        continue;
      }

      const order = h * f;
      let shift = 0;
      if (order % 2 === 0 && (n / order) % 2 !== 0 && fieldIndex === D) {
        shift = D / 2;
      }

      let states = new Map<string, State>();
      states.set('', { counts: tags.map(() => 0), determinant: shift, weight: one });

      // Iterate just the degree pools capable of producing a requested decoration.
      for (let k = 0; k < D; k++) {
        const c = common(k, f);
        const targets = new Set(
          tags
            .filter((t) => t.residue === (k / c) % h && (t.degree * c) % f === 0 && t.required >= c)
            .map((t) => t.degree),
        );
        for (const degree of targets) {
          const required = tags.map((t) => {
            if (t.degree === degree && t.residue === (k / c) % h) {
              return t.required;
            }
            return 0;
          });
          const count = supply((degree * c) / f, k);
          if (!count.isZero) {
            states = advance(states, tags, required, c, k, D, count);
          }
        }
      }

      for (const { counts, determinant, weight } of states.values()) {
        if (counts.every((x, i) => x === tags[i].required)) {
          result[determinant] = addClassCounts(result[determinant], scaleClassCount(weight, sign));
        }
      }
    }
    return result;
  };
}
