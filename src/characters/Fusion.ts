// Induction convention of MIT Chevie.jl src/Chars.jl:1859–1877.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { classFibers, inducedValue } from '../algebra/ClassSums.js';
import { CyclotomicNumber as C } from '../algebra/CyclotomicNumber.js';
import { classImages } from './Axis.js';
import { Table } from './Table.js';
import type {
  OrdinaryClassFunction,
  OrdinaryClassFusion,
  OrdinaryCharacterTable,
  OrdinaryTableIndex,
} from './Types.js';

/** Multiplicities of genuine restrictions are nonnegative integers. */
function multiplicity(value: C): bigint {
  if (
    !value.isRational ||
    value.toRational().denominator !== 1n ||
    value.toRational().numerator < 0n
  ) {
    throw new RangeError('Restriction requires nonnegative integral multiplicities');
  }
  return value.toBigInt();
}

/** Use every available row and the known trivial character. If the subgroup
 * axis is partial, the unaccounted degree must support the residual norm. */
function checkRestriction(value: OrdinaryClassFunction): void {
  let degree = value.degree.toBigInt(),
    norm = multiplicity(value.scalarProduct(value));
  let seenTrivial = false;
  for (const c of value.coefficients()) {
    const m = multiplicity(c.multiplicity);
    norm -= m * m;
    degree -= m * c.degree;
    if (c.degree === 1n && value.table.character(c.index).values.every((x) => x.equals(1))) {
      seenTrivial = true;
    }
  }
  if (!seenTrivial && !value.table.isComplete) {
    const m = multiplicity(value.scalarProduct(value.table.constant(1)));
    norm -= m * m;
    degree -= m;
  }
  if (degree < 0n || norm < 0n || norm > degree * degree || (norm === 0n) !== (degree === 0n)) {
    throw new RangeError('Restriction has inconsistent residual degree and norm');
  }
}

/** A supplied class inclusion with frozen fibers on the two named axes. */
class Fusion implements OrdinaryClassFusion {
  readonly source: OrdinaryCharacterTable;
  readonly target: OrdinaryCharacterTable;
  readonly subgroupIndex: bigint;
  readonly images: readonly bigint[];
  readonly #fibers: ReadonlyMap<bigint, readonly bigint[]>;
  constructor(
    source: OrdinaryCharacterTable,
    target: OrdinaryCharacterTable,
    images: readonly OrdinaryTableIndex[],
  ) {
    if (
      !(source instanceof Table) ||
      !(target instanceof Table) ||
      target.order % source.order !== 0n
    ) {
      throw new RangeError('Expected ordinary tables with subgroup order dividing target order');
    }
    this.source = source;
    this.target = target;
    this.subgroupIndex = target.order / source.order;
    this.images = classImages(source, target, images);
    this.#fibers = classFibers(source.classCount, (j) => this.image(j));
    const exponents = new Set([...source.powerExponents, ...target.powerExponents, -1n]);
    for (const c of source.columns()) {
      const d = target.column(this.image(c.index));
      if (c.order !== d.order || d.centralizer % c.centralizer !== 0n) {
        throw new RangeError('Fusion violates element orders or centralizer inclusion');
      }
      for (const k of exponents) {
        const i = source.knownPower(c.index, k),
          j = target.knownPower(d.index, k);
        if (i !== undefined && j !== undefined && this.image(i) !== j) {
          throw new RangeError('Fusion does not commute with a known class power');
        }
      }
    }
    for (const [i, fiber] of this.#fibers) {
      const total = fiber.reduce((n, j) => n + source.column(j).classSize, 0n);
      if (total > target.column(i).classSize) {
        throw new RangeError('Fusion fiber exceeds the size of its target class');
      }
    }
    for (const row of target.rows()) {
      checkRestriction(this.restrict(target.character(row.index)));
    }
    Object.freeze(this);
  }
  image(sourceClass: OrdinaryTableIndex): bigint {
    return this.images[Number(this.source.column(sourceClass).index)];
  }
  preimages(targetClass: OrdinaryTableIndex): readonly bigint[] {
    return this.#fibers.get(this.target.column(targetClass).index) ?? Object.freeze([]);
  }
  restrict(value: OrdinaryClassFunction): OrdinaryClassFunction {
    if (value.table !== this.target) {
      throw new RangeError('Restriction requires a function on the fusion target');
    }
    return this.source.classFunction(this.images.map((j) => value.value(j)));
  }
  induce(value: OrdinaryClassFunction): OrdinaryClassFunction {
    if (value.table !== this.source) {
      throw new RangeError('Induction requires a function on the fusion source');
    }
    return this.target.classFunction(
      Array.from(this.target.columns(), (c) =>
        inducedValue(
          this.preimages(c.index),
          (j) => value.value(j),
          (j) => this.source.column(j).centralizer,
          c.centralizer,
          C.of(0),
        ),
      ),
    );
  }
  inductionCoefficient(sourceRow: OrdinaryTableIndex, targetRow: OrdinaryTableIndex): bigint {
    return this.restrict(this.target.character(targetRow)).multiplicity(sourceRow).toBigInt();
  }
}

/** Supply one target class label or index per source column in a subgroup
 * inclusion. Validate class sizes, centralizers, orders, available powers and
 * ordinary branching on the supplied rows without enumerating group elements.
 * These necessary checks do not certify that an embedding exists.
 * @throws RangeError for inconsistent subgroup data or incompatible axes. */
export function ordinaryClassFusion(
  source: OrdinaryCharacterTable,
  target: OrdinaryCharacterTable,
  images: readonly OrdinaryTableIndex[],
): OrdinaryClassFusion {
  return new Fusion(source, target, images);
}
