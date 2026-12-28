import { spinDomain, type SpinImage } from '../../irreducible/spin-catalog/CatalogDomain.js';
import {
  spinClassCatalog,
  type SpinClassFamily,
} from '../../irreducible/spin-catalog/classes/SpinClassCatalog.js';
import {
  spinCharacterCatalog,
  type SpinCharacterFamily,
} from '../../irreducible/spin-catalog/rows/SpinCharacterCatalog.js';
import {
  orbitCounts,
  samePool,
  type OrbitCoordinate,
} from '../../irreducible/spin-catalog/DualOrbits.js';
import { coordinate, capacity } from '../Primary.js';
import { polynomial } from '../Exact.js';
import { selector, type Entry } from '../Selection.js';
import { evaluate } from './Values.js';
import { dualVolumeIndex } from '../../irreducible/spin-central/SpinCentre.js';
import { checkFixedDimension } from '../../irreducible/spin-catalog/half-spin/NonliftingClasses.js';
import { checkDualFixedRank } from '../../irreducible/spin-catalog/rows/Spectra.js';
import { orthogonalSelector } from '../orthogonal/Values.js';
import {
  cyclicStarts,
  negativeReturns,
} from '../../irreducible/spin-catalog/half-spin/NegativeFrobenius.js';
import type { HalfSpinRowFamily } from '../../irreducible/spin-catalog/rows/HalfSpinRowTypes.js';
import type {
  HalfSpinClassFamily,
  HalfSpinImageFamily,
} from '../../irreducible/spin-catalog/half-spin/ClassTypes.js';
import { quotientSources } from '../../irreducible/spin-catalog/rows/Selection.js';
import type { OrdinaryCharacterSelector } from '../Types.js';
import { connected } from './Comparisons.js';
import type { SelectionSpinGroup, SpinSelectionMark } from './Types.js';

export function shape(coords: readonly OrbitCoordinate[], multiplier: 0 | 1) {
  const slots = coords.map(({ degree, sign, first, second, exchanged, quadratic }, i) => ({
    degree,
    sign,
    first,
    second,
    exchanged,
    ...(quadratic !== undefined && { quadratic }),
    increasing: i > 0 && samePool(coords[i - 1], coords[i]),
  }));
  return { kind: 'four-sets' as const, multiplier, slots };
}

export function counts(f: Pick<SpinCharacterFamily, 'capacities' | 'multiplicity'>) {
  const capacities = f.capacities.map((c) => ({
    ...capacity(c),
    exchanged: c.exchanged,
    ...(c.quadratic !== undefined && { quadratic: c.quadratic }),
  }));
  return { capacities, multiplicity: polynomial(f.multiplicity) };
}

export function returns(coords: readonly OrbitCoordinate[]) {
  return coords
    .map((c) => {
      let kind = 'GL';
      if (c.sign === -1) {
        kind = 'U';
      }
      let name = kind + c.degree;
      if (c.exchanged) {
        name += '*';
      }
      return name + '[' + c.first.join() + '|' + c.second.join() + ']';
    })
    .join(' ');
}

/** One ordered restriction, with the Clifford label on the full quotient. */
export interface SpinRow {
  readonly sources: readonly SpinCharacterFamily[];
  readonly member: number;
  readonly rational?: HalfSpinRowFamily;
}

export type SpinColumn = SpinClassFamily | HalfSpinClassFamily;
type Group = Extract<SelectionSpinGroup, { qMod8: number }>;

function image(g: Group): SpinImage {
  switch (g.kind) {
    case 'spin':
    case 'omega':
      return g.kind;
    case 'pomega':
      return 'projectiveOmega';
    default:
      return { quotient: g.quotient };
  }
}

function kernel(g: Group) {
  if ('quotient' in g) {
    return {
      kernel: { quotient: g.quotient, volumeIndex: dualVolumeIndex(g.dimension, g.quotient) },
    };
  }
  return {};
}

function* spectrum(g: Group): Generator<SpinRow, void, undefined> {
  const catalog = spinCharacterCatalog(g.dimension, g.qMod8, g.form);
  if (g.kind === 'half-spin') {
    for (const rational of catalog.halfSpinFamilies(g.quotient, g.coveringSign, g.dualFixedRank)) {
      yield { sources: rational.sources, member: rational.label.member, rational };
    }
    return;
  }
  const target = image(g);
  function* packets() {
    if (target === 'projectiveOmega' || typeof target !== 'string') {
      let quotient: 0 | 1 | 'projectiveOmega' = 'projectiveOmega';
      if (typeof target !== 'string') {
        quotient = target.quotient;
      }
      yield* quotientSources(catalog, quotient);
    } else {
      for (const family of catalog.families(target)) {
        yield [family];
      }
    }
  }
  for (const sources of packets()) {
    for (let member = 0; member < sources[0].rowCount; member++) {
      yield { sources, member };
    }
  }
}

export function describe(
  f: SpinCharacterFamily,
  member: number,
  parts: string[],
): SpinSelectionMark {
  const { source, coveringSign } = f;
  if (source.kind === 'paired') {
    let { label } = source;
    if (source.orderedCocycle !== undefined) {
      label = { ...label, diagonalCocycle: source.orderedCocycle };
    }
    const [a, b] = label.symbol;
    const pair = Math.floor(member / 2),
      spinor = (1 - 2 * (member % 2)) as 1 | -1;
    parts.push('(' + a.join() + ' | ' + b.join() + ')');
    if (label.exceptional !== undefined && label.exceptional.length > 0) {
      parts.push('i[' + label.exceptional.join() + ']');
    }
    if (label.orientation !== undefined) {
      parts.push('frame ' + label.orientation);
    }
    parts.push('pair ' + pair, 'spinor ' + spinor);
    return { kind: 'packet', coveringSign, member, pair, spinor, label };
  }
  const row = source.rows[member];
  const special = row.factors.find((f) => f.character === 'x');
  if (special !== undefined) {
    parts.push('i[' + special.partition.join() + ']');
  }
  if ('symbol' in row) {
    parts.push('(' + row.symbol[0].join() + ' | ' + row.symbol[1].join() + ')');
  } else {
    for (const [sign, core] of [
      ['+', row.residual],
      ['−', row.negative],
    ] as const) {
      if (core !== undefined) {
        parts.push(sign + core.rank + ' ' + (core.form ?? 'split') + ' #' + core.characterIndex);
      }
    }
  }
  if (row.orientation !== undefined) {
    parts.push('frame ' + row.orientation);
  }
  if (row.constituent !== undefined) {
    parts.push(row.constituent);
  }

  return { kind: 'restriction', coveringSign, member, row };
}

function* rows(g: Group): Generator<Entry<SpinRow>, void, undefined> {
  for (const native of spectrum(g)) {
    const { sources, member, rational } = native;
    const family = sources[0];
    const { source, coveringSign, coordinates } = family;
    const split = source.kind === 'paired';
    if ((split && g.sector === 'unsplit') || (!split && g.sector === 'split')) {
      continue;
    }
    const multiplier = Number(coveringSign === -1) as 0 | 1;
    const parts = [returns(coordinates)];
    const marks = sources.map((f) => describe(f, member, parts));
    if (rational) {
      const { label } = rational;
      marks.push({ kind: 'clifford', label, coveringSign });
      if (label.kind === 'extension') {
        parts.push('extension ' + label.sign);
      } else {
        parts.push('induced');
      }
    }
    const tests = sources.map(({ centre, eligibility }) => ({
      eligibility,
      ...(centre.volume !== undefined && { volume: centre.volume }),
    }));
    const inputs = coordinates.map((c, i) =>
      coordinate({ name: 'k' + (i + 1), modulus: c.modulus }),
    );
    yield {
      native,
      label: parts.join(' ').trim(),
      series: source.kind,
      inputs,
      marks,
      domain: { ...shape(coordinates, multiplier), sources: tests, ...kernel(g) },
      ...counts(rational ?? family),
      degree: polynomial((rational ?? family).degree),
    };
  }
}

function projected(
  g: Group,
  family: SpinClassFamily,
  rational?: HalfSpinImageFamily,
): Entry<SpinColumn> {
  const {
    coordinates,
    orderFour,
    projection,
    marks: { side, spinor, lift },
  } = family;
  const { orientation } = family.fusion.fibre;
  const marks: SpinSelectionMark[] = [{ kind: 'lift', side, spinor, lift, orientation }];
  const parts = [returns(coordinates)];
  if (orderFour) {
    parts.push('i');
  }
  const primaries = [];
  for (const b of projection.primary) {
    if ('eigenvalue' in b) {
      marks.push({ kind: 'cayley', ...b });
      parts.push(b.eigenvalue + ':[' + b.partition.join() + '](' + b.signs.join() + ')');
    } else {
      primaries.push(b);
    }
  }
  parts.push(orientation, 'side ' + side, 'spinor ' + spinor, 'lift ' + lift);

  if (rational) {
    marks.push({ kind: 'image', volume: 0, diagonal: rational.diagonal });
  }
  const native = rational ?? family;
  const { column, comparisons } = connected(family.projection.primary, family.residue);
  return {
    native,
    label: parts.join(' ').trim(),
    series: g.kind,
    marks,
    comparisons,
    inputs: coordinates.map(coordinate),
    domain: {
      ...shape(coordinates, 0),
      primaries,
      orderFour,
      ...kernel(g),
      ...(column.plusOne !== undefined && { connected: { ...column, plusOne: column.plusOne } }),
    },
    ...counts(native),
    centralizerOrder: polynomial(native.centralizerOrder),
  };
}

function* columns(g: Group): Generator<Entry<SpinColumn>, void, undefined> {
  const data = spinClassCatalog(g.dimension, g.qMod8, g.form);
  if (g.kind !== 'half-spin') {
    for (const f of data.families(image(g))) {
      yield projected(g, f);
    }
    return;
  }
  for (const f of data.halfSpinFamilies(g.quotient, g.volume, g.fixedDimension)) {
    if (f.volume === 0) {
      yield projected(g, f.image, f);
      continue;
    }
    const { fixed, orientation, orderFourPartition, negation, stabilizer, marks } = f;
    const { coordinates } = cyclicStarts(f);
    const { capacities } = orbitCounts(coordinates, 1, f.residue);
    const parts = ['nonlifting'];
    if (f.coordinates.length > 0) {
      parts.push(returns(f.coordinates));
    }
    if (orderFourPartition.length > 0) {
      parts.push('i[' + orderFourPartition.join() + ']');
    }
    if (fixed) {
      parts.push('±[' + fixed.partition.join() + '](' + fixed.signs.join() + ')');
    }
    parts.push('spinor ' + marks.spinor, 'lift ' + marks.lift);
    yield {
      native: f,
      label: parts.join(' '),
      series: g.kind,
      marks: [{ kind: 'nonlifting', volume: 1, ...marks }],
      inputs: coordinates.map((c, i) => coordinate({ name: 'x' + (i + 1), modulus: c.modulus })),
      domain: {
        ...shape(coordinates, 0),
        ...kernel(g),
        nonlifting: {
          ...(fixed !== undefined && { fixed }),
          orientation,
          orderFourPartition,
          negation,
          stabilizer,
          marks,
          returns: negativeReturns(f),
        },
      },
      ...counts({ capacities, multiplicity: f.multiplicity }),
      centralizerOrder: polynomial(f.centralizerOrder),
    };
  }
}

/** Resolve the central isogeny and characteristic before opening the two catalogs. */
export function spin(g: SelectionSpinGroup, maximumTerms?: number): OrdinaryCharacterSelector {
  const { dimension, form } = g;
  if (g.kind === 'half-spin' || g.kind === 'half-spin-image') {
    if (
      form !== 'split' ||
      dimension < 8 ||
      dimension % 4 !== 0 ||
      (g.quotient !== 0 && g.quotient !== 1)
    ) {
      throw new RangeError(
        'Half-spin requires quotient 0 or 1 in split dimension divisible by four, at least eight',
      );
    }
  }
  if ('characteristic' in g) {
    if ('volume' in g || 'coveringSign' in g || 'fixedDimension' in g || 'dualFixedRank' in g) {
      throw new RangeError('At two the central isogeny is bijective on rational points');
    }
    return orthogonalSelector(
      { kind: 'orthogonal', group: 'SO', dimension, form, characteristic: 2 },
      maximumTerms,
      g,
    );
  }
  spinDomain(dimension, g.qMod8, form);
  if (g.kind === 'half-spin') {
    if (g.volume !== undefined && g.volume !== 0 && g.volume !== 1) {
      throw new RangeError('Choose the fused image (0) or the nonlifting coset (1)');
    }
    checkFixedDimension(dimension, g.volume, g.fixedDimension);
    checkDualFixedRank(dimension, g.dualFixedRank);
    if (g.coveringSign !== undefined && g.coveringSign !== 1 && g.coveringSign !== -1) {
      throw new RangeError('The covering sign must be 1 or −1');
    }
  }
  if (g.sector !== undefined && !['unsplit', 'split', 'all'].includes(g.sector)) {
    throw new RangeError('Choose all restrictions, split packets or unsplit rows');
  }
  return selector(
    g,
    () => rows(g),
    () => columns(g),
    (r, c, pair) => evaluate(r, c, pair, maximumTerms),
  );
}
