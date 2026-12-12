import {
  unitaryEigenvalueOrbits,
  unitaryPhaseKey,
  shiftedUnitaryPhases,
  type Orbit,
} from './projective-unitary-orbits.ts';
import {
  projectiveJordanProfileKey,
  type ProjectiveJordanOracle,
} from './projective-jordan-orbits.ts';

interface DecoratedOrbit extends Orbit {
  readonly partition: readonly number[];
}

function* partitions(
  size: number,
  maximum: number = size,
): Generator<readonly number[], void, undefined> {
  if (size === 0) {
    yield [];
    return;
  }
  for (let part = Math.min(size, maximum); part >= 1; part--) {
    for (const tail of partitions(size - part, part)) {
      yield [part, ...tail];
    }
  }
}

function key(input: readonly DecoratedOrbit[], scalar: number, q: number): string {
  return input
    .map(
      (o) =>
        unitaryPhaseKey(shiftedUnitaryPhases(o.phases, scalar, q + 1)) +
        '[' +
        o.partition.join(',') +
        ']',
    )
    .sort()
    .join('|');
}

function reductiveOrder(n: number, field: bigint, unitary: boolean): bigint {
  let order = field ** BigInt((n * (n - 1)) / 2);
  for (let i = 1; i <= n; i++) {
    let root = 1n;
    if (unitary && i % 2 !== 0) {
      root = -1n;
    }
    order *= field ** BigInt(i) - root;
  }
  return order;
}

// The centralizer radical has dimension sum(column lengths squared)-sum(m_j squared)
// over the return field. Odd primary degrees give unitary multiplicity spaces;
// even degrees give linear spaces, independently of scalar orbit enumeration.
function centralizer(input: readonly DecoratedOrbit[], q: number, stabilizer: number): bigint {
  let order = 1n;
  for (const o of input) {
    const counts = new Map<number, number>();
    for (const part of o.partition) {
      counts.set(part, (counts.get(part) ?? 0) + 1);
    }
    let radical = 0;
    for (let i = 1; i <= o.partition[0]; i++) {
      radical += o.partition.filter((p) => p >= i).length ** 2;
    }
    const field = BigInt(q) ** BigInt(o.degree);
    for (const multiplicity of counts.values()) {
      radical -= multiplicity ** 2;
      order *= reductiveOrder(multiplicity, field, o.degree % 2 !== 0);
    }
    order *= field ** BigInt(radical);
  }
  return (order * BigInt(stabilizer)) / BigInt(q + 1);
}

/** Independent finite inverse-Frobenius orbits, Jordan decorations and norm-one scalar orbits. */
export function projectiveUnitaryJordanCounts(n: number, q: number): ProjectiveJordanOracle {
  const pools = Array.from({ length: n }, (_, i) => unitaryEigenvalueOrbits(q, i + 1));
  const seen = new Set<string>();
  const counts = new Map<string, bigint>();
  const centralizers = new Map<string, bigint>();
  const selected: DecoratedOrbit[] = [];
  const record = (): void => {
    const original = key(selected, 0, q);
    if (seen.has(original)) {
      return;
    }
    let stabilizer = 0;
    for (let scalar = 0; scalar < q + 1; scalar++) {
      const image = key(selected, scalar, q);
      seen.add(image);
      if (image === original) {
        stabilizer++;
      }
    }
    const label = projectiveJordanProfileKey(selected, stabilizer);
    counts.set(label, (counts.get(label) ?? 0n) + 1n);
    centralizers.set(label, centralizer(selected, q, stabilizer));
  };
  const visit = (degree: number, remaining: number): void => {
    if (remaining === 0) {
      record();
      return;
    }
    if (degree > remaining) {
      return;
    }
    const pool = pools[degree - 1];
    const choose = (start: number, left: number): void => {
      visit(degree + 1, left);
      for (let i = start; i < pool.length; i++) {
        for (let multiplicity = 1; multiplicity * degree <= left; multiplicity++) {
          for (const partition of partitions(multiplicity)) {
            selected.push({ ...pool[i], partition });
            choose(i + 1, left - multiplicity * degree);
            selected.pop();
          }
        }
      }
    };
    choose(0, remaining);
  };
  visit(1, n);
  return { counts, centralizers };
}
