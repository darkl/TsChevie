import { identity } from '../../algebra/Matrix.js';
import {
  directFactorOrbits,
  factorOrbitWord,
  type DirectFactorOrbit,
} from '../../rootdata/DirectFactorOrbits.js';
import { RootDatum } from '../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';
import type { FiniteField } from '../FiniteField.js';
import type { UnipotentValueProvider } from '../UnipotentFamily.js';
import {
  familyOrdinaryGreenRow,
  familyValueProvider,
  type ScalarPolynomial,
} from '../green/ClassProviders.js';
import { unipotentClasses, type UnipotentClasses } from '../green/UnipotentClasses.js';
import { factorOrbitField } from './FactorOrbitSubstitution.js';

/** One ordinary return row, before tensoring the factor-orbit axes. */
export interface FactorOrbitGreenRow {
  readonly row: number;
  readonly name: string;
}

/** Pure return-provider data for classifying a native Weyl-coset row. */
export interface FactorOrbitGreenInput {
  readonly coset: RootDatumCoset;
  readonly orbits: readonly DirectFactorOrbit[];
  readonly returned: readonly UnipotentClasses[];
}

/**
 * Classify the ordered return word at q^d through each existing family operation.
 * The selected return provider rejects unsupported within-factor twists explicitly.
 * This reads labels and indices; no Green matrix is requested.
 */
export function factorOrbitGreenRows(
  orbits: readonly DirectFactorOrbit[],
  returned: readonly UnipotentClasses[],
  coset: RootDatumCoset,
  word: readonly number[],
  field: FiniteField,
): readonly FactorOrbitGreenRow[] {
  return Object.freeze(
    orbits.map((orbit, i) => {
      const extension = factorOrbitField(field, orbit.extensionDegree);
      const row = familyOrdinaryGreenRow(
        returned[i],
        factorOrbitWord(orbit, word, coset),
        extension,
      );
      const name = familyValueProvider(returned[i], extension.q).greenRowNames[row];
      if (name === undefined) {
        throw new Error('An ordinary return row must occur in the factor Green axis');
      }
      return Object.freeze({ row, name });
    }),
  );
}

/** Resolve one ordinary factor-row tuple in the existing tensor provider's complete axis. */
export function ordinaryProductGreenRow(
  values: UnipotentValueProvider<ScalarPolynomial>,
  tuple: readonly number[],
): number {
  const rows = values.rowParameters?.('green').factorRows;
  const row = rows?.findIndex(
    (r) => r.length === tuple.length && r.every((v, i) => v === tuple[i]),
  );
  if (row === undefined || row < 0) {
    throw new Error('A factor ordinary Green tuple must occur in the product row axis');
  }
  return row;
}

/**
 * Adjoint data classify Weyl-coset labels independently of a central isogeny.
 * Native providers keep their actual integral class metadata and Green coefficients;
 * only their ordinary row label is compared with this independent-factor model.
 */
export function adjointFactorOrbitGreenInput(
  group: RootDatum,
  coset: RootDatumCoset,
  characteristic: number,
): FactorOrbitGreenInput {
  const quotient = new RootDatum(identity(group.semisimpleRank), group.cartan);
  const action = coset.phi.slice(0, group.semisimpleRank);
  const input = new RootDatumCoset(
    quotient,
    action.map((image) => action.map((_, j) => Number(j === image))),
  );
  const orbits = directFactorOrbits(quotient, input);
  return Object.freeze({
    coset: input,
    orbits,
    returned: Object.freeze(orbits.map((o) => unipotentClasses(o.input, characteristic))),
  });
}
