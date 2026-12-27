import { q } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { RationalLaurentPolynomial as Poly } from '../../../../algebra/RationalLaurentPolynomial.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { valueProduct } from '../../../green/factorization/GreenPolynomials.js';
import { orthogonalCharacterExpression } from '../../irreducible/orthogonal/OrthogonalCharacterExpression.js';
import { quadraticSigns } from '../../irreducible/signed/SignedSpinDomain.js';
import type { Sign } from '../../irreducible/signed/SignedSpinTypes.js';
import { spinDomain, type SpinDomain } from '../../irreducible/spin-catalog/CatalogDomain.js';
import {
  classLabels,
  projectionDeterminant,
  type ClassLabel,
} from '../../irreducible/spin-catalog/classes/ClassLabels.js';
import { orbitCounts } from '../../irreducible/spin-catalog/DualOrbits.js';
import { checkedTuple } from '../../irreducible/spin-catalog/OrbitStarts.js';
import { familySelector } from '../../irreducible/spin-catalog/rows/Selection.js';
import { ordinaryExponents } from '../../irreducible/spin-catalog/rows/Selector.js';
import { spinSpectra, type SpinSpectrum } from '../../irreducible/spin-catalog/rows/Spectra.js';
import type { SpinCharacterFamily } from '../../irreducible/spin-catalog/rows/SpinCharacterCatalog.js';
import { projectionOrder } from '../../irreducible/spin-central/SpinClassFusion.js';
import { vectorPhaseTerms } from '../../irreducible/spin-exchange/ExchangeOrdinary.js';
import { faithfulGSpinCharacterExpression } from '../../irreducible/spin-expressions/FaithfulGSpinCharacter.js';
import type { FaithfulGSpinTerm } from '../../irreducible/spin-expressions/FaithfulGSpinTerms.js';
import { packetPoint } from '../../irreducible/spin-packets/PacketShape.js';
import { rootOfUnity } from '../../symbolic/EigenvalueSpecialization.js';
import { symbolicElement } from '../../symbolic/SymbolicElements.js';
import { polynomial, type NativePoint } from '../Exact.js';
import { coordinate } from '../Primary.js';
import { selector, termPage, type Prepared, type Entry } from '../Selection.js';
import type {
  OrdinaryCharacterSelector,
  OrdinarySelection,
  OrdinaryPageRequest,
} from '../Types.js';
import { shape, returns, counts, describe } from './Catalog.js';
import { connected } from './Comparisons.js';
import { orthogonalSelector } from '../orthogonal/Values.js';
import { affine, encodeTerms } from './Phases.js';
import type { GeneralSpinGroup, SpinSelectionMark } from './Types.js';

export interface GeneralRow {
  readonly frame: SpinSpectrum;
  readonly family: SpinCharacterFamily;
  readonly member: number;
  readonly index: 1 | 2;
}

export interface GeneralColumn extends ClassLabel, SpinDomain {
  readonly norm: Sign;
  readonly index: 1 | 2;
  readonly multiplicity: Poly;
}

const scalar = symbolicElement('t', { fieldDegree: 2 });

function period(index: 1 | 2): Poly {
  return new Poly(q.sub(1), index);
}

// Proposition 34.1. Pick one ordinary label per norm-twist orbit before
// restricting to Spin. The stabilizer of the twist has order two precisely
// on the paired spectra. The two relative fork frames are independent here.
export function* rows(domain: SpinDomain): Generator<Entry<GeneralRow>, void, undefined> {
  const select = familySelector(domain, 'spin');
  for (const spectrum of spinSpectra(domain, [1, -1])) {
    const { paired, coveringSign, first, second, coordinates } = spectrum;
    let index: 1 | 2 = 1;
    if (paired) {
      index = 2;
    }
    const frames = [{ ...spectrum, paired: false }];
    if (paired && first.core !== undefined && first.degenerate && second?.degenerate === true) {
      frames.push({ ...frames[0], orientation: -1 });
    }
    for (const frame of frames) {
      const family = select(frame);
      if (!family) {
        throw new Error('Missing general spin spectrum');
      }
      const multiplier = Number(coveringSign === -1) as 0 | 1;
      const inputs = coordinates.map((c, i) =>
        coordinate({ name: 'k' + (i + 1), modulus: c.modulus }),
      );
      inputs.push(coordinate({ name: 'a', modulus: period(index) }));
      for (let member = 0; member < family.rowCount; member++) {
        const parts = [returns(coordinates)];
        const label = describe(family, member, parts);
        yield {
          native: { family, member, index, frame },
          inputs,
          marks: [label],
          label: parts.join(' ').trim() || '1',
          series: family.source.kind,
          domain: { ...shape(coordinates, multiplier), generalSpin: { kind: 'twist', index } },
          ...counts(family),
          multiplicity: polynomial(valueProduct([family.multiplicity, period(index)])),
          degree: polynomial(family.degree),
        };
      }
    }
  }
}

export function* columns(domain: SpinDomain): Generator<Entry<GeneralColumn>, void, undefined> {
  const { residue } = domain;
  const { minus } = quadraticSigns(BigInt(residue));
  for (const norm of [1, -1] as const) {
    for (const label of classLabels(domain, norm)) {
      const { coordinates, projection, orderFour } = label;
      const { primary, orientation = 'unique' } = projection;
      const fixed = primary.filter((b) => 'eigenvalue' in b);
      const primaries = primary.filter((b) => 'element' in b);
      // The kernel translate is conjugate exactly when simultaneous
      // determinant reversals on the two fixed spaces centralize the class.
      let index: 1 | 2 = 1;
      if (fixed.length === 2 && fixed.every((b) => b.signs.length > 0)) {
        index = 2;
      }
      const data = orbitCounts(coordinates, 1, residue);
      const marks: SpinSelectionMark[] = fixed.map((b) => ({ kind: 'cayley', ...b }));
      const normParity = Number(norm === -1) as 0 | 1;
      const parts = [returns(coordinates)];
      if (orderFour) {
        parts.push('i');
      }
      for (const b of fixed) {
        parts.push(b.eigenvalue + ':[' + b.partition.join() + '](' + b.signs.join() + ')');
      }
      parts.push(orientation, 'norm ' + norm);
      const { column, comparisons } = connected(primary, residue);
      yield {
        native: { ...domain, ...label, index, norm, multiplicity: data.multiplicity },
        label: parts.join(' ').trim(),
        series: 'gspin',
        marks,
        inputs: [
          ...coordinates.map(coordinate),
          coordinate({ name: 'jScalar', modulus: period(index) }),
        ],
        comparisons,
        domain: {
          ...shape(coordinates, 0),
          ...(column.plusOne !== undefined && {
            connected: { ...column, plusOne: column.plusOne },
          }),
          orderFour,
          primaries,
          generalSpin: { kind: 'scalar', index, normParity, orientation },
        },
        ...counts(data),
        multiplicity: polynomial(valueProduct([data.multiplicity, period(index)])),
        centralizerOrder: polynomial(
          valueProduct([projectionOrder(projection, minus), period(index)]),
        ),
      };
    }
  }
}

export function last(values: readonly bigint[], field: bigint, index: 1 | 2, name: string): bigint {
  const value = values[values.length - 1];
  if (value < 0n || value * BigInt(index) >= field - 1n) {
    throw new RangeError('Choose a canonical general spin ' + name + ' digit');
  }
  return value;
}

export function prepare(
  { family, member, index }: GeneralRow,
  c: GeneralColumn,
  selection: OrdinarySelection,
  limit?: number,
  induced: boolean = false,
) {
  const { dimension, form, residue, source } = family;
  if (source.kind === 'paired' || selection.spin !== undefined) {
    throw new RangeError('Use the ordinary general spin row without a Spin transport');
  }
  const odd = dimension % 2 !== 0;
  const signs = quadraticSigns(BigInt(residue));
  const frame = { domain: family, odd, determinant: projectionDeterminant(family), ...signs };
  const { column } = connected(c.projection.primary, residue);
  const { ordinary } = packetPoint(
    frame,
    {
      ...c.projection,
      lift: 1,
      spinor: 1,
      ...(odd && { column: { ...column, ...selection.columns } }),
    },
    c.norm,
  );
  let group: Parameters<typeof orthogonalCharacterExpression>[0] = rootdatum('so', dimension);
  if (form === 'nonsplit') {
    group = rootdatum('so-', dimension);
  }
  const faithful = source.kind === 'faithful';
  function component(member: number) {
    if (source.kind === 'paired') {
      throw new Error('Expected an ordinary row');
    }
    let expression:
      | ReturnType<typeof faithfulGSpinCharacterExpression>
      | ReturnType<typeof orthogonalCharacterExpression>;
    let terms: readonly FaithfulGSpinTerm[];
    if (source.kind === 'faithful') {
      expression = faithfulGSpinCharacterExpression(
        group,
        source.rows[member],
        {
          ...ordinary,
          scalar,
        },
        limit,
      );
      terms = expression.terms;
    } else {
      expression = orthogonalCharacterExpression(
        group,
        source.rows[member],
        ordinary.vector,
        limit,
      );
      terms = vectorPhaseTerms(expression.terms, source.weights.length, signs.minus);
    }
    return { terms, expression };
  }
  const pieces = [component(member)];
  if (induced) {
    pieces.push(component(1));
  }
  const { expression } = pieces[0];
  const terms = pieces.flatMap((p) => p.terms);
  const twist = {
    argument: scalar.expression,
    coordinate: family.coordinates.length,
    exponent: new Poly(2),
  };
  const expanded = affine(family, terms).map(({ coefficient, theta }) => ({
    coefficient,
    theta: { ...theta, powers: [...theta.powers, twist] },
  }));
  const encode = encodeTerms(family);
  return {
    degree: valueProduct([family.degree, new Poly(1 + Number(induced))]),
    classConditions: expression.conditions,
    value(page: OrdinaryPageRequest) {
      return { kind: 'generic', terms: termPage(expanded, page, encode) };
    },
    specialize({ fieldSize, character, coordinates }: NativePoint) {
      const row = checkedTuple(family, family.coveringSign, fieldSize, character.slice(0, -1));
      const point = checkedTuple(c, 1, fieldSize, coordinates.slice(0, -1));
      const a = last(character, fieldSize, index, 'twist');
      const j = last(coordinates, fieldSize, c.index, 'scalar');
      const t = new Rational(2n * j + BigInt(c.norm === -1), 2n * (fieldSize - 1n));
      const eigenvalues: Record<string, Rational> = {};
      for (const [i, b] of c.coordinates.entries()) {
        eigenvalues[b.name] = point.phases[i];
      }
      if (c.orderFour) {
        eigenvalues.i = new Rational(1, 4);
      }
      const exponents = ordinaryExponents(source.weights, fieldSize, row.residues);
      if (faithful) {
        exponents.push(1n);
        eigenvalues.t = t;
      }
      const input = { fieldSize, character: exponents, eigenvalues };
      let { value } = expression.specialize(input);
      if (induced) {
        value = value.add(pieces[1].expression.specialize(input).value);
      }
      return value.mul(rootOfUnity(t.mul(2n * a)));
    },
  } satisfies Prepared;
}

/** Native ordinary rows on standard general spin in the chosen B or D frame. */
export function generalSpin(group: GeneralSpinGroup, limit?: number): OrdinaryCharacterSelector {
  if ('characteristic' in group) {
    // Squaring on the scalar torus is bijective in characteristic two.
    return orthogonalSelector(
      {
        kind: 'orthogonal',
        group: 'GSO',
        dimension: group.dimension,
        form: group.form,
        characteristic: 2,
      },
      limit,
      group,
    );
  }
  const domain = spinDomain(group.dimension, group.qMod8, group.form);
  return selector(
    group,
    () => rows(domain),
    () => columns(domain),
    (r, c, s) => prepare(r, c, s, limit),
  );
}
