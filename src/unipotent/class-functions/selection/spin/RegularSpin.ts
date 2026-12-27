import { q } from '../../../../algebra/LaurentPolynomial.js';
import { torusTurns } from '../../symbolic/TorusPhase.js';
import { chart } from '../Tori.js';
import { RationalLaurentPolynomial as Poly } from '../../../../algebra/RationalLaurentPolynomial.js';
import { valueProduct } from '../../../green/factorization/GreenPolynomials.js';
import { chainCounts } from '../../irreducible/signed/OrdinaryFlags.js';
import { quadraticSigns } from '../../irreducible/signed/SignedSpinDomain.js';
import { spinDomain, type SpinDomain } from '../../irreducible/spin-catalog/CatalogDomain.js';
import { orbitCounts } from '../../irreducible/spin-catalog/DualOrbits.js';
import { ordinaryVolume } from '../../irreducible/spin-catalog/rows/Selector.js';
import { transferredSpectra } from '../../irreducible/spin-catalog/half-spin/NonliftingClasses.js';
import {
  cyclicStarts,
  negativeReturns,
} from '../../irreducible/spin-catalog/half-spin/NegativeFrobenius.js';
import type { HalfSpinNonliftingFamily } from '../../irreducible/spin-catalog/half-spin/ClassTypes.js';
import { projectionOrder } from '../../irreducible/spin-central/SpinClassFusion.js';
import { rootOfUnity } from '../../symbolic/EigenvalueSpecialization.js';
import { polynomial, type NativePoint } from '../Exact.js';
import { coordinate } from '../Primary.js';
import { selector, type Prepared, type Entry } from '../Selection.js';
import type { OrdinaryCharacterSelector, OrdinarySelection } from '../Types.js';
import { shape, counts, returns, describe } from './Catalog.js';
import {
  rows,
  columns,
  prepare,
  last,
  type GeneralRow,
  type GeneralColumn,
} from './GeneralSpin.js';
import type { RegularSpinDomain, RegularSpinGroup } from './Types.js';
import { outerValue } from './RegularOuter.js';
import { orthogonalSelector } from '../orthogonal/Values.js';

type Weight = Extract<RegularSpinDomain, { kind: 'character' }>;
type Transfer = Pick<
  HalfSpinNonliftingFamily,
  'coordinates' | 'residue' | 'dimension' | 'form' | 'multiplicity' | 'fixed' | 'orderFourPartition'
>;

export interface RegularRow extends GeneralRow {
  readonly weight: Weight;
  readonly degree: ReturnType<typeof valueProduct>;
}

export interface OuterColumn extends Transfer {
  readonly data: Extract<RegularSpinDomain, { kind: 'outer' }>;
}

type Column = { readonly inner: GeneralColumn } | OuterColumn;

function secondOrder({ form }: SpinDomain) {
  return q.sub(1 - 2 * Number(form === 'nonsplit'));
}

// In physical coordinates write the weight as sλ+c t+k·z. Integrality
// requires c ≡ Σ(k_i+s/2) mod 2. The volume exponent is 2Σk_i mod 4.
// Varying c by two adds the primitive character of the quotient by J.
function extension(r: GeneralRow): Weight {
  const { family, frame } = r;
  const { source, dimension, coveringSign, rowCount } = family;
  const n = dimension / 2;
  const v = ordinaryVolume(family, frame, source);
  const offset = (v.offset + n * Number(coveringSign === -1)) / 2;
  const weights = [...v.weights.map((w) => w / 2), n, 2];
  if (!Number.isInteger(offset) || !weights.every(Number.isInteger)) {
    throw new Error('The volume is incompatible with the regular embedding lattice');
  }
  let route: Weight['route'] = 'vector';
  let index: 1 | 2 = 1;
  if (rowCount === 2) {
    route = 'induced';
    index = 2;
  } else if (source.kind === 'faithful') {
    route = 'uniform';
  }
  return { kind: 'character', route, index, secondWeight: { offset, weights } };
}

function* characters(d: SpinDomain): Generator<Entry<RegularRow>, void, undefined> {
  for (const entry of rows(d)) {
    const { native, domain } = entry;
    if (native.member !== 0 || domain.kind !== 'four-sets') {
      continue;
    }
    const { family } = native;
    const weight = extension(native);
    const modulus = new Poly(secondOrder(d), weight.index);
    const degree = valueProduct([family.degree, new Poly(weight.index)]);
    const marks = [...(entry.marks ?? [])];
    if (weight.index === 2) {
      marks.push(describe(family, 1, []));
    }
    yield {
      ...entry,
      marks,
      native: { ...native, weight, degree },
      label: entry.label + ' ' + weight.route,
      inputs: [...entry.inputs, coordinate({ name: 'h', modulus })],
      domain: { ...domain, regularSpin: weight },
      multiplicity: polynomial(
        valueProduct([family.multiplicity, new Poly(q.sub(1), native.index), modulus]),
      ),
      degree: polynomial(degree),
    };
  }
}

// A nonsquare diagonal action changes precisely the primitive determinants
// on odd lengths of odd multiplicity. Choose the first changing sign positive.
function diagonal(c: GeneralColumn): number {
  for (const b of c.projection.primary) {
    if (!('eigenvalue' in b)) {
      continue;
    }
    let i = 0;
    for (const [length, m] of chainCounts(b.partition)) {
      if (length % 2 === 0) {
        continue;
      }
      if (m % 2 !== 0) {
        return b.signs[i];
      }
      i++;
    }
  }
  return 0;
}

function* classes(d: SpinDomain): Generator<Entry<Column>, void, undefined> {
  const M = secondOrder(d);
  const quotient = coordinate({ name: 'jB', modulus: new Poly(M, 2) });
  const { minus } = quadraticSigns(BigInt(d.residue));
  for (const entry of columns(d)) {
    const { native, domain } = entry;
    const choice = diagonal(native);
    if (choice < 0 || domain.kind !== 'four-sets') {
      continue;
    }
    const scalar = new Poly(q.sub(1), native.index);
    const fused = choice === 1;
    yield {
      ...entry,
      native: { inner: native },
      series: 'regular-spin',
      inputs: [...entry.inputs, quotient],
      domain: { ...domain, regularSpin: { kind: 'inner', fused } },
      multiplicity: polynomial(valueProduct([native.multiplicity, scalar, new Poly(M, 2)])),
      centralizerOrder: polynomial(
        valueProduct([
          projectionOrder(native.projection, minus),
          scalar,
          new Poly(M, 1 + Number(fused)),
        ]),
      ),
    };
  }
  for (const {
    profile,
    counts: pool,
    fixedSpace: fixed,
    volume,
    vectorOrder,
  } of transferredSpectra(d, false)) {
    const transfer = { ...profile, multiplicity: pool.multiplicity, fixed };
    const cyclic = cyclicStarts(transfer);
    const { coordinates } = cyclic;
    const supply = orbitCounts(coordinates, 1, d.residue);
    const { orderFourPartition } = profile;
    const free = negativeReturns(profile);
    const parts = [returns(coordinates), 'outer'];
    if (fixed) {
      parts.push('fixed [' + fixed.partition.join() + '](' + fixed.signs.join() + ')');
    }
    if (orderFourPartition.length > 0) {
      parts.push('i[' + orderFourPartition.join() + ']');
    }
    let index: 1 | 2 = 1;
    if (fixed && fixed.signs.length > 0) {
      index = 2;
    }
    const scalar = new Poly(q.sub(1), index);
    for (const orientation of ['even', 'odd'] as const) {
      // Both proper ends survive. A transferred reflection has determinant +1 on the whole space.
      const data: OuterColumn['data'] = {
        kind: 'outer',
        index,
        orientation,
        volume,
        orderFourPartition,
        returns: free,
        ...(fixed !== undefined && { fixed }),
      };
      yield {
        native: { ...transfer, data },
        series: 'regular-spin',
        label: [...parts, orientation].join(' ').trim(),
        inputs: [
          ...coordinates.map((c, i) => coordinate({ name: 'j' + (i + 1), modulus: c.modulus })),
          coordinate({ name: 'jScalar', modulus: scalar }),
          quotient,
        ],
        domain: { ...shape(coordinates, 0), regularSpin: data },
        ...counts(supply),
        multiplicity: polynomial(valueProduct([pool.multiplicity, scalar, new Poly(M, 2)])),
        centralizerOrder: polynomial(valueProduct([new Poly(vectorOrder.mul(M)), scalar])),
      };
    }
  }
}

// The final entry in each digit vector is 1. The graph fixes R and
// sends (λ,t) to (λ−t,−t). On CJ the ordinary formula already contains
// the J scalar. On the other coset use the actual Frobenius volume.
function centralChart({ family, weight }: RegularRow, c: Column) {
  const Q = q.sub(1);
  const M = secondOrder(family);
  const g = Number(family.form === 'nonsplit');
  const { secondWeight } = weight;
  const s = [...family.coordinates.map(() => 0), 2, 0, Number(family.coveringSign === -1)];
  const w = [...secondWeight.weights, secondWeight.offset];
  let volume: number[], b: number[];
  if ('inner' in c) {
    volume = Array<number>(c.inner.coordinates.length + 3).fill(0);
    b = [...c.inner.coordinates.map(() => 0), 0, 2, 0];
  } else {
    const { offset, weights } = c.data.volume;
    volume = [
      ...weights.map((k) => 2 * k),
      4,
      0,
      family.dimension / 2 + 2 * (offset + Number(c.data.orientation === 'odd')),
    ];
    b = [...weights.map(() => 0), 0, 2, 1];
  }
  const numerator = s.map((a, i) =>
    b.map((j, l) =>
      M.mul(a * volume[l])
        .add(q.mul(2 * g * j * a))
        .add(Q.mul(2 * j * w[i])),
    ),
  );
  return { numerator, denominator: Q.mul(M).mul(4) };
}

function value(r: RegularRow, c: Column, selection: OrdinarySelection, limit?: number): Prepared {
  const { family, weight, degree } = r;
  const { index } = weight;
  const central = centralChart(r, c);
  if (selection.spin !== undefined) {
    throw new RangeError('The regular embedding determines its own Clifford data');
  }
  const inner = 'inner' in c;
  let result: ReturnType<typeof prepare> | ReturnType<typeof outerValue>;
  if (inner) {
    result = prepare(r, c.inner, selection, limit, index === 2);
  } else {
    result = outerValue(r, c, limit);
  }
  return {
    ...result,
    central: chart(central),
    degree,
    specialize(input: NativePoint) {
      const { fieldSize: field, character, coordinates } = input;
      const graph = family.form === 'nonsplit';
      const M = field - 1n + 2n * BigInt(graph);
      last(character, M + 1n, index, 'second-centre twist');
      last(coordinates, M + 1n, 2, 'second-centre class');
      const row = character.slice(0, -1);
      const point = coordinates.slice(0, -1);
      if (!inner) {
        last(point, field, c.data.index, 'scalar');
      }
      const phase = torusTurns(central, field, [...character, 1n], [...coordinates, 1n]);
      const v = result.specialize({ ...input, character: row, coordinates: point });
      return v.mul(rootOfUnity(phase));
    },
  };
}

/** Two-centre regular embedding in an ordered D frame. The component action
 * and the subgroup of induction are determined by the return symbols. */
export function regularSpin(group: RegularSpinGroup, limit?: number): OrdinaryCharacterSelector {
  const { dimension, form } = group;
  if (dimension % 2 !== 0 || dimension < 4) {
    throw new RangeError(
      'Use even dimension at least four for a two-centre regular Spin embedding',
    );
  }
  if ('characteristic' in group) {
    return orthogonalSelector(
      { kind: 'orthogonal', group: 'SO', dimension, form, characteristic: 2 },
      limit,
      group,
    );
  }
  const d = spinDomain(dimension, group.qMod8, form);
  return selector(
    group,
    () => characters(d),
    () => classes(d),
    (r, c, s) => value(r, c, s, limit),
  );
}
