// Rational forms follow Chevie.jl src/Cosets.jl, twistings/twisting_elements.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { lcm } from '../../algebra/Rational.js';
import { Coxeter, type Permutation, type Word } from '../../coxeter/Coxeter.js';
import { composePermutation, permutationOrder } from '../../coxeter/WeylEnumeration.js';
import { checkedWord } from '../../coxeter/Words.js';
import { resourceBound } from '../../hecke/characters/products/TableIndex.js';
import { normalizerConstruction } from '../../hecke/weyl/normalizers/Construction.js';
import { NormalizerWork } from '../../hecke/weyl/normalizers/PermutationWork.js';
import { weylCosetTable } from '../../hecke/weyl/cosets/Factory.js';
import type { RootDatumCoset } from '../RootDatumCoset.js';
import { rootSubsystem } from '../RootSubsystem.js';
import { preservePositiveBase } from '../semisimple/geometric/SemisimpleWeyl.js';
import { TwistingsCatalog, type TwistingCatalogData } from './Catalog.js';
import { relativeTwistedClasses } from './Quotient.js';
import type { RationalTwistings, RationalTwistingsOptions } from './Types.js';

/** Shared source and native axes, loaded only after an explicit catalog request. */
export async function constructTwistings(
  parent: RootDatumCoset,
  selected: readonly number[],
  options: RationalTwistingsOptions,
): Promise<RationalTwistings> {
  const subsystem = rootSubsystem(parent.W, selected),
    maximum = resourceBound(options.maximumQuotientElements, 10000n),
    work = new NormalizerWork(options, 'Rational twistings'),
    W = new Coxeter(parent.W.cartan),
    generators = Object.freeze(W.rank.map((s) => Object.freeze([s])));
  let supplied: Word | undefined;
  if (options.transporter !== undefined) {
    supplied = checkedWord(options.transporter, W.rank.length, 'Twisting transporter');
  }
  const embedding = {
    parent,
    generatingRoots: selected,
    simpleRootIndices: subsystem.simpleRootIndices,
    rootInclusion: subsystem.rootInclusion,
    subgroupOrder: subsystem.W.orderBigInt,
  };
  if (subsystem.rootInclusion.length === 0) {
    const table = await weylCosetTable(parent);
    return new TwistingsCatalog({
      ...embedding,
      normalizerOrder: table.groupOrder,
      quotientOrder: table.groupOrder,
      quotientGenerators: generators,
      isParabolic: true,
      size: table.size,
      convention: 'ambient-native-coset',
      transporter: Object.freeze([]),
      computation: Object.freeze({ ...work.snapshot(), quotientElements: 0 }),
      column: (index) => {
        const c = table.column(index);
        return Object.freeze({
          ...c,
          parameter: Object.freeze({ kind: 'ambient', parameter: c.parameter }),
        });
      },
      locate: (word) => table.classOf(word),
      locateParameter: (p) => {
        if (p.kind !== 'ambient') {
          throw new RangeError('Native torus axes require an ambient coset parameter');
        }
        return table.classIndex(p.parameter);
      },
    });
  }
  const included = new Set(subsystem.rootInclusion),
    inversePhi = work.inverse(parent.phi);
  // Use precisely the same H-left descent for the chosen transporter
  // and later class recognition, including nontrivial connected factors.
  function basedPart(p: Permutation): Permutation {
    const alpha = composePermutation(p, parent.phi);
    if (!subsystem.rootInclusion.every((r) => included.has(alpha[r]))) {
      throw new RangeError('wF must normalize the selected reflection subsystem');
    }
    const positive = preservePositiveBase(W.datum, subsystem.simpleRootIndices, alpha);
    if (
      !subsystem.simpleRootIndices.every((r) => subsystem.simpleRootIndices.includes(positive[r]))
    ) {
      throw new Error('A normalized twisting transporter lost its positive simple base');
    }
    return composePermutation(positive, inversePhi);
  }
  let action: { readonly phi: Permutation; readonly inversePhi: Permutation } | undefined;
  if (supplied === undefined) {
    action = { phi: parent.phi, inversePhi };
  }
  const normalizer = normalizerConstruction(W, subsystem.rootInclusion, work, action);
  let candidate = normalizer.transporter;
  if (supplied !== undefined) {
    candidate = W.wordtoperm(supplied);
  }
  let relative: ReturnType<typeof relativeTwistedClasses> | undefined,
    transporter: Word | undefined;
  if (candidate !== undefined) {
    work.take(2 * parent.phi.length);
    const t = basedPart(candidate);
    transporter = Object.freeze(W.permtoword(t));
    relative = relativeTwistedClasses(
      W,
      normalizer.generators,
      normalizer.quotientOrder,
      t,
      parent.phi,
      maximum,
      work,
    );
  }
  const classes = relative?.classes ?? [],
    data: TwistingCatalogData = {
      ...embedding,
      normalizerOrder: subsystem.W.orderBigInt * normalizer.quotientOrder,
      quotientOrder: normalizer.quotientOrder,
      quotientGenerators: normalizer.generators,
      isParabolic: normalizer.isParabolic,
      size: BigInt(classes.length),
      convention: 'normalizer-shortlex',
      transporter,
      computation: Object.freeze({
        ...work.snapshot(),
        quotientElements: relative?.elements ?? 0,
      }),
      column: (index) => {
        const c = classes[Number(index)],
          alpha = composePermutation(W.wordtoperm(c.word), parent.phi);
        return Object.freeze({
          ...c,
          label: c.word.join('.') || '1',
          parameter: Object.freeze({ kind: 'normalizer', word: c.word }),
          order: lcm(permutationOrder(alpha), parent.orderBigInt),
        });
      },
      locate: (word: Word): bigint => {
        const wordPart = basedPart(W.wordtoperm(checkedWord(word, W.rank.length, 'Twisting word')));
        if (relative === undefined) {
          throw new RangeError('This reflection subsystem has no rational forms');
        }
        return relative.classOf(wordPart);
      },
      locateParameter: (p) => {
        if (p.kind !== 'normalizer') {
          throw new RangeError('Relative twistings require a normalizer word parameter');
        }
        return data.locate(p.word);
      },
    };
  return new TwistingsCatalog(data);
}
