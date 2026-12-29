import { primePower } from '../algebra/FiniteField.js';
import { integer, safeNumber } from '../algebra/Rational.js';
import { MapConflict } from './Axis.js';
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
import { PrimeCharacters } from './PrimeCharacters.js';
import { checkCompositions, comparisonExponents, powerCandidate } from './Powers.js';
import { Table } from './Table.js';
import type {
  OrdinaryCharacterTable,
  OrdinaryClassColumn,
  OrdinaryPowerEntry,
  OrdinaryPowerSearchOptions,
  OrdinaryPowerSearchResult,
  OrdinaryTableIndex,
} from './Types.js';

type Images = readonly bigint[];

/** Reduce p modulo the element order. Try every factorization of that
 * residue by positive supplied exponents, reusing equal quotients. Only
 * divisors reached by a known map are visited. No group factorization. */
function determinedImage(
  table: OrdinaryCharacterTable,
  c: OrdinaryClassColumn,
  p: bigint,
  charge: Charge,
): bigint | undefined {
  const known = table.knownPower(c.index, p);
  const residue = p % c.order;
  if (residue < 2n || residue === p) {
    return known;
  }
  const images = new Map([[residue, c.index]]);
  for (const [remaining, j] of images) {
    charge(BigInt(table.powerExponents.length));
    for (const e of table.powerExponents) {
      if (e < 2n || remaining % e !== 0n) {
        continue;
      }
      const next = remaining / e;
      const image = table.power(j, e);
      const previous = images.get(next);
      if (previous !== undefined && image !== previous) {
        throw new MapConflict('Conflicting factorizations of the reduced power');
      }
      images.set(next, image);
    }
  }
  const composed = images.get(1n);
  if (known !== undefined && composed !== undefined && known !== composed) {
    throw new MapConflict('Power disagrees with the supplied smaller powers');
  }
  return known ?? composed;
}

/** A fixed unit power acts bijectively on each set of n-classes. Classes
 * whose orders drop can land on the same label and do not consume a slot. */
function permute(domains: Domains, units: readonly number[], charge: Charge): boolean {
  charge(BigInt(units.length));
  const used = new Set<number>();
  for (const i of units) {
    if (domains[i].size === 1) {
      const j = fixed(domains[i]);
      if (used.has(j)) {
        throw new MapConflict('A coprime power must permute its classes');
      }
      used.add(j);
    }
  }
  let changed = false;
  for (const i of units) {
    if (domains[i].size > 1) {
      charge(BigInt(domains[i].size));
      if (refine(domains, i, (j) => !used.has(j))) {
        changed = true;
      }
    }
  }
  return changed;
}

/** If g and g^(p^steps) are conjugate, the corresponding automorphism of
 * <g> lies in N(<g>)/C(g), whose order divides the size of the class. */
function canReturn(c: OrdinaryClassColumn, p: bigint, steps: bigint): boolean {
  if (c.order === 1n) {
    return true;
  }
  let exponent = steps * c.classSize,
    base = p % c.order,
    value = 1n;
  while (exponent > 0n) {
    if (exponent % 2n !== 0n) {
      value = (value * base) % c.order;
    }
    exponent /= 2n;
    base = (base * base) % c.order;
  }
  return value === 1n;
}

/** Compare successive p-powers with known residues and test the first return. */
function checkIterates(
  table: OrdinaryCharacterTable,
  c: OrdinaryClassColumn,
  p: bigint,
  images: Images,
  charge: Charge,
): void {
  const seen = new Map<bigint, bigint>();
  const residues = new Map<bigint, bigint>();
  let step = 0n,
    j = c.index,
    k = 1n % c.order;
  for (;;) {
    charge(1n);
    const previous = seen.get(j);
    const determined = table.knownPower(c.index, k) ?? residues.get(k);
    if (determined !== undefined && determined !== j) {
      throw new MapConflict('Inconsistent iterate of the proposed power');
    }
    if (previous !== undefined) {
      if (!canReturn(table.column(j), p, step - previous)) {
        throw new MapConflict('The cyclic normalizer cannot realize this power orbit');
      }
      return;
    }
    seen.set(j, step);
    step++;
    residues.set(k, j);
    j = images[Number(j)];
    k = (k * p) % c.order;
  }
}

/** Count p-th roots of an element y using centralizer ratios. When p
 * divides |C(y)| the total must be divisible by p. If p divides ord(y),
 * multiplication by a central order-p power of y acts freely on the roots.
 * Otherwise remove the unique root in <y> and count p-torsion in C(y)
 * by cyclic rotation of p-tuples with product one. */
function checkFibers(columns: readonly OrdinaryClassColumn[], p: bigint, images: Images): void {
  const roots = columns.map(() => 0n),
    central = columns.map(() => 0n);
  const kernel = columns.filter((c) => c.classSize === 1n && (c.order === 1n || c.order === p));
  for (const [i, c] of columns.entries()) {
    const j = Number(images[i]);
    roots[j] += columns[j].centralizer / c.centralizer;
    if (c.classSize === 1n) {
      central[j]++;
    }
  }
  for (const [j, d] of columns.entries()) {
    if (d.centralizer % p === 0n && roots[j] % p !== 0n) {
      throw new MapConflict('Impossible number of prime roots');
    }
    if (central[j] !== 0n && central[j] !== BigInt(kernel.length)) {
      throw new MapConflict('The power homomorphism on the center has unequal nonempty fibers');
    }
  }
}

/** Search one prime exponent, retaining the supplied class order throughout. */
class PowerDomains implements MapProblem<Images> {
  readonly initial: Domains;
  readonly #table: OrdinaryCharacterTable;
  readonly #p: bigint;
  readonly #charge: Charge;
  readonly #classes: readonly OrdinaryClassColumn[];
  readonly #characters: PrimeCharacters;
  readonly #units: number[] = [];
  readonly #square = new Map<number, number>();
  readonly #links: PowerConstraint[] = [];
  readonly #tests: ReadonlySet<bigint>;

  constructor(
    table: OrdinaryCharacterTable,
    p: bigint,
    allowed: readonly (readonly number[] | undefined)[],
    charge: Charge,
  ) {
    this.#table = table;
    this.#p = p;
    this.#charge = charge;
    charge(table.classCount);
    this.#classes = [...table.columns()];
    this.#characters = new PrimeCharacters(table, p, charge);
    const byOrder = classesByOrder(this.#classes);
    this.initial = this.#classes.map((c, i) => {
      let order = c.order;
      if (order % p === 0n) {
        order /= p;
      } else {
        this.#units.push(i);
      }
      const known = determinedImage(table, c, p, charge);
      const square = table.knownPower(c.index, p * p);
      if (square !== undefined) {
        this.#square.set(i, Number(square));
      }
      let choices = allowed[i] ?? byOrder.get(order) ?? [];
      if (known !== undefined && allowed[i] === undefined) {
        choices = [Number(known)];
      }
      charge(BigInt(choices.length) * (table.rowCount + 1n));
      const domain = new Set<number>();
      for (const j of choices) {
        const d = this.#classes[j];
        if (known !== undefined && d.index !== known) {
          continue;
        }
        if (j === i && !canReturn(c, p, 1n)) {
          continue;
        }
        if (powerCandidate(table, c, d, p) && this.#characters.accepts(c, d)) {
          domain.add(j);
        }
      }
      if (domain.size === 0) {
        throw new MapConflict('No compatible prime power image');
      }
      return domain;
    });
    const tests = new Set(comparisonExponents(table, table, charge));
    for (const k of tests) {
      charge(table.classCount);
      const power = new Map<number, bigint>();
      for (const [i, c] of this.#classes.entries()) {
        const image = table.knownPower(c.index, k);
        if (image !== undefined) {
          power.set(i, image);
        }
      }
      for (const [from, to] of power) {
        this.#links.push({ from, to: Number(to), power });
      }
    }
    tests.add(p);
    this.#tests = tests;
  }

  /** Enforce P(P(c)) whenever the p² image is already known. */
  #secondPower(domains: Domains): boolean {
    let changed = false;
    for (const [i, k] of this.#square) {
      this.#charge(BigInt(domains[i].size));
      if (refine(domains, i, (j) => (j === i ? i === k : domains[j].has(k)))) {
        changed = true;
      }
      if (domains[i].size === 1) {
        const j = fixed(domains[i]);
        this.#charge(BigInt(domains[j].size));
        if (refine(domains, j, (x) => x === k)) {
          changed = true;
        }
      }
    }
    return changed;
  }

  /** Apply power constraints before selecting a branch. */
  propagate(domains: Domains): boolean {
    const units = permute(domains, this.#units, this.#charge);
    const iterates = this.#secondPower(domains);
    return commute(domains, this.#links, this.#charge) || units || iterates;
  }

  /** Validate correlations that cannot be tested on one entry at a time. */
  finish(images: Images): Images {
    const T = this.#table,
      p = this.#p;
    this.#charge(T.classCount * (1n + BigInt(this.#tests.size) ** 2n));
    checkFibers(this.#classes, p, images);
    for (const c of this.#classes) {
      checkIterates(T, c, p, images, this.#charge);
    }
    checkCompositions(T, this.#tests, (c, k) => {
      if ((k - p) % c.order === 0n) {
        return images[Number(c.index)];
      }
      return T.knownPower(c.index, k);
    });
    this.#characters.verify(images);
    return Object.freeze(images);
  }
}

/** Determine status from whole-map witnesses only. An interrupted projection
 * never turns a sole observed image into a forced power. */
function summarize(
  complete: boolean,
  maps: readonly Images[],
): OrdinaryPowerSearchResult['status'] {
  if (!complete) {
    return 'incomplete';
  }
  if (maps.length === 0) {
    return 'inconsistent';
  }
  if (maps.length === 1) {
    return 'unique';
  }
  return 'ambiguous';
}

/** Search possible p-th power maps for one prime p in the positive safe integer
 * range. Every map uses the original column order. The table is unchanged.
 * Forced entries are conditional on the supplied data and their realization.
 * @throws RangeError for malformed bounds, images or a nonprime exponent. */
export function possibleOrdinaryPowerMaps(
  table: OrdinaryCharacterTable,
  prime: number | bigint,
  options: OrdinaryPowerSearchOptions = {},
): OrdinaryPowerSearchResult {
  if (!(table instanceof Table)) {
    throw new RangeError('Expected an ordinary character table');
  }
  const exponent = integer(prime);
  if (safeNumber(exponent) < 2 || primePower(exponent).exponent !== 1) {
    throw new RangeError('Power search requires a prime exponent');
  }
  const partial = imageConstraints(table, table, options.partial);
  const { results: maps, ...report } = searchClassMaps<Images>(
    options,
    (charge) => new PowerDomains(table, exponent, partial, charge),
  );
  const status = summarize(report.complete, maps);
  return Object.freeze({
    ...report,
    exponent,
    status,
    maps,
    entry(column: OrdinaryTableIndex): OrdinaryPowerEntry {
      const i = Number(table.column(column).index);
      const images = Object.freeze(
        [...new Set(maps.map((m) => m[i]))].sort((a, b) => Number(a - b)),
      );
      if (report.complete && images.length === 1) {
        return Object.freeze({ status: 'forced', images, forced: images[0] });
      }
      if (status === 'unique') {
        throw new Error('A unique map must supply one class image');
      }
      return Object.freeze({ status, images, forced: undefined });
    },
  });
}
