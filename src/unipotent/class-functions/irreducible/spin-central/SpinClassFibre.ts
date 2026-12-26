import { Rational } from '../../../../algebra/Rational.js';
import {
  checkedResidue,
  checkedSign,
  markedProjection,
  primitiveForm,
  quadraticSigns,
  supported,
} from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinClass, SignedSpinFixed } from '../signed/SignedSpinTypes.js';
import type { SpinFieldResidue, SpinPacketOrbit } from '../spin-packets/PacketShape.js';

/** One proper vector class in Ω. A free primary needs just its return,
 * partition and quadratic character for this calculation. */
export interface SpinClassProjection extends Pick<SignedSpinClass, 'orientation'> {
  readonly primary: readonly (SignedSpinFixed | Omit<SpinPacketOrbit, 'element'>)[];
}

/** Relative to a chosen lift x of the vector representative, the two
 * coordinates of z^i {}^h x are the spinor norm of h and (−1)^i. */
export interface SpinClassMarks {
  readonly spinor: Sign;
  readonly lift: Sign;
}

/** Spin classes above one SO class, before central translations changing the vector projection. */
export interface SpinClassFibre {
  readonly dimension: number;
  /** Witt form in even dimension. Type B uses split. */
  readonly form: 'split' | 'nonsplit';
  /** SO end retained from the input projection. */
  readonly orientation: NonNullable<SignedSpinClass['orientation']>;
  /** All changes of the two marks that preserve a Spin conjugacy class. */
  readonly stabilizer: readonly SpinClassMarks[];
  /** One pair of marks for each Spin conjugacy class, starting at the reference. */
  readonly representatives: readonly SpinClassMarks[];
  /** Multiply the SO centralizer order by this ratio to get the Spin centralizer order. */
  readonly centralizerRatio: Rational;
  /** Zero-based representative index for a lift in this fibre.
   * @throws RangeError for a nonbinary sign. */
  classIndex(marks: SpinClassMarks): number;
}

const signs = [1, -1] as const;
const marks = signs.flatMap((spinor) => signs.map((lift) => Object.freeze({ spinor, lift })));

/**
 * Compute the stabilizer of the spinor and covering marks from the
 * primary forms of a single rational SO class in Ω, in dimension ≥3.
 * Each free entry denotes a distinct full reciprocal orbit of the stated
 * quadratic character. The result is conditional on these orbits existing.
 * @param point Cayley primaries and SO orientation in the packet convention.
 * @param residue Odd field size modulo eight.
 * @example
 * const a = {eigenvalue:1,partition:[3,1],signs:[1,1]} as const;
 * const fibre = spinClassFibre({primary:[a,{...a,eigenvalue:-1}]},3);
 * fibre.classIndex({spinor:1,lift:-1}); // 0
 * @throws RangeError for incompatible primary marks, field residue or spinor norm.
 */
export function spinClassFibre(
  point: SpinClassProjection,
  residue: SpinFieldResidue,
): SpinClassFibre {
  return spinClassFrame(point, residue, (b) => b).fibre;
}

/** Share the normalized primaries with the volume action. Only the
 * fusion calculation needs eigenvalue expressions on the free factors. */
export function spinClassFrame<B extends Omit<SpinPacketOrbit, 'element'>>(
  point: Pick<SpinClassProjection, 'orientation'> & {
    readonly primary: readonly (SignedSpinFixed | B)[];
  },
  residue: SpinFieldResidue,
  normalize: (block: B, partition: readonly number[]) => B,
) {
  const { minus } = quadraticSigns(checkedResidue(residue));
  const { primary, orientation, dimension, fixed, free, determinant } = markedProjection(
    point.primary,
    point.orientation,
    { minus, dimension: undefined, determinant: undefined, spinor: 1 },
    (b, _index, partition) => ({ block: normalize(b, partition), quadratic: b.quadratic }),
  );
  if (dimension < 3) {
    throw new RangeError('Use a vector space of dimension at least three');
  }
  const form = primitiveForm(dimension, determinant, minus) ?? 'split';

  // The three nontrivial characters of the two signs are η, η·det₋
  // and det₋. The first two are the signed support tests. A simultaneous
  // reflection can have det₋=−1 exactly when both fixed spaces have
  // odd chains. Intersect the kernels of the trivial restrictions.
  const vector = supported(primary, 1);
  const faithful = supported(primary, -1);
  const changesLift = fixed.size === 2 && [...fixed.values()].every((b) => b.signs.length > 0);
  const fibre: SpinClassFibre = Object.freeze({
    dimension,
    form,
    orientation,
    ...spinMarkFibre(
      ({ spinor, lift }) =>
        (!vector || spinor === 1) && (!faithful || spinor === lift) && (changesLift || lift === 1),
    ),
  });
  return { fibre, primary, fixed, free, minus };
}

/** Divide the spinor and covering marks by their simultaneous stabilizer. */
export function spinMarkFibre(
  preserves: (marks: SpinClassMarks) => boolean,
): Pick<SpinClassFibre, 'stabilizer' | 'representatives' | 'centralizerRatio' | 'classIndex'> {
  const stabilizer = marks.filter(preserves);
  const representatives: SpinClassMarks[] = [];
  function position({ spinor, lift }: SpinClassMarks): number {
    return representatives.findIndex((r) =>
      stabilizer.some((s) => r.spinor * s.spinor === spinor && r.lift * s.lift === lift),
    );
  }
  for (const pair of marks) {
    if (position(pair) === -1) {
      representatives.push(pair);
    }
  }
  return {
    stabilizer: Object.freeze(stabilizer),
    representatives: Object.freeze(representatives),
    centralizerRatio: new Rational(2, stabilizer.length),
    classIndex(pair: SpinClassMarks): number {
      checkedSign(pair.spinor, 'Spinor mark');
      checkedSign(pair.lift, 'Covering lift');
      return position(pair);
    },
  };
}
