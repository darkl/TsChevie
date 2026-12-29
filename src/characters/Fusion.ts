// Induction convention of MIT Chevie.jl src/Chars.jl:1859–1877.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { classFibers, inducedValue } from '../algebra/ClassSums.js';
import { CyclotomicNumber as C } from '../algebra/CyclotomicNumber.js';
import { classImages } from './Axis.js';
import { powerCandidate } from './Powers.js';
import { Table } from './Table.js';
import type {
  OrdinaryClassFunction,
  OrdinaryClassColumn,
  OrdinaryClassFusion,
  OrdinaryCharacterTable,
  OrdinaryTableIndex,
} from './Types.js';

/** Mathematical rejection of one map. Search must propagate unrelated input
 * or arithmetic errors instead of treating them as an impossible embedding. */
export class FusionConflict extends RangeError {}

/** A subgroup image preserves element order and embeds the centralizer. */
export function compatibleClass(c: OrdinaryClassColumn, d: OrdinaryClassColumn): boolean {
  return c.order === d.order && d.centralizer % c.centralizer === 0n;
}

/** Include inversion even when neither table supplies an explicit power list. */
export function fusionExponents(
  source: OrdinaryCharacterTable,
  target: OrdinaryCharacterTable,
): ReadonlySet<bigint> {
  return new Set([...source.powerExponents, ...target.powerExponents, -1n]);
}

/** Reject structural lookalikes before consulting their axes. */
export function checkTables(source: OrdinaryCharacterTable, target: OrdinaryCharacterTable): void {
  if (!(source instanceof Table) || !(target instanceof Table)) {
    throw new RangeError('Expected ordinary character tables');
  }
}

type Operation = 'Restriction' | 'Induction';

/** Multiplicities of genuine characters are nonnegative integers. */
function multiplicity(value: C, operation: Operation): bigint {
  if (
    !value.isRational ||
    value.toRational().denominator !== 1n ||
    value.toRational().numerator < 0n
  ) {
    throw new FusionConflict(operation + ' requires nonnegative integral multiplicities');
  }
  return value.toBigInt();
}

/** Include the trivial character even if its row is missing. */
function* knownCharacters(
  table: OrdinaryCharacterTable,
): Generator<OrdinaryClassFunction, void, undefined> {
  let haveTrivial = table.isComplete;
  for (const row of table.rows()) {
    const f = table.character(row.index);
    if (row.degree === 1n && f.values.every((x) => x.equals(1))) {
      haveTrivial = true;
    }
    yield f;
  }
  if (!haveTrivial) {
    yield table.constant(1);
  }
}

/** A residual sum of unknown irreducibles of degree D has integral norm
 * between 1 and D² if D is positive, and zero norm exactly when D is zero. */
function checkCharacter(value: OrdinaryClassFunction, operation: Operation): void {
  let degree = value.degree.toBigInt(),
    norm = multiplicity(value.scalarProduct(value), operation);
  for (const row of knownCharacters(value.table)) {
    const m = multiplicity(value.scalarProduct(row), operation);
    norm -= m * m;
    degree -= m * row.degree.toBigInt();
  }
  if (degree < 0n || norm < 0n || norm > degree * degree || (norm === 0n) !== (degree === 0n)) {
    throw new FusionConflict(operation + ' has inconsistent residual degree and norm');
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
    checkTables(source, target);
    if (target.order % source.order !== 0n) {
      throw new FusionConflict('The subgroup order must divide the target order');
    }
    if (source.order === target.order && source.classCount !== target.classCount) {
      throw new FusionConflict('Equal group orders require a bijection of classes');
    }
    this.source = source;
    this.target = target;
    this.subgroupIndex = target.order / source.order;
    this.images = classImages(source, target, images);
    this.#fibers = classFibers(source.classCount, (j) => this.image(j));
    for (const c of source.columns()) {
      const d = target.column(this.image(c.index));
      if (!compatibleClass(c, d)) {
        throw new FusionConflict('Fusion violates element orders or centralizer inclusion');
      }
    }
    for (const [i, fiber] of this.#fibers) {
      const total = fiber.reduce((n, j) => n + source.column(j).classSize, 0n);
      if (total > target.column(i).classSize) {
        throw new FusionConflict('Fusion fiber exceeds the size of its target class');
      }
    }
    for (const k of fusionExponents(source, target)) {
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
            throw new FusionConflict('Fusion forces an impossible target power');
          }
          required = j;
        } else if (required !== j) {
          throw new FusionConflict('Fusion does not commute with a class power');
        }
      }
      if (required !== undefined) {
        const candidates = this.preimages(required);
        for (const c of pending) {
          if (!candidates.some((i) => powerCandidate(this.source, c, this.source.column(i), k))) {
            throw new FusionConflict('No possible source power in the required fiber');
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
