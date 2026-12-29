import { resourceBound } from '../coxeter/Computation.js';
import { checkTables, FusionConflict, ordinaryClassFusion } from './Fusion.js';
import { fixed, FusionDomains, imageConstraints, type Domains } from './FusionDomains.js';
import type {
  OrdinaryCharacterTable,
  OrdinaryClassFusion,
  OrdinaryFusionSearchOptions,
  OrdinaryFusionSearchResult,
} from './Types.js';

/** A limit suspends the entire traversal. An incompatible image only cuts one branch. */
class SearchLimit {
  readonly reason: NonNullable<OrdinaryFusionSearchResult['limit']>;
  constructor(reason: NonNullable<OrdinaryFusionSearchResult['limit']>) {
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
  constructor(options: OrdinaryFusionSearchOptions) {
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

/** Charge class terms for a complete validation, including one potential
 * trivial row, norms and the extra induction checks on partial target data. */
function finalCost(source: OrdinaryCharacterTable, target: OrdinaryCharacterTable): bigint {
  const h = source.classCount,
    g = target.classCount;
  const r = source.rowCount,
    s = target.rowCount;
  const powers = BigInt(source.powerExponents.length + target.powerExponents.length + 1);
  let total = h * (powers + 1n) + h * s * (r + 2n);
  if (!target.isComplete) {
    total += (r + 1n) * (h + g * (s + 3n));
  }
  return total;
}

interface Branch {
  readonly parent: Domains;
  readonly pivot: number;
  readonly children: SetIterator<number>;
}

/** Iterative depth-first traversal. Siblings share their parent's sets
 * until refinement replaces a domain. Never form a Cartesian list of maps. */
function visit(
  source: OrdinaryCharacterTable,
  target: OrdinaryCharacterTable,
  options: OrdinaryFusionSearchOptions,
  budget: Budget,
  fusions: OrdinaryClassFusion[],
): void {
  const partial = imageConstraints(source, target, options.partial);
  if (
    target.order % source.order !== 0n ||
    (source.order === target.order && source.classCount !== target.classCount)
  ) {
    return;
  }
  budget.enter(0);
  const constraints = new FusionDomains(source, target, partial, (cost) => budget.spend(cost));
  const cost = finalCost(source, target);
  let domains = constraints.initial;
  const stack: Branch[] = [];
  for (;;) {
    try {
      const pivot = constraints.pivot(domains);
      if (pivot === undefined) {
        budget.spend(cost);
        fusions.push(ordinaryClassFusion(source, target, domains.map(fixed)));
      } else {
        stack.push({ parent: domains, pivot, children: domains[pivot].values() });
      }
    } catch (error) {
      if (!(error instanceof FusionConflict)) {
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
      budget.enter(fusions.length);
      budget.spend(source.classCount);
      domains = branch.parent.slice();
      domains[branch.pivot] = new Set([next.value]);
      break;
    }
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
  const budget = new Budget(options);
  const fusions: OrdinaryClassFusion[] = [];
  let limit: OrdinaryFusionSearchResult['limit'];
  try {
    visit(source, target, options, budget, fusions);
  } catch (error) {
    if (error instanceof SearchLimit) {
      limit = error.reason;
    } else if (!(error instanceof FusionConflict)) {
      throw error;
    }
  }
  return Object.freeze({
    fusions: Object.freeze(fusions),
    complete: limit === undefined,
    limit,
    nodes: budget.nodes,
    work: budget.work,
  });
}
