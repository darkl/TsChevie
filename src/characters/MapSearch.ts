import { resourceBound } from '../coxeter/Computation.js';
import { checkList, MapConflict } from './Axis.js';
import type {
  Charge,
  OrdinaryCharacterTable,
  OrdinaryMapChoice,
  OrdinaryMapLimits,
  OrdinaryMapSearchReport,
} from './Types.js';

/** One domain per source column. Replace sets on refinement so sibling nodes
 * can share unchanged domains. All indices come from the finite dense axes. */
export type Domains = ReadonlySet<number>[];

export interface PowerConstraint {
  readonly from: number;
  readonly to: number;
  readonly power: ReadonlyMap<number, bigint>;
}

/** Compile the commuting squares once per search. A prime map has the
 * same table on both axes. Fusion only needs target powers on columns
 * reachable from an initial domain. Unknown powers impose no equality. */
export function powerConstraints(
  source: OrdinaryCharacterTable,
  exponents: ReadonlySet<bigint>,
  charge: Charge,
  target?: { readonly table: OrdinaryCharacterTable; readonly columns: ReadonlySet<number> },
): readonly PowerConstraint[] {
  const constraints: PowerConstraint[] = [];
  for (const k of exponents) {
    charge(source.classCount + BigInt(target?.columns.size ?? 0));
    const power = new Map<number, bigint>();
    if (target !== undefined) {
      for (const j of target.columns) {
        const image = target.table.knownPower(j, k);
        if (image !== undefined) {
          power.set(j, image);
        }
      }
    }
    for (const c of source.columns()) {
      const from = Number(c.index);
      const to = source.knownPower(c.index, k);
      if (to !== undefined) {
        if (target === undefined) {
          power.set(from, to);
        }
        constraints.push({ from, to: Number(to), power });
      }
    }
  }
  return constraints;
}

/** Resolve all input labels up front. Repeated choices have set semantics. */
export function imageConstraints(
  source: OrdinaryCharacterTable,
  target: OrdinaryCharacterTable,
  partial: readonly OrdinaryMapChoice[] | undefined,
): readonly (readonly number[] | undefined)[] {
  if (partial === undefined) {
    return [];
  }
  checkList(partial, 'partial class images', source.classCount);
  return Array.from(partial, (choice) => {
    if (choice === undefined) {
      return undefined;
    }
    if (typeof choice !== 'object') {
      return [Number(target.column(choice).index)];
    }
    checkList(choice, 'allowed class images');
    const allowed = new Set(Array.from(choice, (d) => Number(target.column(d).index)));
    return [...allowed].sort((a, b) => a - b);
  });
}

/** Read a fixed image from a nonempty singleton domain. */
export function fixed(domain: ReadonlySet<number>): number {
  const first = domain.values().next();
  if (first.done === true || domain.size !== 1) {
    throw new Error('Expected a fixed class image');
  }
  return first.value;
}

/** Apply a necessary condition without changing native target order. */
export function refine(domains: Domains, i: number, accept: (j: number) => boolean): boolean {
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
    throw new MapConflict('No compatible target remains for this source class');
  }
  domains[i] = kept;
  return true;
}

/** For h^k in source class b, the two choices must satisfy f(b)=f(h)^k.
 * An unknown target power gives no reverse constraint. */
export function commute(
  domains: Domains,
  powers: readonly PowerConstraint[],
  charge: Charge,
): boolean {
  let changed = false;
  for (const { from, to, power } of powers) {
    charge(BigInt(domains[from].size + domains[to].size));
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

/** A limit suspends the entire traversal. An incompatible image only cuts one branch. */
class SearchLimit {
  readonly reason: NonNullable<OrdinaryMapSearchReport['limit']>;
  constructor(reason: NonNullable<OrdinaryMapSearchReport['limit']>) {
    this.reason = reason;
  }
}

/** Keep node count, retained maps and logical work independent of one another. */
class Budget {
  readonly #maxNodes: bigint;
  readonly #maxResults: bigint;
  readonly #maxWork: bigint;
  nodes = 0n;
  work = 0n;
  constructor(options: OrdinaryMapLimits) {
    this.#maxNodes = resourceBound(options.maxNodes, 10000n);
    this.#maxResults = resourceBound(options.maxResults, 128n);
    this.#maxWork = resourceBound(options.maxWork, 1000000n);
  }

  /** Check the caps only when there is another state to examine. */
  enter(count: number): void {
    if (BigInt(count) >= this.#maxResults) {
      throw new SearchLimit('maxResults');
    }
    if (this.nodes >= this.#maxNodes) {
      throw new SearchLimit('maxNodes');
    }
    this.nodes++;
  }

  /** Reserve a batch before scanning or allocating it. */
  spend(cost: bigint): void {
    if (cost > this.#maxWork - this.work) {
      throw new SearchLimit('maxWork');
    }
    this.work += cost;
  }
}

/** Domain-specific rules can remove impossible images and validate leaves.
 * The traversal owns branching, termination and accounting. */
export interface MapProblem<T> {
  readonly initial: Domains;
  /** Run one pass of necessary conditions. Return true if a domain shrank. */
  propagate(domains: Domains): boolean;
  /** Check the entire map or reject this leaf with MapConflict. */
  finish(images: readonly bigint[]): T;
}

/** Propagate to a fixed point before choosing the smallest undecided domain. */
function chooseBranch<T>(problem: MapProblem<T>, domains: Domains): number | undefined {
  while (problem.propagate(domains)) {
    // Every successful pass strictly decreases the number of allowed pairs.
  }
  let pivot: number | undefined;
  for (const [i, domain] of domains.entries()) {
    if (domain.size > 1 && (pivot === undefined || domain.size < domains[pivot].size)) {
      pivot = i;
    }
  }

  return pivot;
}

interface Branch {
  readonly parent: Domains;
  readonly pivot: number;
  readonly children: SetIterator<number>;
}

/** Iterative depth-first traversal. Siblings share their parent's sets
 * until refinement replaces a domain. Never form a Cartesian list of maps. */
function visit<T>(problem: MapProblem<T>, budget: Budget, results: T[]): void {
  let domains = problem.initial;
  const stack: Branch[] = [];
  for (;;) {
    try {
      const pivot = chooseBranch(problem, domains);
      if (pivot === undefined) {
        results.push(problem.finish(domains.map((d) => BigInt(fixed(d)))));
      } else {
        stack.push({ parent: domains, pivot, children: domains[pivot].values() });
      }
    } catch (error) {
      if (!(error instanceof MapConflict)) {
        throw error;
      }
    }
    for (;;) {
      const branch = stack.at(-1);
      if (branch === undefined) {
        return;
      }
      const next = branch.children.next();
      if (next.done === true) {
        stack.pop();
        continue;
      }
      budget.enter(results.length);
      budget.spend(BigInt(domains.length));
      domains = branch.parent.slice();
      domains[branch.pivot] = new Set([next.value]);
      break;
    }
  }
}

/** Search one finite map problem, preserving every verified leaf reached before a limit. */
export function searchClassMaps<T>(
  options: OrdinaryMapLimits,
  prepare: (charge: Charge) => MapProblem<T>,
  possible: boolean = true,
): OrdinaryMapSearchReport & { readonly results: readonly T[] } {
  const budget = new Budget(options);
  const results: T[] = [];
  let limit: OrdinaryMapSearchReport['limit'];
  try {
    if (possible) {
      budget.enter(0);
      const problem = prepare((cost) => budget.spend(cost));
      visit(problem, budget, results);
    }
  } catch (error) {
    if (error instanceof SearchLimit) {
      limit = error.reason;
    } else if (!(error instanceof MapConflict)) {
      throw error;
    }
  }
  return Object.freeze({
    results: Object.freeze(results),
    complete: limit === undefined,
    limit,
    nodes: budget.nodes,
    work: budget.work,
  });
}
