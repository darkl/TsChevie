// Preferred coset induction follows MIT Chevie.jl src/Chars.jl, induction_table.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { Rational, integer } from '../../../algebra/Rational.js';
import { equalMatrices, multiply } from '../../../algebra/Matrix.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import { composePermutation, inversePermutation } from '../../../coxeter/WeylEnumeration.js';
import { rootRowPermutation } from '../../../rootdata/RootActions.js';
import { embeddedTwistingRoots } from '../../../rootdata/twistings/Selection.js';
import { wordMatrix } from '../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import type { WeylTableIndex } from '../Types.js';
import type { WeylCosetTable } from '../cosets/tables/Types.js';
import { EmbeddedFusion } from './ClassFusion.js';
import { ClassTransport } from './ClassMap.js';
import { fusionEmbedding, type FusionEmbedding } from './Embedding.js';
import type { WeylClassFusion, WeylFusionOptions } from './Types.js';
import type { WeylCosetFusion } from './CosetTypes.js';

/** Recover the normalized offset on target roots, then verify it on the entire
 * character lattice. In particular a central twist cannot disappear at rank zero. */
function basedOffset(source: WeylCosetTable, target: WeylCosetTable): Word {
  const psi = source.characters.coset,
    phi = target.characters.coset;
  let word: Word;
  try {
    const p = rootRowPermutation(
        phi.W.roots,
        psi.F,
        'The source Frobenius leaves the target roots',
      ),
      quotient = composePermutation(p, inversePermutation(phi.phi));
    word = Object.freeze(target.characters.ordinary.group.permtoword(quotient));
  } catch (cause) {
    throw new RangeError('The source Frobenius is outside the target Weyl coset', { cause });
  }
  if (!equalMatrices(multiply(wordMatrix(phi.W, word), phi.F), psi.F)) {
    throw new RangeError(
      'Frobenius actions disagree on the full lattice including central directions',
    );
  }
  return word;
}
class CosetInclusion extends ClassTransport<WeylCosetTable> implements WeylCosetFusion {
  readonly embedding: WeylClassFusion;
  readonly twistWord: Word;
  constructor(source: WeylCosetTable, target: WeylCosetTable, data: FusionEmbedding, twist: Word) {
    super(source, target, data.generatorImages, 1n, data.inverseGenerators, twist);
    this.embedding = new EmbeddedFusion(
      source.characters.ordinary,
      target.characters.ordinary,
      data,
    );
    this.twistWord = twist;
    Object.freeze(this);
  }
  restrictionValue(targetRow: WeylTableIndex, sourceClass: WeylTableIndex): bigint {
    return this.target.value(targetRow, this.image(sourceClass));
  }
  inductionValue(
    sourceRow: WeylTableIndex,
    targetClass: WeylTableIndex,
    options: WeylFusionOptions = {},
  ): bigint {
    const row = this.source.row(sourceRow).index;
    return this.pushForward(
      (i) => new Rational(this.source.value(row, i)),
      targetClass,
      options,
    ).toBigInt();
  }
  async power(exponent: number | bigint): Promise<WeylCosetFusion> {
    const k = integer(exponent);
    const [source, target] = await Promise.all([
      this.source.powerTarget(k),
      this.target.powerTarget(k),
    ]);
    if (source === this.source && target === this.target) {
      return this;
    }
    return cosetFusion(source, target);
  }
}

/** Certify paired roots in their original source order before resolving the coset. */
export function cosetFusion(source: WeylCosetTable, target: WeylCosetTable): WeylCosetFusion {
  const roots = embeddedTwistingRoots(target.characters.coset.W, source.characters.coset.W),
    data = fusionEmbedding(
      source.characters.ordinary.group,
      target.characters.ordinary.group,
      roots,
    );
  return new CosetInclusion(source, target, data, basedOffset(source, target));
}
