import type { CyclotomicNumber } from '../algebra/CyclotomicNumber.js';
import { MapConflict } from './Axis.js';
import { compatibleClass, checkTables, Fusion } from './Fusion.js';
import { comparisonExponents } from './Powers.js';
import {
  classesByOrder,
  commute,
  fixed,
  imageConstraints,
  refine,
  searchClassMaps,
  type Charge,
  type Domains,
  type MapProblem,
  type PowerConstraint,
} from './MapSearch.js';
import type {
  OrdinaryCharacterTable,
  OrdinaryClassColumn,
  OrdinaryClassFusion,
  OrdinaryFusionSearchOptions,
  OrdinaryFusionSearchResult,
} from './Types.js';

type Linear = readonly CyclotomicNumber[];

/** Charge class terms for a complete validation, including one potential
 * trivial row, norms and the extra induction checks on partial target data. */
function finalCost(
  source: OrdinaryCharacterTable,
  target: OrdinaryCharacterTable,
  powers: bigint,
): bigint {
  const h = source.classCount,
    g = target.classCount;
  const r = source.rowCount,
    s = target.rowCount;
  let total = h * (powers + 1n) + h * s * (r + 2n);
  if (!target.isComplete) {
    total += (r + 1n) * (h + g * (s + 3n));
  }
  return total;
}

/** Extract degree-one rows once, independently of row labels. */
function linearRows(table: OrdinaryCharacterTable): Linear[] {
  const rows: Linear[] = [];
  for (const row of table.rows()) {
    if (row.degree === 1n) {
      rows.push(table.character(row.index).values);
    }
  }
  return rows;
}

/** Shared data and propagation for a fixed pair of ordinary tables. */
class FusionDomains implements MapProblem<OrdinaryClassFusion> {
  readonly #h: OrdinaryCharacterTable;
  readonly #g: OrdinaryCharacterTable;
  readonly #cost: bigint;
  readonly initial: Domains;
  readonly exponents: ReadonlySet<bigint>;
  readonly #source: readonly OrdinaryClassColumn[];
  readonly #target: readonly OrdinaryClassColumn[];
  readonly #powers: PowerConstraint[] = [];
  readonly #linearSource: readonly Linear[];
  readonly #linearTarget: readonly Linear[];
  readonly #charge: Charge;

  constructor(
    source: OrdinaryCharacterTable,
    target: OrdinaryCharacterTable,
    allowed: readonly (readonly number[] | undefined)[],
    charge: Charge,
  ) {
    this.#h = source;
    this.#g = target;
    this.#charge = charge;
    charge(source.classCount + target.classCount);
    this.#source = [...source.columns()];
    this.#target = [...target.columns()];
    const byOrder = classesByOrder(this.#target);
    const relevant = new Set<number>();
    this.initial = this.#source.map((c, i) => {
      const choices = allowed[i] ?? byOrder.get(c.order) ?? [];
      const domain = new Set<number>();
      charge(BigInt(choices.length));
      for (const j of choices) {
        const d = this.#target[j];
        if (
          compatibleClass(c, d) &&
          c.classSize <= d.classSize &&
          (source.order !== target.order || c.classSize === d.classSize)
        ) {
          domain.add(j);
          relevant.add(j);
        }
      }
      if (domain.size === 0) {
        throw new MapConflict('No target has compatible order, centralizer and size');
      }
      return domain;
    });
    this.exponents = comparisonExponents(source, target, charge);
    this.#cost = finalCost(source, target, BigInt(this.exponents.size));
    for (const k of this.exponents) {
      charge(source.classCount + BigInt(relevant.size));
      const power = new Map<number, bigint>();
      for (const j of relevant) {
        const image = target.knownPower(j, k);
        if (image !== undefined) {
          power.set(j, image);
        }
      }
      for (const [from, c] of this.#source.entries()) {
        const to = source.knownPower(c.index, k);
        if (to !== undefined) {
          this.#powers.push({ from, to: Number(to), power });
        }
      }
    }
    if (source.isComplete) {
      this.#linearSource = linearRows(source);
      this.#linearTarget = linearRows(target);
    } else {
      this.#linearSource = [];
      this.#linearTarget = [];
    }
  }

  /** Each fixed fiber consumes its source class sizes from the target class. */
  #capacity(domains: Domains): boolean {
    this.#charge(BigInt(this.#source.length + this.#target.length));
    const room = this.#target.map((d) => d.classSize);
    for (const [i, domain] of domains.entries()) {
      if (domain.size === 1) {
        const j = fixed(domain);
        room[j] -= this.#source[i].classSize;
        if (room[j] < 0n) {
          throw new MapConflict('The fixed fiber exceeds its target class size');
        }
      }
    }
    let changed = false;
    for (const [i, domain] of domains.entries()) {
      if (domain.size > 1) {
        this.#charge(BigInt(domain.size));
        if (refine(domains, i, (j) => room[j] >= this.#source[i].classSize)) {
          changed = true;
        }
      }
    }
    return changed;
  }

  /** A linear target row restricts to one linear source row. Use this
   * disjunction only if the source axis is complete. */
  #linear(domains: Domains): boolean {
    let changed = false;
    for (const chi of this.#linearTarget) {
      this.#charge(BigInt(domains.length) * BigInt(this.#linearSource.length));
      const restrictions = this.#linearSource.filter((phi) =>
        domains.every((domain, i) => domain.size > 1 || phi[i].equals(chi[fixed(domain)])),
      );
      if (restrictions.length === 0) {
        throw new MapConflict('A linear restriction has no possible constituent');
      }
      for (const [i, domain] of domains.entries()) {
        if (domain.size > 1) {
          this.#charge(BigInt(domain.size) * BigInt(restrictions.length));
          if (refine(domains, i, (j) => restrictions.some((phi) => phi[i].equals(chi[j])))) {
            changed = true;
          }
        }
      }
    }
    return changed;
  }

  /** Apply fiber, power and linear-character constraints in native order. */
  propagate(domains: Domains): boolean {
    const capacity = this.#capacity(domains);
    const powers = commute(domains, this.#powers, this.#charge);
    return this.#linear(domains) || capacity || powers;
  }

  /** Validate branching with the same checks as an explicit map. */
  finish(images: readonly bigint[]): OrdinaryClassFusion {
    this.#charge(this.#cost);
    return new Fusion(this.#h, this.#g, images, this.exponents);
  }
}

/** Find compatible subgroup class maps on two supplied ordinary tables.
 * Each map passes the checks of ordinaryClassFusion, including exact branching.
 * A complete search exhausts the specified table constraints only. It cannot
 * certify an embedding, identify a group or reconstruct missing characters.
 * @throws RangeError for invalid tables, bounds, partial labels or axis lengths. */
export function possibleOrdinaryClassFusions(
  source: OrdinaryCharacterTable,
  target: OrdinaryCharacterTable,
  options: OrdinaryFusionSearchOptions = {},
): OrdinaryFusionSearchResult {
  checkTables(source, target);

  const partial = imageConstraints(source, target, options.partial);
  const possible =
    target.order % source.order === 0n &&
    (source.order !== target.order || source.classCount === target.classCount);
  const { results, ...report } = searchClassMaps<OrdinaryClassFusion>(
    options,
    (charge) => new FusionDomains(source, target, partial, charge),
    possible,
  );
  return Object.freeze({ ...report, fusions: results });
}
