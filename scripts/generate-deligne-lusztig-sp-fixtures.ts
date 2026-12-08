import { writeFile } from 'node:fs/promises';

type Polynomial = readonly bigint[];
type CanonicalPolynomial = readonly (readonly [number, readonly [string]])[];
type TorusKind = 'split' | 'line-parabolic' | 'lagrangian-parabolic';

interface TransvectionCase {
  readonly name: string;
  readonly family: 'sp';
  readonly dimension: number;
  readonly fieldSize: number;
  readonly coordinates: readonly string[];
  readonly partition: readonly number[];
  readonly componentIndex: number;
  readonly columnName: string;
  readonly torusKind: TorusKind;
  readonly torusWord: readonly number[];
  readonly torusFrobenius: readonly (readonly number[])[];
  readonly positiveCycles: readonly number[];
  readonly negativeCycles: readonly number[];
  readonly torusOrder: string;
  readonly character: readonly number[];
  readonly theta: readonly [string];
  readonly green: CanonicalPolynomial;
  readonly expected: readonly [string];
}

function multiply(left: Polynomial, right: Polynomial): bigint[] {
  const result = Array<bigint>(left.length + right.length - 1).fill(0n);
  for (const [i, a] of left.entries()) {
    for (const [j, b] of right.entries()) {
      result[i + j] += a * b;
    }
  }
  return result;
}

function evaluate(polynomial: Polynomial, fieldSize: number): bigint {
  return polynomial.reduce((sum, a, i) => sum + a * BigInt(fieldSize) ** BigInt(i), 0n);
}

/** Stable Lagrangians contain im(u-I); all ordinary flags inside them are fixed. */
function splitFlags(rank: number): Polynomial {
  let result = [1n];
  for (let i = 1; i < rank; i++) {
    const factor = Array<bigint>(i + 1).fill(0n);
    factor[0] = 1n;
    factor[i] = 1n;
    result = multiply(result, factor);
  }
  for (let i = 1; i <= rank; i++) {
    result = multiply(result, Array<bigint>(i).fill(1n));
  }
  return result;
}

function canonical(polynomial: Polynomial): CanonicalPolynomial {
  return polynomial.flatMap((a, i) => {
    if (a === 0n) {
      return [];
    }
    return [[2 * i, [String(a)]] as const];
  });
}

function makeCase(
  rank: number,
  fieldSize: number,
  center: number,
  componentIndex: number,
  torusKind: TorusKind,
  nontrivialCharacter: boolean,
): TransvectionCase {
  let polynomial = splitFlags(rank);
  let torusWord: readonly number[] = [];
  let positiveCycles: readonly number[] = Array<number>(rank).fill(1);
  let negativeCycles: readonly number[] = [];
  const F = Array.from({ length: rank }, (_, i) =>
    Array.from({ length: rank }, (_, j) => Number(i === j)),
  );
  if (torusKind === 'line-parabolic') {
    // Twice the number of fixed lines, less the complete-flag count.
    polynomial = [1n, 0n, 1n];
    torusWord = [0];
    positiveCycles = [1];
    negativeCycles = [1];
    F[0][0] = -1;
  } else if (torusKind === 'lagrangian-parabolic') {
    // Twice the number of fixed Lagrangians, less the complete-flag count.
    polynomial = [1n, 0n, -1n];
    torusWord = [1];
    positiveCycles = [2];
    negativeCycles = [];
    F[0] = [0, 1];
    F[1] = [1, 0];
  }
  const coordinates = Array<string>(rank).fill('0');
  if (center === 1) {
    coordinates.fill('1/2');
  }
  const character = Array<number>(rank).fill(0);
  let phase = 1n;
  if (nontrivialCharacter) {
    character[0] = 1;
    if (center === 1) {
      phase = -1n;
    }
  }
  let torusOrder = 1n;
  for (const length of positiveCycles) {
    torusOrder *= BigInt(fieldSize) ** BigInt(length) - 1n;
  }
  for (const length of negativeCycles) {
    torusOrder *= BigInt(fieldSize) ** BigInt(length) + 1n;
  }
  const partition = [2, ...Array<number>(2 * rank - 2).fill(1)];
  return {
    name: `Sp${2 * rank}-${fieldSize}-center${center}-component${componentIndex}-${torusKind}-theta${Number(nontrivialCharacter)}`,
    family: 'sp',
    dimension: 2 * rank,
    fieldSize,
    coordinates,
    partition,
    componentIndex,
    columnName: partition.join('') + ['(11)', '(2)'][componentIndex],
    torusKind,
    torusWord,
    torusFrobenius: F,
    positiveCycles,
    negativeCycles,
    torusOrder: String(torusOrder),
    character,
    theta: [String(phase)],
    green: canonical(polynomial),
    expected: [String(phase * evaluate(polynomial, fieldSize))],
  };
}

const cases: TransvectionCase[] = [];
for (const rank of [2, 3]) {
  for (const fieldSize of [3, 5, 9]) {
    if (rank === 3 && fieldSize === 9) {
      continue;
    }
    const kinds: TorusKind[] = ['split'];
    if (rank === 2 && fieldSize !== 9) {
      kinds.push('line-parabolic', 'lagrangian-parabolic');
    }
    for (const torusKind of kinds) {
      for (const center of [0, 1]) {
        for (const componentIndex of [0, 1]) {
          cases.push(makeCase(rank, fieldSize, center, componentIndex, torusKind, false));
          if (rank === 2 && fieldSize === 3 && center === 1) {
            cases.push(makeCase(rank, fieldSize, center, componentIndex, torusKind, true));
          }
        }
      }
    }
  }
}
const fixture = {
  schema: 'deligne-lusztig-symplectic-flags-v1',
  source: {
    kind: 'independent-isotropic-flag-counts-and-rank-one-parabolic-averages',
    license: 'MIT',
    licenseScope: 'Original mathematical derivations and fixture data',
    generator: 'scripts/generate-deligne-lusztig-sp-fixtures.ts',
    references: [
      {
        title:
          'Ian Hogan, The Brauer Complex and Decomposition Numbers of Symplectic Groups (2017)',
        url: 'https://etd.ohiolink.edu/acprod/odb_etd/ws/send_file/send?accession=kent1489766963453771&disposition=inline',
        sha256: '0dd7ef6b7f4f2c73f12f35908b99b35520d1f4140f1cec87244619a42d8775d4',
        scope:
          'Tables 2 and 4, printed pages 10-11: H3 is split; H5 is a signed one-cycle plus a positive one-cycle; H2 is a positive two-cycle. Table 4 uses positive degrees, so H2 and H5 equal minus the signed Deligne-Lusztig character used here.',
      },
    ],
  },
  derivation: {
    split:
      'For a symplectic transvection u=I+v*phi in dimension 2n, a stable Lagrangian P contains v. Such P are the Lagrangians in v-perp/v, counted by product(i=1..n-1)(q^i+1). The restriction of u to P is the identity; complete flags in P are counted by product(i=1..n)(1+q+...+q^(i-1)). Thus n=2 gives (q+1)^2. Multiplying u by -I fixes exactly the same subspaces.',
    nonsplit:
      'In dimension four, fixed isotropic lines number q^2+q+1, and fixed Lagrangians number q+1. For each rank-one standard parabolic P_s, Ind_P_s^G(1)=(R_1+R_s)/2. Hence the long reflection gives R_s(u)=q^2+1, and the short reflection gives R_s(u)=1-q^2. These are direct partial-flag expectations, not values imported from a Green or ordinary character table.',
    characters:
      'For a central semisimple point there is one torus match and one component transport of weight one. Therefore R_T(theta)(z*u)=theta(z)*Q_T(u). The natural first weight has theta(-I)=-1 in every odd field.',
  },
  conventions:
    'Split native Sp(2n), with the long simple root 2*e0 first and subsequent roots e_i-e_(i-1). Coordinates are phases in the natural cocharacter basis. All-zero phases give I; all halves give -I. Both rational transvection components retain their distinct C2 labels (11) and (2). Green data use sorted [sqrt(q) exponent, coefficient in basis (1)] tuples, omitting zero coefficients. Values and theta are exact basis-(1) vectors. No production mathematical module is imported by the generator.',
  cases,
};
await writeFile(
  new URL('../test/fixtures/oracles/value-deligne-lusztig-sp.json', import.meta.url),
  JSON.stringify(fixture, null, 2) + '\n',
);
console.log(`Wrote ${cases.length} independent symplectic transvection mixed-value fixtures`);
