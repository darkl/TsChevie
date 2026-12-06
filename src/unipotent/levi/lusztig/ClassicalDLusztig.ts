// Rational-Levi and preferred-extension conventions follow MIT Chevie.jl
// Lusztig.jl, Uch.jl, Symbols.jl and tbl/weyld.jl / tbl/weyl2d.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { hasTrialityRootAction } from '../shared/TrialityLevi.js';
import { trialityLusztigData } from './TrialityLusztig.js';
import { classicalDOrderProduct } from '../../type-d/ClassicalDProducts.js';
import { ClassicalDCharacterProvider } from '../../type-d/ClassicalDCharacters.js';
import { classicalDStandardLevi, twistedDForkFrame } from '../shared/ClassicalDLevi.js';
import { classicalDRationalLevi } from './ClassicalDRationalLevi.js';
import { symbolBipartition } from '../shared/ClassicalLeviCharacters.js';
import { evenSignedCosetInduction, twistedDCosetInduction } from '../shared/EvenSignedInduction.js';
import { TwistedDUnipotentCharacterProvider } from '../../type-d/TwistedDUnipotentCharacters.js';
import { rationalLeviCoset } from '../shared/LeviInput.js';
import { fourierLeviMap } from './LeviFourier.js';
import {
  inducedCharacterDegrees,
  integralLeviPolynomialPower,
  rationalLeviCharacterBasis,
} from '../shared/LeviCharacters.js';
import { bipartitionKey, rationalSignedLeviSchurProduct } from '../shared/SignedSchur.js';
import { twistedDCharacterBasis } from '../../type-d/TwistedDSymbols.js';
import { typeALeviFactorForm } from './TypeALeviForms.js';
import { typeADegreeBounds } from '../../type-a/TypeADegrees.js';
import { unipotentCharacters } from '../../UnipotentCharacters.js';
import type { Bipartition } from '../../classical/characters/ClassicalSymbols.js';
import type { LusztigData } from './LusztigTypes.js';
import type {
  UnipotentCharacter,
  UnipotentCharacterFamily,
  UnipotentCharacterProvider,
  SymbolCharacterParameter,
} from '../../UnipotentCharacterTypes.js';

interface RelativeCharacter {
  readonly defect: number;
  readonly pair: Bipartition;
}

interface DLusztigTarget {
  readonly chain: readonly number[];
  readonly catalog: UnipotentCharacterProvider<SymbolCharacterParameter>;
  readonly induce: typeof evenSignedCosetInduction;
  readonly twisted: boolean;
}

// Select the character provider and preferred-extension operation once. The
// factor decomposition, relative Schur rule and Fourier assembly are shared.
function dLusztigTarget(group: RootDatum, coset?: RootDatumCoset): DLusztigTarget {
  if (
    coset !== undefined &&
    !group.components[0].indices.every((root) => coset.phi[root] === root)
  ) {
    const chain = twistedDForkFrame(group, coset);
    return {
      chain,
      catalog: new TwistedDUnipotentCharacterProvider(group, chain),
      induce: twistedDCosetInduction,
      twisted: true,
    };
  }

  return {
    chain: group.components[0].indices,
    catalog: new ClassicalDCharacterProvider(group),
    induce: evenSignedCosetInduction,
    twisted: false,
  };
}

function partition(row: readonly number[]): readonly number[] {
  return row
    .map((v, i) => v - i)
    .reverse()
    .filter((v) => v > 0);
}

/** Preferred relative B alphabets alternate with d/4; twisted almost symbols already carry that orientation. */
function relativeCharacters(
  rank: number,
  characters: readonly UnipotentCharacter[],
  twisted: boolean,
): readonly (RelativeCharacter | undefined)[] {
  if (twisted) {
    return twistedDCharacterBasis(rank).almostSymbols.map((rows) => {
      const defect = Math.abs(rows[0].length - rows[1].length);

      if (defect === 0) {
        return undefined;
      }

      return { defect, pair: [partition(rows[0]), partition(rows[1])] as Bipartition };
    });
  }

  return characters.map((character) => {
    const parameter = character.parameter;

    if (parameter.kind !== 'symbol' || parameter.symbol.defect === 0) {
      return undefined;
    }

    const defect = parameter.symbol.defect;
    let pair = symbolBipartition(parameter.symbol);

    if ((defect / 4) % 2 !== 0) {
      pair = [pair[1], pair[0]];
    }

    return { defect, pair };
  });
}

/**
 * Select exact rational-Levi induction in split/order-two D or triality D4.
 * Principal almost characters use the shared Weyl-coset inner product with
 * the ambient form's preferred extensions; defect d=4k
 * series use signed Schur/Adams operations on relative B_(n-d^2/4).
 * Preferred alphabets encode the cuspidal comparison phase for negative block
 * cycles. Source and target Fourier families then recover actual characters.
 * Models index characters independently of the retained actual Levi lattice
 * and full Frobenius. Construction keeps unipotent class, Green and ICC tables lazy.
 */
export function classicalDLusztigData(
  group: RootDatum,
  indices: readonly number[],
  word: readonly number[],
  coset?: RootDatumCoset,
): LusztigData {
  if (coset !== undefined && hasTrialityRootAction(group, coset)) {
    return trialityLusztigData(group, indices, word, coset);
  }

  const target = dLusztigTarget(group, coset);
  const frame = classicalDStandardLevi(group, indices, target.chain);
  const leviCoset = rationalLeviCoset(group, frame.levi, word, coset);
  const rational = classicalDRationalLevi(group, frame, leviCoset, indices);
  const leviCharacters = rationalLeviCharacterBasis(rational.models, rational.powers);
  const catalog = target.catalog;
  const almost = target.induce(frame.chain, rational.classes, rational.image, catalog.characters);
  const offset = Number(frame.classicalRank > 0);
  const forms = rational.factors.map(typeALeviFactorForm);
  let stride = leviCharacters.length;
  let sourceFamilies: readonly UnipotentCharacterFamily[] = [];

  if (offset > 0) {
    const source = unipotentCharacters(rational.models[0]);
    stride /= source.characters.length;
    // The U4=D3 coset class values already include its singleton Fourier signs.
    if (!rational.twisted || frame.classicalRank >= 4) {
      sourceFamilies = source.families;
    }

    if (frame.classicalRank >= 4) {
      const sources = relativeCharacters(frame.classicalRank, source.characters, rational.twisted);
      const targets = relativeCharacters(frame.chain.length, catalog.characters, target.twisted);

      for (const [i, character] of leviCharacters.entries()) {
        const relative = sources[Math.floor(i / stride)];

        if (relative === undefined) {
          continue;
        }

        let sign = 1n;
        const parts = character.parameter.factors.slice(offset).map((p, k) => {
          if (p.kind !== 'partition') {
            throw new Error('A rational GL/U Levi factor requires a partition');
          }
          sign *= forms[k].characterSign(typeADegreeBounds(p.parts));
          return {
            parts: p.parts,
            extensionDegree: rational.factors[k].extensionDegree,
            negative: rational.factors[k].unitary === true,
          };
        });

        const expansion = rationalSignedLeviSchurProduct(relative.pair, parts);

        for (const [j, target] of targets.entries()) {
          if (target !== undefined && target.defect === relative.defect) {
            almost[i][j] = sign * (expansion.get(bipartitionKey(target.pair)) ?? 0n);
          }
        }
      }
    }
  }

  const scalar = fourierLeviMap(almost, sourceFamilies, stride, catalog.families);
  const denominator = rational.factors.reduce(
    (p, f, i) =>
      p.mul(integralLeviPolynomialPower(forms[i].orderProduct(f.size), f.extensionDegree)),
    classicalDOrderProduct(frame.classicalRank, rational.twisted),
  );
  let degreeIndex = classicalDOrderProduct(frame.chain.length, target.twisted).divExact(
    denominator,
  );
  let splitRank =
    frame.classicalRank +
    rational.factors.reduce((sum, f, i) => sum + forms[i].splitRank(f.size), 0);

  if (rational.twisted) {
    splitRank--;
  }

  const ambientSplitRank = frame.chain.length - Number(target.twisted);

  if ((ambientSplitRank - splitRank) % 2 !== 0) {
    degreeIndex = degreeIndex.neg();
  }

  let data: LusztigData = {
    group,
    ...frame,
    leviCoset,
    leviSimpleRoots: indices,
    twistWord: word,
    factors: rational.factors,
    leviCharacters,
    groupCharacters: catalog.characters,
    scalar,
    degreeIndex,
    inducedDegrees: inducedCharacterDegrees(leviCharacters, degreeIndex),
  };

  if (coset !== undefined) {
    data = { ...data, coset };
  }

  return Object.freeze(data);
}
