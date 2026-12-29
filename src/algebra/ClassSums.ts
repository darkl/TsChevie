// Scalar products and branching follow MIT Chevie.jl src/Chars.jl:1264–1293,1859–1877.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.

/** Arithmetic common to rational Weyl data and general cyclotomic classes. */
interface Scalar<T> {
  add(value: T): T;
  mul(value: T | bigint): T;
  div(value: bigint): T;
}

/** Sum by class centralizers. Callers supply the dual values, unchanged
 * for rational characters and conjugated for complex ones. */
export function classPairing<T extends Scalar<T>>(
  size: bigint,
  a: (column: bigint) => T,
  dual: (column: bigint) => T,
  centralizer: (column: bigint) => bigint,
  zero: T,
): T {
  let result = zero;
  for (let j = 0n; j < size; j++) {
    result = result.add(a(j).mul(dual(j)).div(centralizer(j)));
  }
  return result;
}

/** Index class images by target, preserving the original source order. */
export function classFibers(
  count: bigint,
  image: (source: bigint) => bigint,
): ReadonlyMap<bigint, readonly bigint[]> {
  const fibers = new Map<bigint, bigint[]>();
  for (let j = 0n; j < count; j++) {
    const k = image(j),
      fiber = fibers.get(k) ?? [];
    fiber.push(j);
    fibers.set(k, fiber);
  }
  for (const fiber of fibers.values()) {
    Object.freeze(fiber);
  }
  return fibers;
}

/** Adjoint of restriction on a single target class. The same sum covers
 * inclusions, deflation along a kernel and shifted Weyl cosets. */
export function inducedValue<T extends Scalar<T>>(
  fiber: readonly bigint[],
  value: (column: bigint) => T,
  centralizer: (column: bigint) => bigint,
  targetCentralizer: bigint,
  zero: T,
): T {
  let total = zero;
  for (const j of fiber) {
    total = total.add(value(j).div(centralizer(j)));
  }
  return total.mul(targetCentralizer);
}
