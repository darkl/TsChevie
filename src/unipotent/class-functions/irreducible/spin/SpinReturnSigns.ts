import { q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { ClassicalSymbol } from '../../../classical/characters/ClassicalSymbols.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { returnBlock } from '../ordinary-return/ReturnPoint.js';
import { referenceSymbol, returnSources } from '../ordinary-return/ReturnSources.js';
import { flatClass, positiveGreen } from '../quadratic/QuadraticGreen.js';
import { quadraticSources } from '../quadratic/QuadraticSources.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { doubledCycles, spinFixedBlock, type SpinReturnSource } from './SpinReturnTori.js';

/** A sign σ determined by a triangular congruence on an odd prime power q.
 * Add the lower coefficients times their signs (default +1). The sum is
 * integral, and adding σ times leading makes it divisible by modulus.
 * See Theorem 22.6 and §33.4. */
export interface SpinReturnSign {
  readonly height: number;
  /** Residual Witt sign in D. Absent on symplectic returns in B. */
  readonly form?: Sign;
  readonly modulus: bigint;
  readonly leading: LaurentPolynomial;
  readonly lower: readonly {
    readonly coefficient: ValuePolynomial;
    readonly sourceSign?: SpinReturnSign;
  }[];
}

type Contribution = readonly [LaurentPolynomial, Rational];

function symplecticReference(h: number, limit: number) {
  const even = Array.from({ length: h + 1 }, (_, i) => 2 * i);
  const special = new ClassicalSymbol([even, even.slice(1).map((x) => x - 1)]);
  const flat = flatClass(h);
  return {
    sources: quadraticSources(special, limit),
    green: (s: SpinReturnSource) => positiveGreen(flat, s.height, doubledCycles(s)),
  };
}

function orthogonalReference(h: number, form: Sign, limit: number) {
  const d = 2 * h;
  const partition = Array.from({ length: d }, (_, i) => 2 * d - 1 - 2 * i);
  // On this staircase the κ(2) of each primitive sign cancels the
  // conversion to the bilinear pairing. The i-th ascending chain
  // contributes κ(-1)^(i+i), and the half-dimension is even. Only
  // the last sign and the nonsplit origin survive in the native label.
  const signs = partition.map((): Sign => 1);
  signs[0] = form;
  const flat = returnBlock({ eigenvalue: 1, partition, signs }, { minus: 1, two: 1 });
  return {
    sources: returnSources(referenceSymbol(h, form), limit),
    green(s: SpinReturnSource): LaurentPolynomial {
      // The entire torus is at +1. There is a unique direct transport
      // and every torus phase is one.
      const local = spinFixedBlock(flat, 1, s.height).greenValue(doubledCycles(s));
      if ('direct' in local) {
        return local.direct;
      }
      return local;
    },
  };
}

/** Construct a shared, q-free congruence for each needed height and form.
 * The vacuum and the proved first signs (§§22.7, 33.4) contribute +1. */
export function returnSignRules(
  limit: number,
): (height: number, form?: Sign) => SpinReturnSign | undefined {
  const cache = new Map<string, SpinReturnSign>();
  function rule(height: number, form?: Sign): SpinReturnSign | undefined {
    if (height <= 1) {
      return undefined;
    }
    const key = height + ':' + String(form);
    const previous = cache.get(key);
    if (previous !== undefined) {
      return previous;
    }
    const dimension = 2 * height + Number(form === undefined);
    const modulus = 2n ** BigInt(height + Number(form === undefined));
    let reference: {
      readonly sources: readonly SpinReturnSource[];
      green(source: SpinReturnSource): LaurentPolynomial;
    };
    if (form === undefined) {
      reference = symplecticReference(height, limit);
    } else {
      reference = orthogonalReference(height, form, limit);
    }
    const groups = new Map<SpinReturnSign | undefined, Contribution[]>();
    for (const source of reference.sources) {
      if (source.height === height) {
        continue;
      }
      const value = reference.green(source);
      if (value.isZero) {
        continue;
      }
      const sign = rule(source.height, source.form);
      const parts = groups.get(sign) ?? [];
      parts.push([value, source.coefficient.mul(modulus / 2n)]);
      groups.set(sign, parts);
    }
    const lower: SpinReturnSign['lower'][number][] = [];
    for (const [sourceSign, parts] of groups) {
      const coefficient = polynomialCombination(parts);
      if (coefficient.isZero) {
        continue;
      }
      if (sourceSign === undefined) {
        lower.push(Object.freeze({ coefficient }));
      } else {
        lower.push(Object.freeze({ coefficient, sourceSign }));
      }
    }
    const extra: { form?: Sign } = {};
    if (form !== undefined) {
      extra.form = form;
    }
    const sign = Object.freeze({
      ...extra,
      height,
      modulus,
      leading: q.pow((dimension ** 3 - dimension) / 6),
      lower: Object.freeze(lower),
    });
    cache.set(key, sign);
    return sign;
  }
  return rule;
}

/** Evaluate the congruences at one field, clearing denominators after summation. */
export function returnSignAt(fieldSize: bigint): (source?: SpinReturnSign) => Sign {
  const cache = new Map<SpinReturnSign, Sign>();
  function resolve(source?: SpinReturnSign): Sign {
    if (source === undefined) {
      return 1;
    }
    const previous = cache.get(source);
    if (previous !== undefined) {
      return previous;
    }
    const lower = polynomialCombination(
      source.lower.map((term) => [term.coefficient, resolve(term.sourceSign)]),
    );
    const residue = lower.evaluate(fieldSize).toBigInt();
    const leading = source.leading.evaluate(fieldSize).toBigInt();
    for (const sign of [1, -1] as const) {
      if ((residue + BigInt(sign) * leading) % source.modulus === 0n) {
        cache.set(source, sign);
        return sign;
      }
    }
    throw new Error('The ordinary source failed its integral sign congruence');
  }
  return resolve;
}

/** Use the same sign rules for ordinary evaluations at an already specified field. */
export function sourceSigns(
  fieldSize: bigint,
  limit: number,
): (height: number, form?: Sign) => Sign {
  const rule = returnSignRules(limit);
  const resolve = returnSignAt(fieldSize);
  return (height, form) => resolve(rule(height, form));
}
