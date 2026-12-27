import { characteristicPolynomial } from '../../../../algebra/CharacteristicPolynomial.js';
import { q, ONE } from '../../../../algebra/LaurentPolynomial.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { reflectionCharacters } from '../e6/Reflection.js';

// Conjugacy representatives, orbit lengths and (degree,b) labels from
// Chevie.jl tbl/weyle7.jl, Meinolf Geck and Jean Michel.
// © 1994–2001 The Chevie Team, © 2025 Jean Michel and contributors.
// See LICENSES/Chevie.jl.txt. The trace and Green matrices are computed.
const words = [
  '',
  '767567456724567345672456345243',
  '545245345243',
  '75',
  '7523',
  '76',
  '656456243456245313452431',
  '7642',
  '545243',
  '7562',
  '75452453452431',
  '7675645245345243',
  '7563',
  '7654',
  '76545245345243',
  '5423',
  '123154654234',
  '7641',
  '7675645243',
  '12342346542345',
  '752641',
  '765431',
  '752341',
  '34234765',
  '65452431',
  '765423',
  '756231',
  '75452431',
  '641532',
  '764231',
  '765432176543217654321765432176543217654321765432176543217654321',
  '7',
  '752',
  '7545245345243',
  '753',
  '4235423465423457654234567654321',
  '765432176543217654321',
  '34235423465423457654321',
  '542654234765423143576543217654321',
  '6545245345243',
  '756',
  '7545243',
  '75623',
  '765452453452431',
  '764',
  '75231',
  '7656456243456245313452431',
  '75423',
  '76421',
  '75264',
  '75364',
  '427654321',
  '65423',
  '42542365427654321',
  '7654321',
  '75641',
  '3423465',
  '75631',
  '65427654321',
  '2423542765431',
].map((x) => Array.from(x, (i) => Number(i) - 1));
const classSizes = [
  1, 63, 315, 945, 3780, 672, 2240, 13440, 3780, 7560, 7560, 11340, 45360, 48384, 10080, 10080,
  20160, 30240, 40320, 40320, 120960, 207360, 90720, 90720, 161280, 145152, 60480, 60480, 120960,
  96768, 1, 63, 315, 945, 3780, 672, 2240, 13440, 3780, 7560, 7560, 11340, 45360, 48384, 10080,
  10080, 20160, 30240, 40320, 40320, 120960, 207360, 90720, 90720, 161280, 145152, 60480, 60480,
  120960, 96768,
].map(BigInt);
const degrees = [
  1, 1, 7, 7, 15, 15, 21, 21, 21, 21, 27, 27, 35, 35, 35, 35, 56, 56, 70, 70, 84, 84, 105, 105, 105,
  105, 105, 105, 120, 120, 168, 168, 189, 189, 189, 189, 189, 189, 210, 210, 210, 210, 216, 216,
  280, 280, 280, 280, 315, 315, 336, 336, 378, 378, 405, 405, 420, 420, 512, 512,
];
const firstDegrees = [
  0, 63, 46, 1, 28, 7, 6, 33, 36, 3, 2, 37, 22, 13, 4, 31, 30, 3, 18, 9, 12, 15, 26, 5, 6, 21, 12,
  15, 4, 25, 6, 21, 10, 17, 22, 5, 20, 7, 6, 21, 10, 13, 16, 9, 18, 9, 8, 17, 16, 7, 14, 11, 14, 9,
  8, 15, 10, 13, 12, 11,
];

/** Common adjoint root order for all Weyl computations. */
export const ambient = rootdatum('E7');
const identity = ambient.roots.map((_, i) => i);

// The minuscule orbit gives both a reflection-ring seed and a transversal
// for W(E6) in W(E7). Coordinates here are Dynkin coefficients.
function cosets() {
  const points = [[0, 0, 0, 0, 0, 0, 1]];
  const indices = new Map([[points[0].join(), 0]]);
  const reps = [identity];
  const moves: number[][] = [];
  for (const [k, v] of points.entries()) {
    moves.push(
      ambient.cartan.map((r, i) => {
        const u = v.map((x, j) => x - v[i] * r[j]);
        const key = u.join();
        const previous = indices.get(key);
        if (previous !== undefined) {
          return previous;
        }
        indices.set(key, points.length);
        reps.push(reps[k].map((a) => ambient.generators[i][a]));
        points.push(u);
        return points.length - 1;
      }),
    );
  }
  return { reps, moves };
}
/** Right transversal and minuscule generator action. */
export const minuscule = cosets();

/** Root permutation of a word, with composition in written order. */
export function permutation(word: readonly number[]): number[] {
  return word.reduce<number[]>((p, i) => p.map((j) => ambient.generators[i][j]), identity);
}

function cycles(p: readonly number[], offset: number) {
  const seen = new Uint8Array(126);
  const counts: number[] = [];
  for (let i = 0; i < 126; i++) {
    if (seen[i] === 1) {
      continue;
    }
    let length = 0;
    for (let j = i; seen[j] === 0; j = (p[j] + offset) % 126) {
      seen[j] = 1;
      length++;
    }
    counts[length] = (counts[length] ?? 0) + 1;
  }
  return counts.join();
}

// Neither characteristic polynomials nor the cycles of w alone separate all
// pairs. The cycles of w and of -w on the 126 roots together do.
function key(p: readonly number[]) {
  return cycles(p, 0) + '|' + cycles(p, 63);
}
const permutations = words.map(permutation);
const classes = new Map(permutations.map((p, i) => [key(p), i]));

/** Index of an actual ambient torus return in the split CHEVIE order. */
export function ambientIndex(p: readonly number[]): number {
  const index = classes.get(key(p));
  if (index === undefined) {
    throw new RangeError('Unknown E7 Weyl return');
  }
  return index;
}

/** Representatives and centralizer denominators for the sixty ambient tori. */
export const ambientTori = words.map((word, i) => ({
  word,
  permutation: permutations[i],
  denominator: Number(ambient.orderBigInt / classSizes[i]),
}));

function build() {
  const order = ambient.orderBigInt;
  const torusOrders = permutations.map((p) =>
    characteristicPolynomial(p.slice(0, 7).map((i) => ambient.roots[i])),
  );
  const primePart = ambient.degrees.reduce((a, d) => a.mul(q.pow(d).sub(1)), ONE);
  const gradedRegular = torusOrders.map((p) => primePart.divExact(p));
  const graded = Array.from({ length: 64 }, (_, i) => gradedRegular.map((g) => g.coefficient(i)));
  const exterior = Array.from({ length: 8 }, (_, i) =>
    torusOrders.map((t) => t.coefficient(7 - i) * (-1n) ** BigInt(i)),
  );
  const roots = permutations.map((p) => BigInt(p.filter((v, i) => i === v).length));
  const fixed = words.map((word) =>
    BigInt(
      minuscule.moves.filter((_, i) => word.reduce((j, s) => minuscule.moves[j][s], i) === i)
        .length,
    ),
  );
  const characters = reflectionCharacters(order, classSizes, degrees, firstDegrees, graded, [
    ...exterior,
    fixed,
    roots,
  ]);
  return { order, classSizes, torusOrders, gradedRegular, characters };
}
let data: ReturnType<typeof build> | undefined;
/** Weyl traces and graded regular characters, normalized in the split numbering. */
export function reflectionData(): ReturnType<typeof build> {
  data ??= build();
  return data;
}
