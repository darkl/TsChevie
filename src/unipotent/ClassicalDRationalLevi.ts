// Rational-Levi and preferred-extension conventions follow MIT Chevie.jl
// Lusztig.jl, Cosets.jl and tbl/weyld.jl / tbl/weyl2d.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { identity, multiply, type Matrix } from '../algebra/Matrix.js';
import { RootDatum } from '../rootdata/RootDatum.js';
import { RootDatumCoset, spets } from '../rootdata/RootDatumCoset.js';
import { rootdatum } from '../rootdata/RootDatumConstructors.js';
import { classicalDGraphFrames } from './ClassicalDCharacters.js';
import { bipartitions, type Bipartition } from './ClassicalSymbols.js';
import type { ClassicalDStandardLevi } from './ClassicalDLevi.js';
import { weylFactorClasses, type WeylClasses } from './EvenSignedInduction.js';
import { evenSignedImageWord } from './EvenSignedWords.js';
import { rationalLeviFactors } from './RationalLeviFactors.js';
import { signedCharacter } from './SignedCharacters.js';
import {
  factorial,
  integerPartitions,
  partitionCentralizer,
  symmetricCharacter,
} from './SymmetricCharacters.js';
import { twistedDCharacterBasis } from './TwistedDSymbols.js';
import { twistedDCharacterParameters } from './TwistedDCharacters.js';
import { typeALeviFactorForm } from './TypeALeviForms.js';
import { typeADegreeBounds } from './TypeADegrees.js';
import { unipotentCharacters } from './UnipotentCharacters.js';
import type { RationalLeviFactor } from './LusztigTypes.js';
import type { UnipotentCharacter } from './UnipotentCharacterTypes.js';

/** Character-index models and Weyl-coset classes, separate from the caller's integral Levi lattice. */
export interface ClassicalDRationalLevi {
  readonly image: readonly number[];
  readonly factors: readonly RationalLeviFactor[];
  readonly models: readonly (RootDatum | RootDatumCoset)[];
  readonly powers: readonly number[];
  readonly classes: readonly WeylClasses[];
  readonly twisted: boolean;
}

/** Recover signed natural coordinates from the paired root matrix without choosing a lattice isogeny. */
function naturalImage(
  group: RootDatum,
  chain: readonly number[],
  action: Matrix,
): readonly number[] {
  const [a, b] = chain.map((i) => group.simpleroots[i]);
  // Twice the natural coordinates are integral even on adjoint and half-spin lattices.
  const natural = [a.map((v, j) => v - b[j]), a.map((v, j) => v + b[j])];

  for (const root of chain.slice(2)) {
    natural.push(natural[natural.length - 1].map((v, j) => v + 2 * group.simpleroots[root][j]));
  }

  const locate = new Map<string, number>();

  for (const [i, row] of natural.entries()) {
    locate.set(row.join(','), i + 1);
    locate.set(row.map((v) => -v).join(','), -i - 1);
  }

  return multiply(natural, action).map((row) => {
    const value = locate.get(row.join(','));

    if (value === undefined) {
      throw new RangeError('D Levi Frobenius must act by signed natural coordinates');
    }

    return value;
  });
}

function symmetricWord(roots: readonly number[], cycles: readonly number[]): number[] {
  const word: number[] = [];
  let offset = 0;

  for (const length of cycles) {
    for (let i = 0; i < length - 1; i++) {
      word.push(roots[offset + i]);
    }
    offset += length;
  }

  return word;
}

function longestWord(roots: readonly number[]): number[] {
  const word: number[] = [];

  for (let end = roots.length; end > 0; end--) {
    word.push(...roots.slice(0, end));
  }

  return word;
}

/** One class per symmetric cycle partition; a negative orbit includes the longest-element correction. */
function symmetricCosetClasses(
  roots: readonly number[],
  characters: readonly UnipotentCharacter[],
  unitary: boolean,
): WeylClasses {
  const size = roots.length + 1;
  const order = factorial(size);
  let correction: readonly number[] = [];

  if (unitary) {
    correction = longestWord(roots);
  }

  return {
    order,
    classes: integerPartitions(size).map((cycles) => ({
      word: [...symmetricWord(roots, cycles), ...correction],
      size: order / partitionCentralizer(cycles),
      values: characters.map((character) => {
        if (character.parameter.kind !== 'partition') {
          throw new Error('A rational A factor requires a partition');
        }

        let value = symmetricCharacter(character.parameter.parts, cycles);
        // Combine preferred extension (-1)^a and unitary Fourier (-1)^(a+A).
        if (unitary && typeADegreeBounds(character.parameter.parts).A % 2 !== 0) {
          value = -value;
        }

        return value;
      }),
    })),
  };
}

function cycleImage(pair: Bipartition): number[] {
  const image: number[] = [];
  let offset = 0;

  for (const [j, cycles] of pair.entries()) {
    for (const length of cycles) {
      for (let i = 1; i < length; i++) {
        image.push(offset + i + 1);
      }

      let last = offset + 1;

      if (j === 1) {
        last = -last;
      }
      image.push(last);
      offset += length;
    }
  }

  return image;
}

/** Preferred extensions on the odd signed coset, embedded in the actual normalized D-fork frame. */
function twistedClasses(
  model: RootDatum,
  input: RootDatumCoset,
  support: readonly number[],
): WeylClasses {
  const frame = classicalDGraphFrames(model).find(
    (order) =>
      input.phi[order[0]] === order[1] &&
      input.phi[order[1]] === order[0] &&
      order.slice(2).every((i) => input.phi[i] === i),
  );

  if (frame === undefined) {
    throw new RangeError('A rational D Levi requires split or order-two classical Frobenius');
  }

  const rank = support.length;
  const order = 2n ** BigInt(rank - 1) * factorial(rank);
  const parameters = twistedDCharacterParameters(rank);
  const basis = twistedDCharacterBasis(rank);
  return {
    order,
    classes: bipartitions(rank)
      .filter((pair) => pair[1].length % 2 !== 0)
      .map((pair) => {
        // A representative g in B\D gives the subgroup word g*tau; normalized F acts as tau.
        const image = cycleImage(pair).map((v) => (Math.abs(v) === 1 ? -v : v));
        const values = Array<bigint>(basis.symbols.length).fill(0n);

        for (const [i, j] of basis.almostSeries[0].entries()) {
          values[j] = signedCharacter(parameters[i], pair);
        }

        const [positive, negative] = pair;
        return {
          word: evenSignedImageWord(image).map((i) => support[frame[i]]),
          size:
            order /
            (partitionCentralizer(positive) *
              partitionCentralizer(negative) *
              2n ** BigInt(positive.length + negative.length - 1)),
          values,
        };
      }),
  };
}

/**
 * Model a rational D Levi's factors and their preferred Weyl-coset classes.
 * The normalized full Frobenius supplies both block cycles and the classical
 * graph action. D2 with exchanged A1 factors is A1(q^2); twisted D3 is unitary A3.
 * The models index characters; the original Levi and all its central directions stay unchanged.
 */
export function classicalDRationalLevi(
  group: RootDatum,
  frame: ClassicalDStandardLevi,
  input: RootDatumCoset,
  indices: readonly number[],
): ClassicalDRationalLevi {
  const image = naturalImage(group, frame.chain, input.F);
  let factorImage = image;

  if (frame.classicalRank === 0 && frame.forkOrientation === 0) {
    factorImage = image.map((value, i) => {
      let result = value;

      if (i === 0) {
        result = -result;
      }

      if (Math.abs(value) === 1) {
        result = -result;
      }

      return result;
    });
  }

  const factors = rationalLeviFactors(factorImage, frame.classicalRank, frame.blockSizes);
  const models = factors.map((f) => typeALeviFactorForm(f).factorInput(f.size));
  const powers = factors.map((f) => f.extensionDegree);
  const classes = factors.map((f, i) =>
    symmetricCosetClasses(
      frame.blockRoots[f.blocks[0]],
      unipotentCharacters(models[i]).characters,
      f.unitary === true,
    ),
  );

  let twisted = false;

  if (frame.classicalRank > 0) {
    const roots = frame.classicalRoots;
    const cartan = roots.map((i) => roots.map((j) => group.cartan[i][j]));
    const model = new RootDatum(identity(roots.length), cartan);
    const action = roots.map((root) => roots.indexOf(indices[input.phi[indices.indexOf(root)]]));
    twisted = action.some((value, i) => value !== i);
    let classical: RootDatum | RootDatumCoset = model;
    let power = 1;

    let data: WeylClasses;

    if (!twisted) {
      data = weylFactorClasses({
        group: model,
        roots,
        characters: unipotentCharacters(model).characters,
      });
    } else if (roots.length === 2) {
      classical = rootdatum('gl', 2);
      power = 2;
      data = symmetricCosetClasses([roots[0]], unipotentCharacters(classical).characters, false);
    } else {
      const coset = spets(model, action);
      classical = coset;

      if (roots.length === 3) {
        data = symmetricCosetClasses(
          model.components[0].indices.map((i) => roots[i]),
          unipotentCharacters(classical).characters,
          true,
        );
      } else {
        data = twistedClasses(model, coset, roots);
      }
    }

    models.unshift(classical);
    powers.unshift(power);
    classes.unshift(data);
  }

  return { image, factors, models, powers, classes, twisted };
}
