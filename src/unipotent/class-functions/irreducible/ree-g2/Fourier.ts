import type { CyclotomicHalfPolynomial as Poly } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber as C } from '../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../algebra/Rational.js';
import type { ReeG2ClassLabel } from './Catalog.js';
import { one, root3, zero } from './Tori.js';

const r = one.shift(0.5);
const zeta = (k: number) => C.rootOfUnity(12, k);
const imaginary = zeta(3);
const sixth = new Rational(1, 6);

const labels = ['xi5', 'xi6', 'xi7', 'xi8', 'xi9', 'xi10'] as const;
const names = ['V1', 'V2', 'C-', 'D', 'C+', 'U0'] as const;
type SymbolPair = readonly [number, number];

/** Two principal and four nonuniform almost characters of the six-row Ree family. */
export type ReeG2AlmostLabel = (typeof names)[number];
/** The stable split unipotent extensions, distinguished by their outer normalization. */
export type ReeG2Extension =
  | '1'
  | 'St'
  | 'theta1'
  | 'theta2'
  | 'theta10'
  | 'theta11'
  | 'theta12[1]'
  | 'theta12[-1]';

/** The twisted dihedral Fourier transform. Rows are almost characters and
 * columns are ordinary characters. Its transpose returns ordinary values.
 */
export interface ReeG2Fourier {
  readonly almost: readonly ReeG2AlmostLabel[];
  readonly characters: readonly (typeof labels)[number][];
  /** Column symbols (k,l) with F² eigenvalue ζ₁₂^(kl). */
  readonly symbols: readonly SymbolPair[];
  readonly eigenvalues: readonly C[];
  /** Zero-based positions among all eight unipotent characters in Chevie.jl order. */
  readonly chevieIndices: readonly number[];
  readonly matrix: readonly (readonly C[])[];
}

// Twisted I₂(6), Geck–Malle's normalization as in Chevie.jl cox2i.jl,
// dfbb4cef, lines 129–135 and 212–217 (MIT, see LICENSES/Chevie.jl.txt).
// The symbol order fixes the two pairs with equal eigenvalues.
function transform(): ReeG2Fourier {
  const symbols: SymbolPair[] = [
    [1, 9],
    [3, 7],
    [1, 3],
    [3, 5],
    [1, 5],
    [1, 7],
  ];
  const rows: SymbolPair[] = [
    [0, 1],
    [0, 2],
    [1, 2],
    [1, 3],
    [1, 4],
    [2, 3],
  ];
  const chevie = [...symbols].sort(([k, l], [u, v]) => (k === u ? l - v : k - u));
  const cosine = (n: number) => zeta(n).add(zeta(-n));
  const matrix = rows.map(([u, v]) =>
    Object.freeze(
      symbols.map(([k, l]) =>
        cosine(u * l + v * k)
          .sub(cosine(u * k + v * l))
          .mul(sixth),
      ),
    ),
  );
  return Object.freeze({
    almost: Object.freeze(names),
    characters: Object.freeze(labels),
    symbols: Object.freeze(symbols.map((x) => Object.freeze(x))),
    eigenvalues: Object.freeze(symbols.map(([k, l]) => zeta(k * l))),
    chevieIndices: Object.freeze(symbols.map((x) => chevie.indexOf(x) + 2)),
    matrix: Object.freeze(matrix),
  });
}

/** Exact Fourier data in the ξ₅,…,ξ₁₀ order of equation (9). */
export const fourier: ReeG2Fourier = transform();

/** g=−ε i√Q with ε=(-1)^(m+1), or ε=1 in the generic table orientation. */
export function gaussSum(eps: 1 | -1): Poly {
  return r.scale(imaginary.mul(-eps));
}

/** The six almost characters, their inverse transform and the uniform projection. */
export interface FourierColumn {
  readonly almost: readonly Poly[];
  readonly ordinary: readonly Poly[];
  readonly projection: readonly Poly[];
}

/** Assemble one symbolic column from the three nontrivial torus returns.
 * Local terms have disjoint supports except for the two characters on Yⱼ.
 */
export function fourierColumn(
  label: ReeG2ClassLabel,
  gauss: Poly,
  Rminus: Poly,
  Rstar: Poly,
  Rplus: Poly,
): FourierColumn {
  const v1 = Rplus.add(Rminus.scale(-1)).scale(root3.mul(sixth));
  const v2 = Rstar.scale(2).add(Rplus.scale(-1)).add(Rminus.scale(-1)).scale(sixth);
  let cMinus = zero,
    mixed = zero,
    cPlus = zero,
    quadratic = zero;
  switch (label) {
    case 'T':
    case 'T^-1':
      quadratic = r.mul(gauss);
      if (label === 'T') {
        quadratic = quadratic.scale(-1);
      }
      break;
    case 'JT':
      mixed = gauss;
      break;
    case 'JT^-1':
      mixed = gauss.scale(-1);
      break;
    case 'Y':
    case 'YT':
    case 'YT^-1': {
      let j = 0;
      if (label === 'YT') {
        j = 1;
      } else if (label === 'YT^-1') {
        j = -1;
      }
      cMinus = r.scale(zeta(-4 * j));
      cPlus = r.scale(zeta(4 * j).neg());
      break;
    }
  }

  const almost = [v1, v2, cMinus, mixed, cPlus, quadratic];
  const projection = labels.map((_, k) =>
    v1.scale(fourier.matrix[0][k]).add(v2.scale(fourier.matrix[1][k])),
  );
  const ordinary = projection.map((p, k) => {
    let sum = p;
    for (let j = 2; j < almost.length; j++) {
      if (!almost[j].isZero) {
        sum = sum.add(almost[j].scale(fourier.matrix[j][k]));
      }
    }
    return sum;
  });
  return { almost, ordinary, projection };
}

/** Read a named almost character on a rational class. */
export function almostValue(column: FourierColumn, label: ReeG2AlmostLabel): Poly {
  const index = names.indexOf(label);
  if (index < 0) {
    throw new RangeError('Unknown Ree G₂ almost character');
  }
  return column.almost[index];
}

/** Apply the F² eigenvalues to the ordinary constituents before taking the
 * required row of the Fourier transform, as in (12) and (14).
 */
export function descent(
  column: FourierColumn,
  extension: Exclude<ReeG2Extension, '1' | 'St'>,
  theta10Sign: 1 | -1,
): Poly {
  function weighted(label: ReeG2AlmostLabel, phase: C) {
    const row = fourier.matrix[names.indexOf(label)];
    return column.ordinary
      .reduce((sum, value, k) => sum.add(value.scale(row[k].mul(fourier.eigenvalues[k]))), zero)
      .scale(phase);
  }
  switch (extension) {
    case 'theta1':
      return weighted('V1', C.of(-1));
    case 'theta2':
      return weighted('V2', C.of(-1));
    case 'theta10':
      return weighted('U0', C.of(theta10Sign));
    case 'theta11':
      return weighted('D', imaginary);
    case 'theta12[1]':
      return weighted('C-', zeta(2));
    case 'theta12[-1]':
      return weighted('C+', zeta(4));
    default:
      throw new RangeError('Unknown split G₂ unipotent extension');
  }
}
