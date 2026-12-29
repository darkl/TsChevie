// Induction convention of MIT Chevie.jl src/Chars.jl:1859–1877.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { classFibers, inducedValue } from '../algebra/ClassSums.js';
import { CyclotomicNumber as C } from '../algebra/CyclotomicNumber.js';
import { checkCharacter, knownCharacters } from './ClassFunction.js';
import { classImages, MapConflict } from './Axis.js';
import { comparisonExponents, powerCandidate } from './Powers.js';
import { Table } from './Table.js';
import type {
  OrdinaryClassFunction,
  OrdinaryClassColumn,
  OrdinaryClassFusion,
  OrdinaryCharacterTable,
  OrdinaryTableIndex,
} from './Types.js';

/** A subgroup image preserves element order and embeds the centralizer. */
export function compatibleClass(c: OrdinaryClassColumn, d: OrdinaryClassColumn): boolean {
  return c.order === d.order && d.centralizer % c.centralizer === 0n;
}

/** Reject structural lookalikes before consulting their axes. */
export function checkTables(source: OrdinaryCharacterTable, target: OrdinaryCharacterTable): void {
  if (!(source instanceof Table) || !(target instanceof Table)) {
    throw new RangeError('Expected ordinary character tables');
  }
}

/** A supplied class inclusion with frozen fibers on the two named axes. */
export class Fusion implements OrdinaryClassFusion {
  readonly source: OrdinaryCharacterTable;
  readonly target: OrdinaryCharacterTable;
  readonly subgroupIndex: bigint;
  readonly images: readonly bigint[];
  readonly #fibers: ReadonlyMap<bigint, readonly bigint[]>;
  constructor(
    source: OrdinaryCharacterTable,
    target: OrdinaryCharacterTable,
    images: readonly OrdinaryTableIndex[],
    exponents?: ReadonlySet<bigint>,
  ) {
    checkTables(source, target);
    if (target.order % source.order !== 0n) {
      throw new MapConflict('The subgroup order must divide the target order');
    }
    if (source.order === target.order && source.classCount !== target.classCount) {
      throw new MapConflict('Equal group orders require a bijection of classes');
    }
    this.source = source;
    this.target = target;
    this.subgroupIndex = target.order / source.order;
    this.images = classImages(source, target, images);
    this.#fibers = classFibers(source.classCount, (j) => this.image(j));
    for (const c of source.columns()) {
      const d = target.column(this.image(c.index));
      if (!compatibleClass(c, d)) {
        throw new MapConflict('Fusion violates element orders or centralizer inclusion');
      }
    }
    for (const [i, fiber] of this.#fibers) {
      const total = fiber.reduce((n, j) => n + source.column(j).classSize, 0n);
      if (total > target.column(i).classSize) {
        throw new MapConflict('Fusion fiber exceeds the size of its target class');
      }
    }
    for (const k of exponents ?? comparisonExponents(source, target)) {
      this.#checkPower(k);
    }
    for (const row of target.rows()) {
      checkCharacter(this.restrict(target.character(row.index)), 'Restriction');
    }
    // With a full target axis, Frobenius reciprocity has already checked
    // every induced coordinate. Otherwise test the residual norm as well.
    if (!target.isComplete) {
      for (const row of knownCharacters(source)) {
        checkCharacter(this.induce(row), 'Induction');
      }
    }
    Object.freeze(this);
  }
  /** All source classes over d force the same d^k. If the source power is
   * unknown, the required target fiber must contain a possible power class. */
  #checkPower(k: bigint): void {
    for (const [d, fiber] of this.#fibers) {
      let required = this.target.knownPower(d, k);
      const pending: OrdinaryClassColumn[] = [];
      for (const i of fiber) {
        const p = this.source.knownPower(i, k);
        if (p === undefined) {
          pending.push(this.source.column(i));
          continue;
        }
        const j = this.image(p);
        if (required === undefined) {
          if (!powerCandidate(this.target, this.target.column(d), this.target.column(j), k)) {
            throw new MapConflict('Fusion forces an impossible target power');
          }
          required = j;
        } else if (required !== j) {
          throw new MapConflict('Fusion does not commute with a class power');
        }
      }
      if (required !== undefined) {
        const candidates = this.preimages(required);
        for (const c of pending) {
          if (!candidates.some((i) => powerCandidate(this.source, c, this.source.column(i), k))) {
            throw new MapConflict('No possible source power in the required fiber');
          }
        }
      }
    }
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
