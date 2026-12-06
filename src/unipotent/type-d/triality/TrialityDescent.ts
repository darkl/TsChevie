// Triality central descent follows MIT Chevie.jl Ucl.jl and tbl/weyl3d4.jl.
// Copyright (C) 1994-2001 The Chevie Team; Frank Luebeck and Jean Michel.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { IntegerLattice } from '../../../algebra/IntegerLattice.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type {
  ClassicalClass,
  ClassicalSpringerData,
} from '../../classical/springer/ClassicalSpringer.js';
import { spinIsogeny } from '../../classical/isogeny/OrthogonalIsogeny.js';
import { SpinUnipotentFamily } from '../../classical/isogeny/SpinProvider.js';
import type { UnipotentClassMetadata } from '../../UnipotentFamily.js';

// CHEVIE orders C2 factors lexicographically, with the sign character first
// and the trivial character last. Tensoring that pairing labels the full V4.
function elementaryComponent(order: number) {
  const rank = Math.log2(order);
  const points = Array.from({ length: order }, (_, i) =>
    Array.from({ length: rank }, (_, j) => Math.floor(i / 2 ** (rank - j - 1)) % 2),
  );
  const names = Object.freeze(
    points.map((point) =>
      point
        .map((bit) => {
          if (bit === 0) {
            return '11';
          }

          return '2';
        })
        .join(','),
    ),
  );
  const characters = Object.freeze(
    points.map((_, i) =>
      Object.freeze(
        points.map((point) => {
          const exponent = point.reduce((sum, bit, j) => sum + bit * points[order - 1 - i][j], 0);

          if (exponent % 2 === 0) {
            return 1n;
          }

          return -1n;
        }),
      ),
    ),
  );

  return {
    componentClassNames: names,
    componentCharacterNames: names,
    componentCharacters: characters,
  };
}

/**
 * Full geometric Spin8 components above the triality-stable supports, or undefined
 * when the value component groups already describe the geometric groups.
 * In odd characteristic q acts trivially on the center C2^2. The actual ambient
 * matrix F-I must generate its whole character quotient, so no nontrivial central
 * character survives. This is invariant under integral changes of ambient basis.
 */
export function trialityGeometricClasses(
  group: RootDatum,
  characteristic: number,
  coset: RootDatumCoset,
  effective: ClassicalSpringerData,
): readonly ClassicalClass[] | undefined {
  if (characteristic === 2 || spinIsogeny(group) !== 'spin') {
    return undefined;
  }

  const differences = coset.F.map((row, i) => row.map((x, j) => x - Number(i === j)));
  const coinvariants = new IntegerLattice([...group.simpleroots, ...differences], group.rank);

  if (coinvariants.quotient.freeRank !== 0 || coinvariants.quotient.torsion.length !== 0) {
    throw new RangeError('Triality values require trivial central Frobenius coinvariants');
  }

  const spin = new SpinUnipotentFamily(group, 'spin');

  return Object.freeze(
    effective.classes.map((c) => {
      const geometric = spin.geometricClasses.find((candidate) => candidate.name === c.name);

      if (!geometric) {
        throw new Error('Missing geometric triality support');
      }

      if (geometric.componentGroupOrder === c.componentGroupOrder) {
        // The equal-order triality basis is already the declared public basis.
        // Spin geometry contributes structural invariants, while its newly
        // available Clifford labels can use a different identity convention.
        return Object.freeze({
          ...c,
          ...geometric,
          componentClassNames: c.componentClassNames,
          componentCharacterNames: c.componentCharacterNames,
          componentCharacters: c.componentCharacters,
        });
      }

      // On these three supports the center maps onto the geometric V4. Triality
      // cycles its three nontrivial characters; the value quotient is trivial.
      if (geometric.componentGroupOrder !== 4 || c.componentGroupOrder !== 1) {
        throw new Error('Unexpected triality component quotient');
      }

      return Object.freeze({ ...c, ...geometric, ...elementaryComponent(4) });
    }),
  );
}

/** Lift retained Springer characters from effective quotients to full geometric indices. */
export function liftTrialityMetadata(
  metadata: UnipotentClassMetadata,
  effective: ClassicalSpringerData,
  geometric: readonly ClassicalClass[] | undefined,
): UnipotentClassMetadata {
  if (!geometric) {
    return metadata;
  }

  return Object.freeze({
    ...metadata,
    springerSeries: Object.freeze(
      metadata.springerSeries!.map((series) =>
        Object.freeze({
          ...series,
          localSystems: Object.freeze(
            series.localSystems.map(([c, chi]) => {
              let lifted = chi;

              if (geometric[c].componentGroupOrder !== effective.classes[c].componentGroupOrder) {
                lifted = geometric[c].componentGroupOrder - 1;
              }

              return Object.freeze([c, lifted] as const);
            }),
          ),
        }),
      ),
    ),
  });
}
