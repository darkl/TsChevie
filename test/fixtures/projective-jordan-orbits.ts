import {
  divide,
  monic,
  scalarImage,
  smallField,
  type SmallField,
} from './projective-polynomials.ts';

interface Factor {
  readonly polynomial: readonly number[];
  readonly degree: number;
  readonly multiplicity: number;
}
interface DecoratedFactor extends Factor {
  readonly partition: readonly number[];
}

/** Original finite-field Jordan oracle with one count and centralizer per primary/scalar stratum. */
export interface ProjectiveJordanOracle {
  readonly counts: ReadonlyMap<string, bigint>;
  readonly centralizers: ReadonlyMap<string, bigint>;
}

function factors(polynomial: readonly number[], field: SmallField): readonly Factor[] {
  let f = [...polynomial];
  const result: Factor[] = [];
  for (let degree = 1; 2 * degree < f.length; degree++) {
    for (let code = 1; code < field.order ** degree && 2 * degree < f.length; code++) {
      if (code % field.order === 0) {
        continue;
      }
      const g = monic(code, degree, field.order);
      let multiplicity = 0;
      let quotient = divide(f, g, field);
      while (quotient !== undefined) {
        f = quotient;
        multiplicity++;
        quotient = divide(f, g, field);
      }
      if (multiplicity > 0) {
        result.push({ polynomial: g, degree, multiplicity });
      }
    }
  }
  if (f.length > 1) {
    result.push({ polynomial: f, degree: f.length - 1, multiplicity: 1 });
  }
  return result;
}

function* partitions(
  size: number,
  minimum: number = 1,
): Generator<readonly number[], void, undefined> {
  if (size === 0) {
    yield [];
    return;
  }
  for (let part = minimum; part <= size; part++) {
    for (const tail of partitions(size - part, part)) {
      yield [...tail, part];
    }
  }
}

function* decorate(
  input: readonly Factor[],
  index: number = 0,
): Generator<readonly DecoratedFactor[], void, undefined> {
  if (index === input.length) {
    yield [];
    return;
  }
  for (const partition of partitions(input[index].multiplicity)) {
    for (const tail of decorate(input, index + 1)) {
      yield [{ ...input[index], partition }, ...tail];
    }
  }
}

function key(input: readonly DecoratedFactor[]): string {
  return input
    .map((f) => f.polynomial.join(',') + '[' + f.partition.join(',') + ']')
    .sort()
    .join('|');
}

/** Independent primary label, ignoring the order of distinct irreducible factors. */
export function projectiveJordanProfileKey(
  primary: readonly { readonly degree: number; readonly partition: readonly number[] }[],
  scalarOrder: number,
): string {
  return (
    primary
      .map((p) => p.degree + '[' + [...p.partition].sort((a, b) => b - a).join(',') + ']')
      .sort()
      .join('|') +
    '/' +
    scalarOrder
  );
}

function generalLinearOrder(n: number, field: bigint): bigint {
  let result = 1n;
  for (let i = 0; i < n; i++) {
    result *= field ** BigInt(n) - field ** BigInt(i);
  }
  return result;
}

// The reductive quotient is product_j GL_(m_j)(q^d). Its unipotent radical
// has dimension d*(sum(column lengths squared)-sum(m_j squared)).
function centralizer(factors: readonly DecoratedFactor[], q: number, scalarOrder: number): bigint {
  let result = 1n;
  for (const factor of factors) {
    const { partition, degree } = factor;
    const sizes = new Map<number, number>();
    for (const part of partition) {
      sizes.set(part, (sizes.get(part) ?? 0) + 1);
    }
    let radical = 0;
    for (let column = 1; column <= partition[0]; column++) {
      radical += partition.filter((part) => part >= column).length ** 2;
    }
    const field = BigInt(q) ** BigInt(degree);
    for (const multiplicity of sizes.values()) {
      radical -= multiplicity ** 2;
      result *= generalLinearOrder(multiplicity, field);
    }
    result *= field ** BigInt(radical);
  }
  return (result * BigInt(scalarOrder)) / BigInt(q - 1);
}

/** Enumerate rational Jordan classes directly, then take their actual finite scalar orbits. */
export function projectiveJordanCounts(n: number, q: number): ProjectiveJordanOracle {
  const field = smallField(q);
  const seen = new Set<string>();
  const counts = new Map<string, bigint>();
  const centralizers = new Map<string, bigint>();
  for (let code = 1; code < q ** n; code++) {
    if (code % q === 0) {
      continue;
    }
    for (const decorated of decorate(factors(monic(code, n, q), field))) {
      const original = key(decorated);
      if (seen.has(original)) {
        continue;
      }
      let scalarOrder = 0;
      for (let scalar = 1; scalar < q; scalar++) {
        const image = key(
          decorated.map((f) => ({ ...f, polynomial: scalarImage(f.polynomial, scalar, field) })),
        );
        seen.add(image);
        if (image === original) {
          scalarOrder++;
        }
      }
      const label = projectiveJordanProfileKey(decorated, scalarOrder);
      counts.set(label, (counts.get(label) ?? 0n) + 1n);
      centralizers.set(label, centralizer(decorated, q, scalarOrder));
    }
  }
  return { counts, centralizers };
}
