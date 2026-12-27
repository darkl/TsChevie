import { CyclotomicNumber as C } from '../../../../algebra/CyclotomicNumber.js';
import { root2 } from '../../../exceptional/ReeF4Green.js';
import { reeF4Catalog, type ReeF4ClassFamily, type ReeF4CharacterFamily } from './Catalog.js';
import { imaginary } from './Green.js';
import type { ReeF4Domain } from './Parameters.js';

/** One full-group class at Q=2 with the selected cyclic start in its generic family. */
export interface ReeF4BoundaryClass {
  readonly family: ReeF4ClassFamily;
  readonly residues: readonly bigint[];
  readonly centralizerOrder: bigint;
  readonly classSize: bigint;
}

/** One ordinary character of the full fixed group ²F₄(2). */
export interface ReeF4BoundaryCharacter {
  readonly family: ReeF4CharacterFamily;
  readonly residues: readonly bigint[];
  readonly degree: bigint;
  /** Evaluate at a full-group class from this catalog. */
  value(column: ReeF4BoundaryClass): C;
}

/** Rational class in the Tits simple group D. Split lifts at the two inverse regular classes are inverse in pairs. */
export interface TitsClass {
  readonly full: ReeF4BoundaryClass;
  /** Zero for an unsplit class, otherwise the independent lift sign inside D. */
  readonly lift: 0 | 1 | -1;
  readonly centralizerOrder: bigint;
  readonly classSize: bigint;
}

/** An irreducible of D, labeled by the parent orbit and, when necessary, an ordered constituent. */
export interface TitsCharacter {
  /** The orbit of full-group characters under the nontrivial linear twist. */
  readonly parents: readonly ReeF4BoundaryCharacter[];
  /** Zero for a two-parent orbit, otherwise the sign of the marked restriction difference. */
  readonly constituent: 0 | 1 | -1;
  readonly degree: bigint;
  /** Evaluate on a marked Tits class from this catalog. */
  value(column: TitsClass): C;
}

/** The two finite groups at Q=2 with explicit class fusion and character restriction. */
export interface ReeF4Boundary {
  readonly full: {
    readonly order: bigint;
    readonly classes: readonly ReeF4BoundaryClass[];
    readonly characters: readonly ReeF4BoundaryCharacter[];
  };
  readonly tits: {
    readonly order: bigint;
    readonly classes: readonly TitsClass[];
    readonly characters: readonly TitsCharacter[];
  };
}

function fixedGroup(): ReeF4Boundary['full'] {
  const G = reeF4Catalog({ mParity: 0 });
  const present = ({ domain }: { readonly domain: ReeF4Domain }) =>
    domain.multiplicity.evaluate(2).toBigInt() > 0n;
  // Every surviving type has just one orbit. The two moving types at
  // Q=2 are cyclic of orders 5 and 13, each transitive off the origin.
  const start = (d: ReeF4Domain) => Object.freeze(d.moduli.map(() => 1n));
  const classes = G.classes.filter(present).map((family) =>
    Object.freeze({
      family,
      residues: start(family.domain),
      centralizerOrder: family.centralizerOrder.evaluate(2).toBigInt(),
      classSize: family.classSize.evaluate(2).toBigInt(),
    }),
  );
  const characters = G.characters.filter(present).map((family) => {
    const residues = start(family.domain);
    const degree = family.degree.evaluate(2).toBigInt();
    const entries = new Map<ReeF4BoundaryClass, C>();
    for (const c of classes) {
      const { a, b } = family.expression(c.family).specialize(2, residues, c.residues);
      entries.set(c, a.add(b.mul(root2)));
    }
    function value(column: ReeF4BoundaryClass): C {
      const entry = entries.get(column);
      if (entry === undefined) {
        throw new RangeError('Expected a full Ree class from this boundary catalog');
      }
      return entry;
    }
    return Object.freeze({ family, residues, degree, value });
  });
  return Object.freeze({
    order: G.order.evaluate(2).toBigInt(),
    classes: Object.freeze(classes),
    characters: Object.freeze(characters),
  });
}

function splits({ family: { domain, label } }: ReeF4BoundaryClass) {
  if (domain.type === 1) {
    return label === 'F4(a1)' || label === 'F4_(-1)' || label === 'F4_(E4^3)';
  }
  return domain.type === 18 || (domain.type === 5 && label === 'regular:0');
}

const root3 = C.rootOfUnity(12).add(C.rootOfUnity(12, -1));
// The real quadratic Gauss sum at 13 is the positive square root.
const root13 = Array.from({ length: 13 }, (_, j) => C.rootOfUnity(13, j * j)).reduce((a, b) =>
  a.add(b),
);

// Section 4 of the Ree paper. The parent degrees distinguish the five
// fixed Clifford orbits. There is no absolute split lift in the full group.
function difference(degree: bigint, column: TitsClass) {
  const {
    lift,
    full: {
      family: { domain, label },
    },
  } = column;
  if (lift !== 0) {
    if (degree === 1248n && domain.type === 5) {
      return root3.mul(2 * lift);
    }
    if (degree === 4096n && domain.type === 18) {
      return root13.mul(lift);
    }
    if (degree === 2600n && label === 'F4(a1)') {
      return C.of(4 * lift);
    }
    if (label === 'F4_(-1)' || label === 'F4_(E4^3)') {
      if (degree === 52n) {
        let sign: number = lift;
        if (label === 'F4_(-1)') {
          sign = -lift;
        }
        return imaginary.mul(root2).mul(2 * sign);
      }
      if (degree === 1404n) {
        return root2.mul(2 * lift);
      }
    }
  }
  return C.of(0);
}

function derivedGroup(full: ReeF4Boundary['full']): ReeF4Boundary['tits'] {
  const tau = full.characters.find(
    (row) => row.degree === 1n && full.classes.some((c) => row.value(c).equals(-1)),
  )!;
  const order = full.order / 2n;
  const classes: TitsClass[] = [];
  for (const c of full.classes) {
    if (!tau.value(c).equals(1)) {
      continue;
    }
    if (splits(c)) {
      for (const lift of [1, -1] as const) {
        classes.push(
          Object.freeze({
            full: c,
            lift,
            centralizerOrder: c.centralizerOrder,
            classSize: c.classSize / 2n,
          }),
        );
      }
    } else {
      classes.push(
        Object.freeze({
          full: c,
          lift: 0,
          centralizerOrder: c.centralizerOrder / 2n,
          classSize: c.classSize,
        }),
      );
    }
  }

  const characters: TitsCharacter[] = [];
  const used = new Set<ReeF4BoundaryCharacter>();
  for (const row of full.characters) {
    if (used.has(row)) {
      continue;
    }
    const partner = full.characters.find(
      (r) =>
        r.degree === row.degree &&
        full.classes.every((c) => r.value(c).equals(row.value(c).mul(tau.value(c)))),
    )!;
    used.add(row);
    used.add(partner);
    const parents = Object.freeze([...new Set([row, partner])]);
    const append = (constituent: TitsCharacter['constituent']) => {
      let degree = row.degree;
      if (constituent !== 0) {
        degree /= 2n;
      }
      function value(c: TitsClass): C {
        if (!classes.includes(c)) {
          throw new RangeError('Expected a marked Tits class from this boundary catalog');
        }
        const total = row.value(c.full);
        if (constituent === 0) {
          return total;
        }
        return total.add(difference(row.degree, c).mul(constituent)).div(2);
      }
      characters.push(Object.freeze({ parents, constituent, degree, value }));
    };
    if (row === partner) {
      append(1);
      append(-1);
    } else {
      append(0);
    }
  }
  return Object.freeze({
    order,
    classes: Object.freeze(classes),
    characters: Object.freeze(characters),
  });
}

/**
 * Evaluate the 29 full-group rows at Q=2 and resolve their restrictions
 * into the 22 Tits characters. Both signs use the paired lift convention
 * in Section 4 of the Ree F₄ paper.
 * @example
 * const {full,tits}=reeF4Boundary();
 * full.characters.length; // 29
 * tits.characters.filter(r=>r.constituent===1).length; // 5
 */
export function reeF4Boundary(): ReeF4Boundary {
  const full = fixedGroup();
  return Object.freeze({ full, tits: derivedGroup(full) });
}
