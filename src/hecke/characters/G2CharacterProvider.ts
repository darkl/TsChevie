// Native G2 labels and classes: Meinolf Geck and Jean Michel, MIT Chevie.jl.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import type {
  HeckeCharacterProvider,
  HeckeCharacterTableOptions,
  HeckeCharacterValues,
  HeckeG2CharacterParameter,
  HeckeG2ClassParameter,
} from './HeckeCharacterTypes.js';
import { g2CharacterValues } from './G2CharacterValues.js';
import { g2SchurElement } from './G2SchurElements.js';
import { cachedSchurElements } from './SchurElementCache.js';

const characters = Object.freeze(
  (
    [
      { family: 'G2', kind: 'character', degree: 1, bInvariant: 0 },
      { family: 'G2', kind: 'character', degree: 1, bInvariant: 6 },
      { family: 'G2', kind: 'character', degree: 1, bInvariant: 3, index: 1 },
      { family: 'G2', kind: 'character', degree: 1, bInvariant: 3, index: 2 },
      { family: 'G2', kind: 'character', degree: 2, bInvariant: 1 },
      { family: 'G2', kind: 'character', degree: 2, bInvariant: 2 },
    ] satisfies HeckeG2CharacterParameter[]
  ).map((p) => Object.freeze(p)),
);
const classNames = Object.freeze(['A_0', '\\tilde A_1', 'A_1', 'G_2', 'A_2', 'A_1+\\tilde A_1']);
const classOrders = [1, 2, 2, 6, 3, 2] as const;
const classes = Object.freeze(
  classNames.map(
    (name, i): HeckeG2ClassParameter =>
      Object.freeze({
        family: 'G2',
        kind: 'class',
        name,
        order: classOrders[i],
      }),
  ),
);
const centralizers = Object.freeze([12n, 4n, 4n, 6n, 6n, 12n]);

function characterName(p: HeckeG2CharacterParameter): string {
  const label = '\\phi_{' + p.degree + ',' + p.bInvariant + '}';
  if (p.index === undefined) {
    return label;
  }

  return label + "'".repeat(p.index);
}

/** Select the paired G2 root frame and transport its six dihedral class words. */
export function g2CharacterProvider(
  algebra: HeckeAlgebra,
  options: HeckeCharacterTableOptions,
): HeckeCharacterProvider | undefined {
  const components = algebra.group.cartantype;
  if (components.length !== 1 || components[0][0] !== 'G') {
    return undefined;
  }

  const frame = components[0][1];
  const s = frame[0];
  const t = frame[1];
  const parameters = [algebra.parameters[s], algebra.parameters[t]] as const;
  let chosen: Polynomial | undefined;
  if (options.rootProduct !== undefined) {
    chosen = Polynomial.of(options.rootProduct);
  }
  let values: HeckeCharacterValues | undefined;

  return Object.freeze({
    family: 'G2',
    rowParameters: characters,
    columnParameters: classes,
    rowLabels: Object.freeze(characters.map(characterName)),
    columnLabels: classNames,
    classWords: Object.freeze(
      [[], [t], [s], [s, t], [s, t, s, t], [s, t, s, t, s, t]].map((word) => Object.freeze(word)),
    ),
    centralizers,
    classSizes: Object.freeze(centralizers.map((n) => algebra.group.orderBigInt / n)),
    ...cachedSchurElements(characters.length, (row: number) =>
      g2SchurElement(characters[row], parameters, chosen),
    ),
    values(): HeckeCharacterValues {
      if (values === undefined) {
        values = g2CharacterValues(parameters, chosen);
      }

      return values;
    },
  });
}
