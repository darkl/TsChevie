import { spinDomain } from '../irreducible/spin-catalog/CatalogDomain.js';
import { primaryBlockSize } from '../catalogs/PrimaryProfiles.js';
import { orthogonalBlockChoices } from '../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { quadraticSigns } from '../irreducible/signed/SignedSpinDomain.js';
import { returnBlock } from '../irreducible/ordinary-return/ReturnPoint.js';
import {
  spinClassCatalog,
  type SpinClassFamily,
} from '../irreducible/spin-catalog/classes/SpinClassCatalog.js';
import {
  spinCharacterCatalog,
  type SpinCharacterFamily,
} from '../irreducible/spin-catalog/rows/SpinCharacterCatalog.js';
import { samePool, type OrbitCoordinate } from '../irreducible/spin-catalog/DualOrbits.js';
import { coordinate, capacity } from './Primary.js';
import { polynomial } from './Exact.js';
import { selector, type Entry } from './Selection.js';
import { restriction, type SpinColumn, type SpinRow } from './SpinValues.js';
import type { ConnectedComparison, SelectionSpinGroup, SpinSelectionMark } from './SpinTypes.js';

function shape(coords: readonly OrbitCoordinate[], multiplier: 0 | 1) {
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

function counts(f: SpinCharacterFamily | SpinClassFamily) {
  const capacities = f.capacities.map((c) => ({
    ...capacity(c),
    exchanged: c.exchanged,
    ...(c.quadratic !== undefined && { quadratic: c.quadratic }),
  }));
  return { capacities, multiplicity: polynomial(f.multiplicity) };
}

function returns(coords: readonly OrbitCoordinate[]) {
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

function* rows(g: SelectionSpinGroup): Generator<Entry<SpinRow>, void, undefined> {
  const data = spinCharacterCatalog(g.dimension, g.qMod8, g.form);
  for (const family of data.families(g.kind)) {
    const { coordinates, source, coveringSign } = family;
    if (source.kind === 'paired') {
      continue;
    }
    let multiplier: 0 | 1 = 0;
    if (source.kind === 'faithful') {
      multiplier = 1;
    }
    const domain = shape(coordinates, multiplier);
    const inputs = coordinates.map((c, i) =>
      coordinate({ name: 'k' + (i + 1), modulus: c.modulus }),
    );
    for (const [member, row] of source.rows.entries()) {
      const parts = [returns(coordinates)];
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
            parts.push(
              sign + core.rank + ' ' + (core.form ?? 'split') + ' #' + core.characterIndex,
            );
          }
        }
      }
      if (row.orientation !== undefined) {
        parts.push('frame ' + row.orientation);
      }
      if (row.constituent !== undefined) {
        parts.push(row.constituent);
      }
      yield {
        native: { family, source, member },
        label: parts.join(' ').trim(),
        series: source.kind,
        inputs,
        domain,
        ...counts(family),
        degree: polynomial(family.degree),
        marks: [{ kind: 'restriction', coveringSign, member, row }],
      };
    }
  }
}

// On the odd positive space a partition can admit several connected
// origins. Keep the comparison separate from the Cayley determinants.
function connected(family: SpinClassFamily) {
  const comparisons: ConnectedComparison[] = [];
  const column: { plusOne?: string; minusOne?: string } = {};
  if (family.dimension % 2 !== 0) {
    for (const block of family.projection.primary) {
      if (!('eigenvalue' in block)) {
        continue;
      }
      let slot: ConnectedComparison['slot'] = 'plusOne';
      let choices: readonly string[];
      if (block.eigenvalue === -1) {
        slot = 'minusOne';
        choices = returnBlock(block, quadraticSigns(BigInt(family.residue))).orbit.labels;
      } else {
        const rank = (primaryBlockSize(block) - 1) / 2;
        choices = orthogonalBlockChoices(rank)
          .filter((c) => c.orbit.partition.join() === block.partition.join())
          .flatMap((c) => c.orbit.labels);
      }
      if (choices.length === 0) {
        throw new Error('Missing connected orthogonal column');
      }
      if (choices.length === 1) {
        column[slot] = choices[0];
      } else {
        comparisons.push({ slot, choices });
      }
    }
  }
  return { comparisons, column };
}

function* columns(g: SelectionSpinGroup): Generator<Entry<SpinColumn>, void, undefined> {
  const data = spinClassCatalog(g.dimension, g.qMod8, g.form);
  for (const family of data.families(g.kind)) {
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
    const { column, comparisons } = connected(family);
    yield {
      native: { family, column },
      label: parts.join(' ').trim(),
      series: g.kind,
      marks,
      comparisons,
      inputs: coordinates.map(coordinate),
      domain: { ...shape(coordinates, 0), primaries, orderFour },
      ...counts(family),
      centralizerOrder: polynomial(family.centralizerOrder),
    };
  }
}

export function spin(g: SelectionSpinGroup) {
  spinDomain(g.dimension, g.qMod8, g.form);
  if (g.sector !== 'unsplit') {
    throw new RangeError('Choose the unsplit Spin restriction sector');
  }
  return selector(
    g,
    () => rows(g),
    () => columns(g),
    restriction,
  );
}
