import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import { ambientData, expansions, markedClasses, type G2ClassFamily } from './Jordan.js';
import {
  group,
  parameterDomains,
  type G2ParameterDomain,
  type G2Series,
  type SplitG2Field,
} from './Parameters.js';
import { characterExpression, type G2CharacterExpression } from './Theta.js';
import { cubicLabels, markedClass, type G2CubicLabels, type G2MarkInput } from './Marks.js';
import { rootMark, type G2RootArithmetic, type G2RootCoordinates } from './RootCoordinates.js';

/** One ordinary irreducible per orbit of the given dual parameter domain. */
export interface G2CharacterFamily {
  readonly series: G2Series;
  /** Unipotent label of the dual centralizer. For A1 × A1 the axes are the pinned reflections 0,3. */
  readonly label: string;
  readonly domain: G2ParameterDomain;
  readonly multiplicity: RationalLaurentPolynomial;
  readonly degree: RationalLaurentPolynomial;
  /** True when the uniform formula gives the complete irreducible on every class. */
  readonly uniform: boolean;
  /** Full irreducible value, including the quadratic and cubic corrections on marked classes. */
  expression(column: G2ClassFamily): G2CharacterExpression;
  /** Retain only the ordinary torus contribution, including on unipotent columns. */
  uniformExpression(column: G2ClassFamily): G2CharacterExpression;
}

/** Symbolic character and rational Jordan class families on one split G2 field branch. */
export interface SplitG2Catalog {
  readonly group: RootDatum;
  readonly order: LaurentPolynomial;
  readonly field: SplitG2Field;
  readonly classes: readonly G2ClassFamily[];
  readonly characters: readonly G2CharacterFamily[];
  /** Find the given rational unipotent mark in the indicated centralizer. */
  classFamily(series: G2Series, label: string): G2ClassFamily;
  /**
   * Select a class by its intrinsic product sign, trace or cyclic exponent.
   * On long A₂ a ratio or determinant power may be supplied instead.
   * @example g.markedClass({kind:'order3',exponent:1}); // 3(E3)
   */
  markedClass(input: G2MarkInput): G2ClassFamily;
  /**
   * Resolve normalized root entries over the supplied field, returning the same
   * symbolic family as markedClass. Use the field size q even for entries over F_(q²).
   */
  classFromRoots<T>(
    fieldSize: number | bigint,
    arithmetic: G2RootArithmetic<T>,
    coordinates: G2RootCoordinates<T>,
  ): G2ClassFamily;
  /**
   * Order the cubic classes and characters using the specified first nonreal exponent.
   * Use Tr(ζ) in Enomoto's characteristic-three convention. In characteristic two
   * 'enomoto-yamada' uses q modulo three on both sides.
   */
  cubicLabels(first: 1 | 2 | 'enomoto-yamada'): G2CubicLabels;
  /** Find the indicated unipotent character of the dual centralizer. */
  characterFamily(series: G2Series, label: string): G2CharacterFamily;
}

function lookup<T extends G2CharacterFamily | G2ClassFamily>(
  families: readonly T[],
  series: G2Series,
  label: string,
) {
  const family = families.find((f) => f.series === series && f.label === label);
  if (family === undefined) {
    throw new RangeError('Unknown split G2 family on this field branch');
  }
  return family;
}

/**
 * Build the split G2 class and ordinary row families without selecting q.
 * Each multiplicity counts the allowed parameter orbits and may vanish at small fields.
 * Choose characteristic 0 for p > 3 and give q modulo 3 outside characteristic 3.
 * For odd q, supply qMod4 to resolve the quadratic sign on involution pairs.
 * @example
 * const g = splitG2Catalog({characteristic: 0, qMod3: 1});
 * const x = g.characterFamily('T:A2', '1').expression(g.classFamily('order3', '21'));
 * x.specialize(13, [1]).toBigInt(); // 12n
 * @throws RangeError for an unsupported field branch.
 */
export function splitG2Catalog(branch: SplitG2Field): SplitG2Catalog {
  if (
    ![0, 2, 3].includes(branch.characteristic) ||
    (branch.characteristic === 3 && 'qMod3' in branch) ||
    (branch.characteristic !== 3 && ![1, 2].includes(branch.qMod3)) ||
    (branch.characteristic === 2 && 'qMod4' in branch) ||
    ('qMod4' in branch && ![1, 3].includes(branch.qMod4))
  ) {
    throw new RangeError('Select the characteristic branch and compatible q residue for split G2');
  }
  const field = Object.freeze({ ...branch });
  const domains = parameterDomains(field, 'class');
  const data = ambientData(field, domains);
  const marked = domains.flatMap((domain) => markedClasses(domain, data));
  const byColumn = new Map(marked.map((entry) => [entry.family, entry]));

  const classes = Object.freeze(marked.map((entry) => entry.family));
  const characters: G2CharacterFamily[] = [];

  for (const domain of parameterDomains(field, 'character')) {
    for (const expansion of expansions(domain, data)) {
      const { label, degree, uniform } = expansion;
      const { series, multiplicity } = domain;
      const select = (column: G2ClassFamily, project: boolean) => {
        const entry = byColumn.get(column);
        if (entry === undefined) {
          throw new RangeError('Select a class from the same split G2 catalog');
        }
        return characterExpression(domain, expansion, entry, project);
      };
      characters.push(
        Object.freeze({
          series,
          label,
          domain,
          multiplicity,
          degree,
          uniform,
          expression(column: G2ClassFamily): G2CharacterExpression {
            return select(column, false);
          },
          uniformExpression(column: G2ClassFamily): G2CharacterExpression {
            return select(column, true);
          },
        }),
      );
    }
  }
  const catalog: SplitG2Catalog = {
    group,
    field,
    order: data.order,
    classes,
    characters: Object.freeze(characters),
    classFamily(series: G2Series, label: string): G2ClassFamily {
      return lookup(classes, series, label);
    },
    characterFamily(series: G2Series, label: string): G2CharacterFamily {
      return lookup(characters, series, label);
    },
    markedClass(input: G2MarkInput): G2ClassFamily {
      return markedClass(field, classes, input);
    },
    classFromRoots<T>(
      size: number | bigint,
      arithmetic: G2RootArithmetic<T>,
      input: G2RootCoordinates<T>,
    ): G2ClassFamily {
      return catalog.markedClass(rootMark(field, size, arithmetic, input));
    },
    cubicLabels(first: 1 | 2 | 'enomoto-yamada'): G2CubicLabels {
      return cubicLabels(catalog, first);
    },
  };
  return Object.freeze(catalog);
}
