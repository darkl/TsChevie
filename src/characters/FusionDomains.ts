import type { CyclotomicNumber } from '../algebra/CyclotomicNumber.js';
import { checkList } from './Axis.js';
import { compatibleClass, FusionConflict } from './Fusion.js';
import { fusionExponents } from './Powers.js';
import type { OrdinaryCharacterTable, OrdinaryClassColumn, OrdinaryFusionChoice } from './Types.js';

/** One domain per source column. Replace sets on refinement so sibling nodes
 * can share unchanged domains. All indices come from the finite dense axes. */
export type Domains = ReadonlySet<number>[];
type Linear = readonly CyclotomicNumber[];
type Charge = (cost: bigint) => void;

interface PowerConstraint {
  readonly from: number;
  readonly to: number;
  readonly power: ReadonlyMap<number, bigint>;
}

/** Resolve all input labels up front. Repeated choices have set semantics. */
export function imageConstraints(
  source: OrdinaryCharacterTable,
  target: OrdinaryCharacterTable,
  partial: readonly OrdinaryFusionChoice[] | undefined,
): readonly (readonly number[] | undefined)[] {
  if (partial === undefined) {
    return [];
  }
  checkList(partial, 'partial fusion images', source.classCount);
  return Array.from(partial, (choice) => {
    if (choice === undefined) {
      return undefined;
    }
    if (typeof choice !== 'object') {
      return [Number(target.column(choice).index)];
    }
    checkList(choice, 'allowed fusion images');
    const allowed = new Set(Array.from(choice, (d) => Number(target.column(d).index)));
    return [...allowed].sort((a, b) => a - b);
  });
}

/** Read a fixed image from a nonempty singleton domain. */
export function fixed(domain: ReadonlySet<number>): number {
  const first = domain.values().next();
  if (first.done === true || domain.size !== 1) {
    throw new Error('Expected a fixed fusion image');
  }
  return first.value;
}

/** Apply a necessary condition without changing native target order. */
function refine(domains: Domains, i: number, accept: (j: number) => boolean): boolean {
  const current = domains[i];
  let kept: Set<number> | undefined;
  for (const j of current) {
    if (!accept(j)) {
      kept ??= new Set(current);
      kept.delete(j);
    }
  }
  if (kept === undefined) {
    return false;
  }
  if (kept.size === 0) {
    throw new FusionConflict('No compatible target remains for this source class');
  }
  domains[i] = kept;
  return true;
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
export class FusionDomains {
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
    this.#charge = charge;
    charge(source.classCount + target.classCount);
    this.#source = [...source.columns()];
    this.#target = [...target.columns()];
    const byOrder = new Map<bigint, number[]>();
    for (const [j, d] of this.#target.entries()) {
      const bucket = byOrder.get(d.order) ?? [];
      bucket.push(j);
      byOrder.set(d.order, bucket);
    }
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
        throw new FusionConflict('No target has compatible order, centralizer and size');
      }
      return domain;
    });
    this.exponents = fusionExponents(source, target, charge);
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
          throw new FusionConflict('The fixed fiber exceeds its target class size');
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

  /** For h^k in source class b, the two choices must satisfy f(b)=f(h)^k.
   * An unknown target power gives no reverse constraint. */
  #commute(domains: Domains): boolean {
    let changed = false;
    for (const { from, to, power } of this.#powers) {
      this.#charge(BigInt(domains[from].size + domains[to].size));
      const support = new Set<number>();
      let unknown = false;
      if (
        refine(domains, from, (j) => {
          const image = power.get(j);
          if (image === undefined) {
            unknown = true;
            return true;
          }
          const k = Number(image);
          support.add(k);
          if (from === to) {
            return j === k;
          }
          return domains[to].has(k);
        })
      ) {
        changed = true;
      }
      if (!unknown && from !== to && refine(domains, to, (j) => support.has(j))) {
        changed = true;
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
        throw new FusionConflict('A linear restriction has no possible constituent');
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

  /** Reach a fixed point and select the smallest undecided domain. */
  pivot(domains: Domains): number | undefined {
    let changed = true;
    while (changed) {
      const capacity = this.#capacity(domains);
      const powers = this.#commute(domains);
      changed = this.#linear(domains) || capacity || powers;
    }
    let pivot: number | undefined;
    for (const [i, domain] of domains.entries()) {
      if (domain.size > 1 && (pivot === undefined || domain.size < domains[pivot].size)) {
        pivot = i;
      }
    }
    return pivot;
  }
}
