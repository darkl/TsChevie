// Exact principal-series induction follows the Weyl character inner-product
// formula and MIT Chevie.jl tbl/weyld.jl class conventions.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { CartanComponent } from '../../../coxeter/CartanFamilies.js';
import {
  evenSignedParameters,
  type EvenSignedParameter,
} from '../../classical/characters/ClassicalSymbols.js';
import { evenSignedCharacterValue } from '../../type-d/EvenSignedCharacters.js';
import {
  evenSignedClassWord,
  evenSignedImageClass,
  evenSignedWordImage,
} from '../../type-d/EvenSignedWords.js';
import {
  factorial,
  integerPartitions,
  partitionCentralizer,
  symmetricCharacter,
} from '../../classical/characters/SymmetricCharacters.js';
import { productIndices } from '../../products/ProductCombinatorics.js';
import { symbolBipartition } from './ClassicalLeviCharacters.js';
import { signedCharacter } from '../../classical/characters/SignedCharacters.js';
import { twistedDCharacterParameters } from '../../type-d/TwistedDCharacters.js';
import { twistedDCharacterBasis } from '../../type-d/TwistedDSymbols.js';
import type {
  UnipotentCharacter,
  UnipotentCharacterParameter,
  SymbolCharacterParameter,
} from '../../UnipotentCharacterTypes.js';

/** A character-index model and the actual ambient roots realizing each of its simple generators. */
export interface WeylLeviFactor {
  readonly group: RootDatum;
  readonly roots: readonly number[];
  readonly characters: readonly UnipotentCharacter[];
}

export interface WeylClass {
  readonly word: readonly number[];
  readonly size: bigint;
  readonly values: readonly bigint[];
}

export interface WeylClasses {
  readonly order: bigint;
  readonly classes: readonly WeylClass[];
}

type ComponentClasses = (
  roots: readonly number[],
  parameters: readonly UnipotentCharacterParameter[],
) => WeylClasses;

function symmetricClasses(
  roots: readonly number[],
  parameters: readonly UnipotentCharacterParameter[],
): WeylClasses {
  const order = factorial(roots.length + 1);
  const classes = integerPartitions(roots.length + 1).map((cycles) => {
    const word: number[] = [];
    let offset = 0;

    for (const length of cycles) {
      for (let i = 0; i < length - 1; i++) {
        word.push(roots[offset + i]);
      }

      offset += length;
    }

    return {
      word,
      size: order / partitionCentralizer(cycles),
      values: parameters.map((p) => {
        if (p.kind !== 'partition') {
          throw new Error('A Weyl type-A factor requires a partition');
        }

        return symmetricCharacter(p.parts, cycles);
      }),
    };
  });

  return { order, classes };
}

function evenClasses(
  roots: readonly number[],
  parameters: readonly UnipotentCharacterParameter[],
): WeylClasses {
  const rank = roots.length;
  const order = 2n ** BigInt(rank - 1) * factorial(rank);
  const classes = evenSignedParameters(rank).classes.map((cycle) => {
    const [positive, negative] = cycle.partitions;
    let exponent = positive.length + negative.length;

    if (cycle.degeneracy === undefined) {
      exponent--;
    }

    const centralizer =
      partitionCentralizer(positive) * partitionCentralizer(negative) * 2n ** BigInt(exponent);
    return {
      word: evenSignedClassWord(cycle).map((i) => roots[i]),
      size: order / centralizer,
      values: parameters.map((p) => {
        if (p.kind !== 'symbol') {
          throw new Error('A Weyl type-D factor requires a symbol');
        }

        if (p.symbol.defect !== 0) {
          return 0n;
        }

        return evenSignedCharacterValue(symbolParameter(p), cycle);
      }),
    };
  });

  return { order, classes };
}

function symbolParameter(parameter: SymbolCharacterParameter): EvenSignedParameter {
  let result: EvenSignedParameter = { partitions: symbolBipartition(parameter.symbol) };

  if (parameter.symbol.degeneracy !== undefined) {
    result = { ...result, degeneracy: parameter.symbol.degeneracy };
  }

  return result;
}

const componentClasses: ReadonlyMap<string, ComponentClasses> = new Map([
  ['A', symmetricClasses],
  ['D', evenClasses],
]);

/** Enumerate exact A/D Weyl classes in a factor catalog and its actual simple-root support. */
export function weylFactorClasses(factor: WeylLeviFactor): WeylClasses {
  if (factor.group.components.length === 0) {
    return {
      order: 1n,
      classes: [{ word: [], size: 1n, values: factor.characters.map(() => 1n) }],
    };
  }

  const components = factor.group.components.map((component: CartanComponent, componentIndex) => {
    const create = componentClasses.get(component.type);

    if (create === undefined) {
      throw new Error('Orthogonal Levi Weyl components must have type A or D');
    }

    const parameters = factor.characters.map((c) => {
      if (factor.group.components.length === 1) {
        return c.parameter;
      }

      if (c.parameter.kind !== 'product') {
        throw new Error('A reducible orthogonal factor requires tensor parameters');
      }

      return c.parameter.factors[componentIndex];
    });
    return create(
      component.indices.map((i) => factor.roots[i]),
      parameters,
    );
  });

  return {
    order: components.reduce((order, c) => order * c.order, 1n),
    classes: productIndices(components.map((c) => c.classes.length)).map((tuple) => {
      const classes = tuple.map((j, i) => components[i].classes[j]);
      return {
        word: classes.flatMap((c) => [...c.word]),
        size: classes.reduce((s, c) => s * c.size, 1n),
        values: factor.characters.map((_, i) => classes.reduce((v, c) => v * c.values[i], 1n)),
      };
    }),
  };
}

/**
 * Induce principal-series characters from the actual A/D parabolic embedding.
 * Sum source class sizes times the two exact Weyl character values, then divide
 * by the parabolic Weyl order. Minimal class words transport the caller's root
 * frame, including D4 triality frames and both degenerate constituents. Only
 * conjugacy classes are enumerated; no Weyl-group elements or value tables are built.
 * Nonprincipal source/target slots remain zero for their separate relative Schur rule.
 */
export function evenSignedParabolicInduction(
  chain: readonly number[],
  factors: readonly WeylLeviFactor[],
  targets: readonly UnipotentCharacter<SymbolCharacterParameter>[],
): bigint[][] {
  return evenSignedCosetInduction(
    chain,
    factors.map(weylFactorClasses),
    Array.from({ length: chain.length }, (_, i) => i + 1),
    targets,
  );
}

/**
 * Principal almost-character induction by exact Weyl-coset class inner products.
 * Each source class carries a Weyl-subgroup word and its preferred-extension
 * values. Compose that word with the normalized ambient signed Frobenius,
 * retaining split D class parity and thus both degenerate constituents.
 * Return a source-row/target-column bigint matrix.
 * @throws Error if a class inner product is nonintegral.
 */
export function evenSignedCosetInduction(
  chain: readonly number[],
  data: readonly WeylClasses[],
  frobenius: readonly number[],
  targets: readonly UnipotentCharacter<SymbolCharacterParameter>[],
): bigint[][] {
  return signedCosetInnerProducts(chain, data, frobenius, targets.length, (cycle) =>
    targets.map((target) => {
      if (target.parameter.symbol.defect !== 0) {
        return 0n;
      }

      return evenSignedCharacterValue(symbolParameter(target.parameter), cycle);
    }),
  );
}

/**
 * Principal almost-character induction into the odd signed D coset. Preferred
 * B-character extensions occupy the principal almost-series slots; other slots
 * stay zero for the relative Schur rule. Indices follow twistedDCharacterBasis,
 * independently of the actual Harish-Chandra series used after Fourier.
 * Return a source-row/target-column bigint matrix in the supplied catalogs.
 * @throws Error if a class inner product is nonintegral.
 */
export function twistedDCosetInduction(
  chain: readonly number[],
  data: readonly WeylClasses[],
  frobenius: readonly number[],
  targets: readonly UnipotentCharacter<SymbolCharacterParameter>[],
): bigint[][] {
  const parameters = twistedDCharacterParameters(chain.length);
  const indices = twistedDCharacterBasis(chain.length).almostSeries[0];
  return signedCosetInnerProducts(chain, data, frobenius, targets.length, (cycle) => {
    const values = Array<bigint>(targets.length).fill(0n);

    for (const [i, index] of indices.entries()) {
      values[index] = signedCharacter(parameters[i], cycle.partitions);
    }

    return values;
  });
}

// Sum source class sizes against preferred source and target values. Both D
// ambient forms use the same exact inner product and integrality check.
function signedCosetInnerProducts(
  chain: readonly number[],
  data: readonly WeylClasses[],
  frobenius: readonly number[],
  targetCount: number,
  valuesAt: (cycle: EvenSignedParameter) => readonly bigint[],
): bigint[][] {
  const order = data.reduce((n, d) => n * d.order, 1n);
  const sources = productIndices(data.map((d) => d.classes[0].values.length));
  const scalar = sources.map(() => Array<bigint>(targetCount).fill(0n));

  for (const tuple of productIndices(data.map((d) => d.classes.length))) {
    const classes = tuple.map((j, i) => data[i].classes[j]);
    const word = classes.flatMap((c) => c.word.map((root) => chain.indexOf(root)));
    const image = evenSignedWordImage(chain.length, word).map(
      (value) => Math.sign(value) * frobenius[Math.abs(value) - 1],
    );
    const cycle = evenSignedImageClass(image);
    const size = classes.reduce((n, c) => n * c.size, 1n);
    const values = valuesAt(cycle);

    for (const [i, source] of sources.entries()) {
      const coefficient = source.reduce((n, j, k) => n * classes[k].values[j], size);

      if (coefficient === 0n) {
        continue;
      }

      for (const [j, value] of values.entries()) {
        scalar[i][j] += coefficient * value;
      }
    }
  }

  return scalar.map((row) =>
    row.map((value) => {
      if (value % order !== 0n) {
        throw new Error('Nonintegral orthogonal Weyl-coset multiplicity');
      }

      return value / order;
    }),
  );
}
