import { oddModel } from './Points.js';
import { ONE, q } from '../../../../algebra/LaurentPolynomial.js';
import { rootdatum, torus } from '../../../../rootdata/RootDatumConstructors.js';
import { orthogonalCharacterDegree } from '../../irreducible/orthogonal/OrthogonalCharacterDomain.js';
import { orthogonalCharacterExpression } from '../../irreducible/orthogonal/OrthogonalCharacterExpression.js';
import type { OrthogonalJordanCharacter } from '../../irreducible/orthogonal/OrthogonalCharacterTypes.js';
import { orthogonalVariantCharacterExpression } from '../../irreducible/orthogonal-variants/OrthogonalVariantExpression.js';
import type { OddOrthogonalJordanParameter } from '../../symbolic/ConstrainedExpressionTypes.js';
import { symbolicConstant, symbolicElement } from '../../symbolic/SymbolicElements.js';
import type { OddOrthogonalPolarParameter } from '../../irreducible/orthogonal-variants/PolarOrthogonalTypes.js';
import { oddColumns, symplecticColumns, reciprocalRows, orthogonalRow } from '../Reciprocal.js';
import { polynomial, type NativePoint } from '../Exact.js';
import { coordinate, eigenvalue, primary, fixQuadraticSign } from '../Primary.js';
import { selector, type Entry } from '../Selection.js';
import type { OrdinaryCharacterSelector, OrdinaryGroup } from '../Types.js';
import type { Frame, Sign } from './Frame.js';

type Parameter = OddOrthogonalJordanParameter | OddOrthogonalPolarParameter;
interface Marked<T> {
  readonly source: T;
  readonly sign?: Sign;
}
const scalar = symbolicElement('c', { fieldDegree: 1 });

function* signs<T>(entry: Entry<T>): Generator<Entry<Marked<T>>, void, undefined> {
  for (const sign of [1, -1] as const) {
    yield {
      ...entry,
      native: { source: entry.native, sign },
      label: entry.label + ' scalar ' + sign,
      marks: [...(entry.marks ?? []), { kind: 'central-scalar', sign }],
    };
  }
}

/** O is SO times the two rational signs in odd characteristic.
 * GO is SO times the scalar torus. The projective groups all reduce to SO. */
export function oddDimension(
  { group, rank, scalar: scaled }: Frame,
  limit?: number,
  target: OrdinaryGroup = group,
): OrdinaryCharacterSelector {
  const vector = rootdatum('so', group.dimension);
  const polar = { kind: 'sp', rank, characteristic: 2 } as const;
  const odd = { kind: 'so-odd', rank } as const;
  const signed = group.group === 'O' && group.characteristic === 0;
  let multiplicity = ONE;
  if (scaled) {
    multiplicity = q.sub(1);
  }
  const fibre = { multiplicity, centralizer: multiplicity.mul(1 + Number(signed)) };
  function* rows(): Generator<Entry<Marked<OrthogonalJordanCharacter>>, void, undefined> {
    let model: typeof polar | typeof odd = odd;
    if (group.characteristic === 2) {
      model = polar;
    }
    for (const r of reciprocalRows(model, multiplicity)) {
      const source = orthogonalRow(r.native);
      const degree = orthogonalCharacterDegree(source, { rank, form: 'split', even: false });
      const item = { ...r, native: source, series: group.group, degree: polynomial(degree) };
      if (signed) {
        yield* signs(item);
      } else {
        const inputs = [...item.inputs];
        if (scaled) {
          inputs.push(coordinate({ name: 'scalar', modulus: q.sub(1) }));
        }
        yield { ...item, inputs, native: { source } };
      }
    }
  }
  function* columns(): Generator<Entry<Marked<Parameter>>, void, undefined> {
    let choices;
    if (group.characteristic === 2) {
      choices = symplecticColumns(polar, fibre);
    } else {
      choices = oddColumns(odd, fibre);
    }
    for (const c of choices) {
      let source: Parameter;
      if (c.native.kind === 'odd-orthogonal') {
        source = c.native;
      } else {
        source = { kind: 'odd-orthogonal', stratum: 'polar-quotient', quotient: c.native };
      }
      const item = { ...c, native: source, series: group.group };
      if (signed) {
        yield* signs(item);
      } else {
        const inputs = [...item.inputs];
        if (scaled) {
          inputs.push(eigenvalue(scalar));
        }
        yield { ...item, inputs, native: { source } };
      }
    }
  }
  function expression(r: Marked<OrthogonalJordanCharacter>, c: Marked<Parameter>) {
    const row = r.source,
      p = c.source;
    if (p.stratum === 'polar-quotient') {
      const character = { ...row, characteristic: 2 as const };
      if (scaled) {
        return orthogonalVariantCharacterExpression(
          vector.product(torus(1)),
          { orthogonal: character, scalarCharacters: ['scalar'] },
          { orthogonal: p, scalars: [scalar] },
          limit,
        );
      }
      return orthogonalCharacterExpression(vector, character, p, limit);
    }
    if (scaled) {
      return orthogonalVariantCharacterExpression(
        { kind: 'go', specialOrthogonal: vector },
        { orthogonal: row, scalarCharacters: ['scalar'] },
        { orthogonal: p, scalars: [scalar] },
        limit,
      );
    }
    if (r.sign !== undefined && c.sign !== undefined) {
      return orthogonalVariantCharacterExpression(
        { kind: 'o', specialOrthogonal: vector },
        { orthogonal: row, centralSign: r.sign },
        { orthogonal: p, scalars: [symbolicConstant(c.sign)] },
        limit,
      );
    }
    return orthogonalCharacterExpression(vector, row, p, limit);
  }
  return selector(
    target,
    rows,
    columns,
    (r, c) => {
      const e = expression(r, c);
      const terms = e.terms.map((t) => {
        if (group.characteristic === 2) {
          return t;
        }
        return fixQuadraticSign(t, group.qMod4);
      });
      return primary({
        degree: e.degree,
        conditions: e.conditions,
        characterConditions: e.characterConditions,
        terms,
        specialize(point: NativePoint) {
          if (group.characteristic === 0 && point.fieldSize % 4n !== BigInt(group.qMod4)) {
            throw new RangeError('Field outside the selected residue modulo four');
          }
          return e.specialize(point);
        },
      });
    },
    undefined,
    oddModel,
  );
}
