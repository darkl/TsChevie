import { characteristicPolynomial } from '../../../../algebra/CharacteristicPolynomial.js';
import { q, ONE } from '../../../../algebra/LaurentPolynomial.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { reflectionCharacters } from '../e6/Reflection.js';
import { ambientTori as smaller, reflectionData as e7 } from '../e7/Reflection.js';

// Representatives, lengths and (degree, b) labels in Chevie.jl tbl/weyle8.jl.
// Meinolf Geck and Jean Michel, © 1994–2001 The Chevie Team,
// © 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
const words = [
  '',
  '123456781234567812345678123456781234567812345678123456781234567812345678123456781234567812345678123456781234567812345678',
  '234234542345',
  '16',
  '234234542345654234567654234567',
  '231423145423456542345765487612345678123456781234567812345678',
  '2357',
  '67',
  '1234567123456712345671234567123456712345671234567123456712345678',
  '12345678123456781234567812345678123456781234567812345678123456781234567812345678',
  '1234567812345678123456781234567812345678',
  '123431542345654231435465',
  '314315423143546576123456781234567812345678',
  '2478',
  '12345678123456781314234542345654234567654876',
  '242345',
  '123456123456123456123456123143176542314354265487651234567812345678',
  '2342346576542345',
  '3768',
  '12342345423457',
  '123456123456781234567812345678',
  '143768',
  '3546',
  '23423454234565423456765412345678',
  '123456781234567812345678123456781234567812345678',
  '123456781234567812345678',
  '23423454234587',
  '5423',
  '23142315431654231435426547651234567812345678',
  '1457',
  '23423454234567',
  '23451234567812345678',
  '342354231456',
  '4354234565423456765423456787654231435426543178',
  '23423454231456',
  '254387',
  '231578',
  '2546542347',
  '5465423765423876542314',
  '142657',
  '254687',
  '342354365412345678',
  '235468',
  '24234567',
  '3435423654231435426543765412345678',
  '31425426',
  '2342345412345678',
  '1342314354651234567812345678',
  '23435412345678',
  '126578',
  '235476',
  '435412345678',
  '34234578',
  '1314543654231435427654231435426543765412345678',
  '12342314354234565412345678',
  '1231425423465412345678',
  '142365',
  '123142314354365412345678',
  '123576',
  '12342548',
  '3412345678',
  '318765',
  '24235423465423765412345678',
  '1234567812345678',
  '12345678',
  '3',
  '123456712345671234567123456712345671234567123456712345671234567',
  '168',
  '2342345423457',
  '143',
  '2342345423456542345676542345678',
  '2342345423456',
  '3542348',
  '242345423143565423456765423143567',
  '234542345768765423456',
  '12548',
  '142',
  '2342345423456542345676542314567',
  '3143154231456542314354268',
  '123423542314654234567',
  '23158',
  '54237',
  '31658',
  '23423145426542314354657',
  '1231423542314354654234567',
  '1234265423458',
  '25476',
  '234234542314568',
  '23154',
  '234234542345768',
  '23565423476542314',
  '1436587',
  '12546',
  '123423465423457',
  '234234542314587',
  '4254231',
  '42376',
  '23423457654234568',
  '142542378',
  '6542378',
  '1423658',
  '42543165765',
  '1246587',
  '314254267',
  '315423468',
  '2654317',
  '1423687',
  '254234768',
  '4231578',
  '43542345687',
  '2316587',
  '2423165423457',
].map((s) => Array.from(s, (i) => Number(i) - 1));
const classSizes = [
  1, 1, 3150, 3780, 3780, 15120, 113400, 2240, 2240, 4480, 4480, 89600, 89600, 268800, 268800,
  37800, 37800, 680400, 907200, 907200, 3628800, 5443200, 580608, 580608, 1161216, 1161216, 100800,
  100800, 403200, 604800, 604800, 2419200, 806400, 806400, 1612800, 3225600, 2419200, 2419200,
  9676800, 14515200, 24883200, 24883200, 10886400, 5443200, 5443200, 6451200, 6451200, 12902400,
  12902400, 8709120, 8709120, 34836480, 1209600, 1209600, 2419200, 2419200, 4838400, 4838400,
  7257600, 7257600, 29030400, 11612160, 11612160, 23224320, 23224320, 120, 120, 37800, 37800, 45360,
  45360, 151200, 453600, 453600, 907200, 2721600, 80640, 80640, 268800, 268800, 1209600, 1209600,
  1612800, 1612800, 2419200, 2419200, 4838400, 4838400, 1814400, 1814400, 10886400, 43545600,
  5806080, 5806080, 1209600, 1209600, 3628800, 3628800, 9676800, 29030400, 14515200, 14515200,
  24883200, 24883200, 19353600, 19353600, 17418240, 17418240, 14515200, 14515200, 11612160,
  11612160,
].map(BigInt);
const labels = [
  [1, 0],
  [1, 120],
  [28, 8],
  [28, 68],
  [35, 2],
  [35, 74],
  [70, 32],
  [50, 8],
  [50, 56],
  [84, 4],
  [84, 64],
  [168, 24],
  [175, 12],
  [175, 36],
  [210, 4],
  [210, 52],
  [420, 20],
  [300, 8],
  [300, 44],
  [350, 14],
  [350, 38],
  [525, 12],
  [525, 36],
  [567, 6],
  [567, 46],
  [1134, 20],
  [700, 16],
  [700, 28],
  [700, 6],
  [700, 42],
  [1400, 20],
  [840, 14],
  [840, 26],
  [1680, 22],
  [972, 12],
  [972, 32],
  [1050, 10],
  [1050, 34],
  [2100, 20],
  [1344, 8],
  [1344, 38],
  [2688, 20],
  [1400, 8],
  [1400, 32],
  [1575, 10],
  [1575, 34],
  [3150, 18],
  [2100, 16],
  [2100, 28],
  [4200, 18],
  [2240, 10],
  [2240, 28],
  [4480, 16],
  [2268, 10],
  [2268, 30],
  [4536, 18],
  [2835, 14],
  [2835, 22],
  [5670, 18],
  [3200, 16],
  [3200, 22],
  [4096, 12],
  [4096, 26],
  [4200, 12],
  [4200, 24],
  [6075, 14],
  [6075, 22],
  [8, 1],
  [8, 91],
  [56, 19],
  [56, 49],
  [112, 3],
  [112, 63],
  [160, 7],
  [160, 55],
  [448, 25],
  [400, 7],
  [400, 43],
  [448, 9],
  [448, 39],
  [560, 5],
  [560, 47],
  [1344, 19],
  [840, 13],
  [840, 31],
  [1008, 9],
  [1008, 39],
  [2016, 19],
  [1296, 13],
  [1296, 33],
  [1400, 11],
  [1400, 29],
  [1400, 7],
  [1400, 37],
  [2400, 17],
  [2400, 23],
  [2800, 13],
  [2800, 25],
  [5600, 19],
  [3240, 9],
  [3240, 31],
  [3360, 13],
  [3360, 25],
  [7168, 17],
  [4096, 11],
  [4096, 27],
  [4200, 15],
  [4200, 21],
  [4536, 13],
  [4536, 23],
  [5600, 15],
  [5600, 21],
];

/** Bourbaki pinning, with positive roots in the first half. */
export const ambient = rootdatum('E8');

/** Weyl permutation of the 240 roots, with products acting on the right. */
export function permutation(word: readonly number[]): Uint8Array {
  const p = Uint8Array.from(ambient.roots, (_, i) => i);
  for (const i of word) {
    const g = ambient.generators[i];
    for (let j = 0; j < p.length; j++) {
      p[j] = g[p[j]];
    }
  }
  return p;
}

function cycles(p: ArrayLike<number>) {
  const seen = new Uint8Array(240),
    counts: number[] = [];
  for (let i = 0; i < 240; i++) {
    if (seen[i] === 1) {
      continue;
    }
    let length = 0;
    for (let j = i; seen[j] === 0; j = p[j]) {
      seen[j] = 1;
      length++;
    }
    counts[length] = (counts[length] ?? 0) + 1;
  }
  return counts.join();
}
/** Torus frames and rational Weyl denominators in split order. */
export const ambientTori = words.map((word, i) => ({
  word,
  p: permutation(word),
  denominator: Number(ambient.orderBigInt / classSizes[i]),
}));
const classes = new Map(ambientTori.map(({ p }, i) => [cycles(p), i]));

/** The root cycle type separates all 112 conjugacy classes. */
export function ambientIndex(p: ArrayLike<number>): number {
  const i = classes.get(cycles(p));
  if (i === undefined) {
    throw new RangeError('Unknown E₈ return');
  }
  return i;
}

function build() {
  const order = ambient.orderBigInt;
  const torusOrders = ambientTori.map(({ p }) =>
    characteristicPolynomial(Array.from(p.subarray(0, 8), (i) => ambient.roots[i])),
  );
  const primePart = ambient.degrees.reduce((a, d) => a.mul(q.pow(d).sub(1)), ONE);
  const gradedRegular = torusOrders.map((t) => primePart.divExact(t));
  const graded = Array.from({ length: 121 }, (_, i) => gradedRegular.map((p) => p.coefficient(i)));
  const exterior = Array.from({ length: 9 }, (_, i) =>
    torusOrders.map((t) => t.coefficient(8 - i) * (-1n) ** BigInt(i)),
  );
  const roots = ambientTori.map(({ p }) => BigInt(p.filter((x, i) => x === i).length));
  // W(E₇) is the stabilizer of a root. Inducing a genuine character
  // gives one seed by weighting the fused classes with their lengths.
  const fusion = smaller.map((t) => ambientIndex(permutation(t.word)));
  const local = e7();
  const induced = local.characters.map((row) => {
    const a = classSizes.map(() => 0n);
    for (const [i, j] of fusion.entries()) {
      a[j] += row[i] * local.classSizes[i];
    }
    return a.map((v, i) => (240n * v) / classSizes[i]);
  });
  const characters = reflectionCharacters(
    order,
    classSizes,
    labels.map((t) => t[0]),
    labels.map((t) => t[1]),
    graded,
    [...exterior, roots, ...induced],
  );
  return { order, classSizes, characters, torusOrders, gradedRegular };
}
let data: ReturnType<typeof build> | undefined;
/** Weyl traces generated by induction, tensor closure and norm-one subtraction. */
export function reflectionData(): ReturnType<typeof build> {
  return (data ??= build());
}
