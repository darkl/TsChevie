import { cyclicModel } from '../CyclicPoints.js';
import { CyclotomicHalfPolynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { ONE, LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import {
  reeF4Boundary,
  type ReeF4Boundary,
  type ReeF4BoundaryCharacter,
  type ReeF4BoundaryClass,
  type TitsCharacter,
  type TitsClass,
} from '../../irreducible/ree-f4/Boundary.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import { polynomial } from '../Exact.js';
import { primary } from '../Primary.js';
import { selector, type Entry } from '../Selection.js';
import type { OrdinaryCharacterSelector, OrdinaryGroup } from '../Types.js';

function parent({ family, residues }: ReeF4BoundaryClass | ReeF4BoundaryCharacter) {
  return { type: family.domain.type, label: family.label, residues: residues.map(String) };
}

/** Keep the full-group orbit and the two independent Clifford signs.
 * The full ²F₄(2) catalog remains on the m-even Ree branch. */
export function tits(group: Extract<OrdinaryGroup, { kind: 'tits' }>): OrdinaryCharacterSelector {
  let catalog: ReeF4Boundary['tits'] | undefined;
  const common = { inputs: [], multiplicity: polynomial(ONE) };
  function* rows(): Generator<Entry<TitsCharacter>, void, undefined> {
    catalog ??= reeF4Boundary().tits;
    for (const native of catalog.characters) {
      const parents = native.parents.map(parent);
      const sign = native.constituent;
      const marks = [];
      if (sign !== 0) {
        marks.push({ kind: 'tits-constituent' as const, sign });
      }
      yield {
        ...common,
        model: cyclicModel(true),
        native,
        series: 'Tits',
        label: parents.map((p) => p.type + '.' + p.label).join(' / '),
        domain: { kind: 'tits', parents },
        marks,
        degree: polynomial(LaurentPolynomial.of(native.degree)),
      };
    }
  }
  function* classes(): Generator<Entry<TitsClass>, void, undefined> {
    catalog ??= reeF4Boundary().tits;
    for (const native of catalog.classes) {
      const full = parent(native.full);
      const { type, factor, coordinates } = native.full.family.domain;
      const ree = { type, factor, turns: coordinates(2, native.full.residues).map(String) };
      const marks = [];
      if (native.lift !== 0) {
        marks.push({ kind: 'tits-lift' as const, sign: native.lift });
      }
      yield {
        ...common,
        model: cyclicModel(false),
        native,
        series: 'Tits',
        label: full.type + '.' + full.label,
        domain: { kind: 'tits', parents: [full], ree },
        marks,
        centralizerOrder: polynomial(LaurentPolynomial.of(native.centralizerOrder)),
      };
    }
  }
  return selector(group, rows, classes, (row, column) => {
    const value = row.value(column);
    const terms = [];
    if (!value.isZero) {
      terms.push({ coefficient: new CyclotomicHalfPolynomial([value]), theta: { argument: [] } });
    }
    return primary({
      degree: LaurentPolynomial.of(row.degree),
      conditions: [],
      characterConditions: [],
      terms,
      specialize({ fieldSize }: DeligneLusztigExpressionSpecialization) {
        if (BigInt(fieldSize) !== 2n) {
          throw new RangeError('The Tits subgroup occurs only at Q=2');
        }
        return { value };
      },
    });
  });
}
