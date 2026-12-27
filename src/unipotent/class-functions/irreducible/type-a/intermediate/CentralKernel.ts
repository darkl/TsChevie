import type { Matrix } from '../../../../../algebra/Matrix.js';
import { gcd, integer, modularInverse } from '../../../../../algebra/Rational.js';
import type { FiniteField } from '../../../../../algebra/FiniteField.js';
import type { TypeACentralQuotient } from '../IntermediateTypeA.js';
import { centralFrobenius } from '../../../symbolic/CentralTorus.js';

/** Least nonnegative residue for a scalar action on a cyclic coordinate. */
export function mod(x: bigint, m: bigint): bigint {
  return ((x % m) + m) % m;
}

interface Kernel {
  readonly kernelOrder: number;
  readonly kernelCoordinates: readonly bigint[];
  readonly frobenius: Matrix;
}

/** Normalize the central embedding in the cocharacter basis of T. */
export function centralKernel(dimension: number, step: 1 | -1, group: TypeACentralQuotient) {
  if (group.dimension !== undefined && group.dimension !== dimension) {
    throw new RangeError('The central presentation has a different natural dimension');
  }
  if ((group.form === 'linear' && step !== 1) || (group.form === 'unitary' && step !== -1)) {
    throw new RangeError('The central presentation has a different linear or unitary form');
  }

  const { kernelOrder: m } = group;
  if (!Number.isSafeInteger(m) || m < 1 || dimension % m !== 0) {
    throw new RangeError('The central kernel order must divide the dimension');
  }
  const rank = group.frobenius?.length ?? group.kernelCoordinates?.length ?? 0;
  const frobenius = centralFrobenius(rank, group.frobenius);
  const b = Object.freeze((group.kernelCoordinates ?? Array<bigint>(rank).fill(0n)).map(integer));
  if (b.length !== rank) {
    throw new RangeError('Supply the central kernel in the torus basis');
  }

  return { kernelOrder: m, kernelCoordinates: b, frobenius };
}

/** The defect of Mb=εb modulo m must be killed by the characteristic. */
export function requiredPrimePart(
  { kernelOrder, kernelCoordinates: b, frobenius }: Kernel,
  step: 1 | -1,
): number {
  let divisor = BigInt(kernelOrder);
  for (const [i, row] of frobenius.entries()) {
    const image = row.reduce((s, x, j) => s + BigInt(x) * b[j], 0n);
    divisor = gcd(divisor, image - BigInt(step) * b[i]);
  }
  return kernelOrder / Number(divisor);
}

/** Remove the infinitesimal part for geometric points in characteristic p. */
export function primeToCharacteristic(order: number, p: number): number {
  while (p > 1 && order % p === 0) {
    order /= p;
  }
  return order;
}

/** Only the prime-to-characteristic kernel acts on geometric points. */
export function geometricOrder(kernel: Kernel, step: 1 | -1, field: FiniteField): number {
  const m = primeToCharacteristic(kernel.kernelOrder, field.characteristic);
  if ((kernel.kernelOrder / m) % requiredPrimePart(kernel, step) !== 0) {
    throw new RangeError('The central kernel must be Frobenius stable');
  }
  return m;
}

/** Scalar correction killing both the rational scalars and the geometric kernel. */
export function compatibleWeight(
  b: readonly bigint[],
  kernelOrder: number,
  period: bigint,
  exponent: bigint,
  torusWeight: readonly bigint[],
  supplied?: number | bigint,
): bigint {
  const modulus = BigInt(kernelOrder);
  const scalarWeight = integer(supplied ?? -exponent);
  if ((scalarWeight + exponent) % period !== 0n) {
    throw new RangeError('The scalar weight must cancel the full central character');
  }
  if (torusWeight.length !== b.length) {
    throw new RangeError('Supply one central weight per torus direction');
  }
  const target = b.reduce((s, x, i) => s + x * torusWeight[i], 0n);
  const delta = target - scalarWeight;
  if (delta % modulus === 0n) {
    return scalarWeight;
  }

  // Choose the least shift k with k(q−ε) ≡ b·w + e modulo the geometric order.
  const divisor = gcd(period, modulus);
  if (supplied !== undefined || delta % divisor !== 0n) {
    throw new RangeError('The central character must kill the geometric kernel');
  }
  const order = modulus / divisor;
  const k = mod((delta / divisor) * modularInverse(period / divisor, order), order);
  return scalarWeight + k * period;
}
