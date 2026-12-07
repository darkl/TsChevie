// Original exact diagonal/permutation model, independent of root-data and Weyl APIs.
import assert from 'node:assert/strict';

export type NaturalForm = 'gl' | 'sl' | 'pgl' | 'u' | 'su' | 'psu';
export interface SignedNaturalPermutation {
  readonly sign: 1 | -1;
  readonly permutation: readonly number[];
}
export interface TorusIntersectionInput {
  readonly name: string;
  readonly constructor: NaturalForm;
  readonly dimension: number;
  readonly fieldSize: number;
  readonly eigenvalues: readonly string[];
  readonly torusWord: readonly number[];
  readonly semisimpleTransporter: readonly number[];
  readonly classWord: readonly number[];
  readonly classIndex: number;
}
export interface TorusOracleCase extends TorusIntersectionInput {
  readonly coordinates: readonly string[];
  readonly ambient: SignedNaturalPermutation;
  readonly torus: SignedNaturalPermutation;
  readonly rational: SignedNaturalPermutation;
  readonly torusOrder: string;
  readonly rationalComponentOrder: string;
  readonly points: readonly TorusOraclePoint[];
}
export interface NaturalPhases {
  readonly denominator: bigint;
  readonly values: readonly bigint[];
}
export interface TorusOracleTransport extends SignedNaturalPermutation {
  readonly shift: string;
}
export interface TorusOraclePoint {
  readonly coordinates: readonly string[];
  readonly linearLift: readonly string[];
  readonly transports: readonly TorusOracleTransport[];
}

function gcd(a: bigint, b: bigint): bigint {
  while (b !== 0n) {
    [a, b] = [b, a % b];
  }
  if (a < 0n) {
    return -a;
  }
  return a;
}

function lcm(a: bigint, b: bigint): bigint {
  return (a / gcd(a, b)) * b;
}

function mod(a: bigint, denominator: bigint): bigint {
  return ((a % denominator) + denominator) % denominator;
}

function fraction(a: bigint, denominator: bigint): string {
  const n = mod(a, denominator);
  const d = gcd(n, denominator);
  if (denominator === d) {
    return String(n / d);
  }
  return String(n / d) + '/' + String(denominator / d);
}

export function naturalPhases(values: readonly string[]): NaturalPhases {
  const fractions = values.map((value) => {
    const [n, d = '1'] = value.split('/');
    return { n: BigInt(n), d: BigInt(d) };
  });
  const denominator = fractions.reduce((result, f) => lcm(result, f.d), 1n);
  return { denominator, values: fractions.map((f) => mod(f.n * (denominator / f.d), denominator)) };
}

export function naturalPermutations(n: number): number[][] {
  if (n === 0) {
    return [[]];
  }
  return naturalPermutations(n - 1).flatMap((p) =>
    Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)]),
  );
}

/** Matrix product P_left P_right, where (P_p*x)_i=x_p(i). */
export function composeNatural(left: readonly number[], right: readonly number[]): number[] {
  return left.map((i) => right[i]);
}

export function inverseNatural(permutation: readonly number[]): number[] {
  const inverse = Array<number>(permutation.length).fill(0);
  permutation.forEach((image, i) => {
    inverse[image] = i;
  });
  return inverse;
}

export function naturalWord(n: number, word: readonly number[]): number[] {
  let result = Array.from({ length: n }, (_, i) => i);
  for (const i of word) {
    const reflection = Array.from({ length: n }, (_, j) => j);
    [reflection[i], reflection[i + 1]] = [reflection[i + 1], reflection[i]];
    result = composeNatural(result, reflection);
  }
  return result;
}

export function naturalAmbient(form: NaturalForm, n: number): SignedNaturalPermutation {
  if (form === 'u' || form === 'su' || form === 'psu') {
    return { sign: -1, permutation: Array.from({ length: n }, (_, i) => n - 1 - i) };
  }
  return { sign: 1, permutation: Array.from({ length: n }, (_, i) => i) };
}

function projective(form: NaturalForm): boolean {
  return form === 'pgl' || form === 'psu';
}

function special(form: NaturalForm): boolean {
  return form === 'sl' || form === 'su';
}

export function naturalCoordinates(form: NaturalForm, phases: NaturalPhases): string[] {
  const { values, denominator } = phases;
  if (projective(form)) {
    return values.slice(1).map((value, i) => fraction(values[i] - value, denominator));
  }
  if (special(form)) {
    assert.equal(
      mod(
        values.reduce((a, b) => a + b, 0n),
        denominator,
      ),
      0n,
    );
    let sum = 0n;
    return values.slice(0, -1).map((value) => {
      sum += value;
      return fraction(sum, denominator);
    });
  }
  return values.map((value) => fraction(value, denominator));
}

/** Complete natural character action, including central directions and SL weight coordinates. */
export function naturalCharacterMatrix(
  form: NaturalForm,
  action: SignedNaturalPermutation,
): number[][] {
  const { sign, permutation: p } = action;
  if (projective(form)) {
    return p.slice(0, -1).map((image, i) =>
      Array.from({ length: p.length - 1 }, (_, j) => {
        if (image <= j && j < p[i + 1]) {
          return sign;
        }
        if (p[i + 1] <= j && j < image) {
          return -sign;
        }
        return 0;
      }),
    );
  }
  if (special(form)) {
    return p.slice(0, -1).map((_, i) => {
      const selected = new Set(p.slice(0, i + 1));
      return Array.from({ length: p.length - 1 }, (_, j) => {
        const value = Number(selected.has(j)) - Number(selected.has(j + 1));
        if (value === 0) {
          return 0;
        }
        return sign * value;
      });
    });
  }
  return p.map((image) =>
    p.map((_, j) => {
      if (j === image) {
        return sign;
      }
      return 0;
    }),
  );
}

export function conjugateNatural(p: readonly number[], action: readonly number[]): number[] {
  return composeNatural(composeNatural(p, action), inverseNatural(p));
}

export function connectedNaturalGroup(eigenvalues: readonly string[]): readonly number[][] {
  const phases = naturalPhases(eigenvalues);
  return naturalPermutations(eigenvalues.length).filter((p) =>
    p.every((image, i) => phases.values[image] === phases.values[i]),
  );
}

export function canonicalNaturalAction(
  eigenvalues: readonly string[],
  action: SignedNaturalPermutation,
): SignedNaturalPermutation {
  const candidates = connectedNaturalGroup(eigenvalues)
    .map((p) => conjugateNatural(p, action.permutation))
    .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  return { sign: action.sign, permutation: candidates[0] };
}

export function naturalShift(
  permutation: readonly number[],
  lift: readonly string[],
  target: readonly string[],
): string {
  const left = naturalPhases(lift);
  const right = naturalPhases(target);
  const d = lcm(left.denominator, right.denominator);
  const differences = permutation.map((image, i) =>
    mod(left.values[image] * (d / left.denominator) - right.values[i] * (d / right.denominator), d),
  );
  assert(differences.every((value) => value === differences[0]));
  return fraction(differences[0], d);
}

/** Enumerate finite-field torus eigenvalues cycle by cycle, without Smith reduction. */
function torusPoints(input: TorusIntersectionInput, action: SignedNaturalPermutation) {
  const n = input.dimension;
  const inverse = inverseNatural(action.permutation);
  const seen = new Set<number>();
  const cycles: number[][] = [];
  for (let i = 0; i < n; i++) {
    if (seen.has(i)) {
      continue;
    }
    const cycle: number[] = [];
    let j = i;
    while (!seen.has(j)) {
      seen.add(j);
      cycle.push(j);
      j = inverse[j];
    }
    cycles.push(cycle);
  }
  const alpha = BigInt(action.sign * input.fieldSize);
  const orders = cycles.map((cycle) => {
    const value = alpha ** BigInt(cycle.length) - 1n;
    if (value < 0n) {
      return -value;
    }
    return value;
  });
  const denominator = orders.reduce(lcm, 1n);
  let values = [Array<bigint>(n).fill(0n)];
  for (const [index, cycle] of cycles.entries()) {
    const count = Number(orders[index]);
    assert(Number.isSafeInteger(count));
    values = values.flatMap((previous) =>
      Array.from({ length: count }, (_, k) => {
        const result = [...previous];
        cycle.forEach((i, j) => {
          result[i] = mod(
            alpha ** BigInt(j) * BigInt(k) * (denominator / orders[index]),
            denominator,
          );
        });
        return result;
      }),
    );
  }
  const points = new Map<string, readonly string[]>();
  for (const value of values) {
    if (
      special(input.constructor) &&
      mod(
        value.reduce((a, b) => a + b, 0n),
        denominator,
      ) !== 0n
    ) {
      continue;
    }
    const coordinates = naturalCoordinates(input.constructor, { values: value, denominator });
    const lift = value.map((v) => fraction(v, denominator));
    const key = JSON.stringify(coordinates);
    const old = points.get(key);
    if (old === undefined || JSON.stringify(lift) < JSON.stringify(old)) {
      points.set(key, lift);
    }
  }
  let order = orders.reduce((a, b) => a * b, 1n);
  if (special(input.constructor) || projective(input.constructor)) {
    order /= BigInt(input.fieldSize - action.sign);
  }
  assert.equal(BigInt(points.size), order);
  return { points, order };
}

/** Independent Sn/W(C^0) calculation; retain each scalar-shift transport separately. */
export function naturalTorusIntersection(input: TorusIntersectionInput): TorusOracleCase {
  const n = input.dimension;
  const source = naturalPhases(input.eigenvalues);
  const coordinates = naturalCoordinates(input.constructor, source);
  const ambient = naturalAmbient(input.constructor, n);
  const torus: SignedNaturalPermutation = {
    sign: ambient.sign,
    permutation: composeNatural(naturalWord(n, input.torusWord), ambient.permutation),
  };
  const rational: SignedNaturalPermutation = {
    sign: ambient.sign,
    permutation: composeNatural(
      naturalWord(n, [...input.classWord, ...input.semisimpleTransporter]),
      ambient.permutation,
    ),
  };
  const image = {
    denominator: source.denominator,
    values: rational.permutation.map(
      (i) => BigInt(rational.sign * input.fieldSize) * source.values[i],
    ),
  };
  assert.deepEqual(naturalCoordinates(input.constructor, image), coordinates);
  const permutations = naturalPermutations(n);
  const connected = connectedNaturalGroup(input.eigenvalues);
  const scalarStabilizers = new Set<string>();
  for (const p of permutations) {
    const moved = { denominator: source.denominator, values: p.map((i) => source.values[i]) };
    if (
      JSON.stringify(naturalCoordinates(input.constructor, moved)) === JSON.stringify(coordinates)
    ) {
      scalarStabilizers.add(naturalShift(p, input.eigenvalues, input.eigenvalues));
    }
  }
  let componentOrder = 1n;
  if (projective(input.constructor)) {
    componentOrder = gcd(BigInt(scalarStabilizers.size), BigInt(input.fieldSize - ambient.sign));
  }
  const finiteTorus = torusPoints(input, torus);
  const points: TorusOraclePoint[] = [];
  for (const lift of finiteTorus.points.values()) {
    const phases = naturalPhases(lift);
    const transports = new Map<string, TorusOracleTransport>();
    for (const p of permutations) {
      const moved = { denominator: phases.denominator, values: p.map((i) => phases.values[i]) };
      if (
        JSON.stringify(naturalCoordinates(input.constructor, moved)) !== JSON.stringify(coordinates)
      ) {
        continue;
      }
      const B = conjugateNatural(p, torus.permutation);
      const difference = composeNatural(B, inverseNatural(rational.permutation));
      if (!connected.some((c) => c.every((image, i) => image === difference[i]))) {
        continue;
      }
      const shift = naturalShift(p, lift, input.eigenvalues);
      const canonical = canonicalNaturalAction(input.eigenvalues, {
        sign: torus.sign,
        permutation: B,
      });
      const record = { shift, ...canonical };
      const previous = transports.get(shift);
      if (previous !== undefined) {
        assert.deepEqual(previous, record);
      }
      transports.set(shift, record);
    }
    if (transports.size !== 0) {
      assert.equal(BigInt(transports.size), componentOrder);
      points.push({
        coordinates: naturalCoordinates(input.constructor, phases),
        linearLift: lift,
        transports: [...transports.values()].sort((a, b) => a.shift.localeCompare(b.shift)),
      });
    }
  }
  points.sort((a, b) => JSON.stringify(a.coordinates).localeCompare(JSON.stringify(b.coordinates)));
  return {
    ...input,
    coordinates,
    ambient,
    torus,
    rational,
    torusOrder: String(finiteTorus.order),
    rationalComponentOrder: String(componentOrder),
    points,
  };
}
