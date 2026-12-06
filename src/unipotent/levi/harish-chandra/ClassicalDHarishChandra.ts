// Harish-Chandra series conventions follow MIT Chevie.jl Lusztig.jl,
// Uch.jl, Symbols.jl and tbl/weyld.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { identity } from '../../../algebra/Matrix.js';
import { RootDatum } from '../../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { rootdatum } from '../../../rootdata/RootDatumConstructors.js';
import { ClassicalDCharacterProvider } from '../../type-d/ClassicalDCharacters.js';
import { classicalDStandardLevi } from '../shared/ClassicalDLevi.js';
import { symbolBipartition } from '../shared/ClassicalLeviCharacters.js';
import { evenSignedParabolicInduction } from '../shared/EvenSignedInduction.js';
import {
  rationalLeviCharacterBasis,
  splitParabolicIndex,
  inducedCharacterDegrees,
} from '../shared/LeviCharacters.js';
import { signedLeviSchurProduct, bipartitionKey } from '../shared/SignedSchur.js';
import { hasTrialityRootAction } from '../shared/TrialityLevi.js';
import { twistedDHarishChandraData } from './TwistedDHarishChandra.js';
import { trialityHarishChandraData } from './TrialityHarishChandra.js';
import { unipotentCharacters } from '../../UnipotentCharacters.js';
import type { HarishChandraData } from './HarishChandraTypes.js';

/**
 * Select rank-general split/order-two D or triality D4 induction, retaining
 * the actual Levi and its ambient Frobenius. Split principal coefficients use
 * classwise Weyl induction in the paired fork frame, preserving degenerate
 * pairs. Split positive defect d=4k induces from cuspidal D_(d^2/4) via the
 * shared signed-Schur rule on relative B partitions; split D2 and D3 use
 * their A1 x A1 and A3 character catalogs. Twisted actions delegate to their
 * actual-series providers. Construction keeps class, Green and ICC tables lazy;
 * isogenies change the retained lattice independently.
 */
export function classicalDHarishChandraData(
  group: RootDatum,
  indices: readonly number[],
  coset?: RootDatumCoset,
): HarishChandraData {
  if (coset !== undefined && !group.components[0].indices.every((i) => coset.phi[i] === i)) {
    if (hasTrialityRootAction(group, coset)) {
      return trialityHarishChandraData(group, indices, coset);
    }

    return twistedDHarishChandraData(group, indices, coset);
  }

  const frame = classicalDStandardLevi(group, indices);
  const models = frame.blockSizes.map((n) => rootdatum('gl', n));
  const supports = frame.blockRoots.map((r) => [...r]);
  let offset = 0;

  if (frame.classicalRank > 0) {
    const cartan = frame.classicalRoots.map((i) =>
      frame.classicalRoots.map((j) => group.cartan[i][j]),
    );
    models.unshift(new RootDatum(identity(frame.classicalRank), cartan));
    supports.unshift([...frame.classicalRoots]);
    offset = 1;
  }

  const catalogs = models.map((model) => unipotentCharacters(model).characters);
  const leviCharacters = rationalLeviCharacterBasis(models);
  const groupCharacters = new ClassicalDCharacterProvider(group).characters;
  const scalar = evenSignedParabolicInduction(
    frame.chain,
    models.map((model, i) => ({
      group: model,
      roots: supports[i],
      characters: catalogs[i],
    })),
    groupCharacters,
  );

  if (offset > 0) {
    for (const [i, source] of leviCharacters.entries()) {
      const parameter = source.parameter.factors[0];

      if (parameter.kind !== 'symbol' || parameter.symbol.defect === 0) {
        continue;
      }

      const parts = source.parameter.factors.slice(offset).map((factor) => {
        if (factor.kind !== 'partition') {
          throw new Error('A GL Levi factor requires a partition');
        }

        return factor.parts;
      });
      const expansion = signedLeviSchurProduct(symbolBipartition(parameter.symbol), parts);

      for (const [j, target] of groupCharacters.entries()) {
        if (target.parameter.symbol.defect === parameter.symbol.defect) {
          scalar[i][j] =
            expansion.get(bipartitionKey(symbolBipartition(target.parameter.symbol))) ?? 0n;
        }
      }
    }
  }

  const parabolicIndex = splitParabolicIndex(group, frame.levi);
  let data: HarishChandraData = {
    group,
    ...frame,
    leviSimpleRoots: indices,
    leviCharacters,
    groupCharacters,
    scalar: Object.freeze(scalar.map((row) => Object.freeze(row))),
    parabolicIndex,
    inducedDegrees: inducedCharacterDegrees(leviCharacters, parabolicIndex),
  };

  if (coset !== undefined) {
    data = { ...data, coset, leviCoset: new RootDatumCoset(frame.levi, coset.F) };
  }

  return Object.freeze(data);
}
