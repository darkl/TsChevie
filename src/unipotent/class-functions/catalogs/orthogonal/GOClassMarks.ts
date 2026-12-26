import { effectiveRationalColumns } from '../../../classical/ClassicalFamily.js';
import { typeDSpringerData } from '../../../type-d/TypeDSpringer.js';
import { similitudeComponent } from '../../symbolic/SimilitudeComponents.js';
import {
  evenJordanForm,
  evenJordanLinearRank,
  evenJordanSelection,
  fullOrbit,
  orientations,
  type EvenBlock,
} from '../../symbolic/orthogonal/EvenOrthogonalJordanLabels.js';
import {
  orthogonalBlockChoices,
  selectOrthogonalBlock,
  type OrthogonalBlockChoice,
} from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { normalizedPrimary, primaryProfiles, primaryRank } from '../PrimaryProfiles.js';
import type { DecoratedTraceOrbit } from '../TraceOrbits.js';
import {
  evenBlockChoices,
  oddBlockChoices,
  orthogonalJordanBlocks,
} from './OrthogonalJordanData.js';
import type { GOClassCatalogOptions, GOClassMark, GOClassProfile } from './GOClassTypes.js';

type Block = OrthogonalBlockChoice;
type Pair = readonly [EvenBlock, EvenBlock];
type Profile = GOClassProfile;
type Primary = readonly DecoratedTraceOrbit[];

interface Domain extends GOClassCatalogOptions {
  readonly rank: number;
  readonly form: 'split' | 'nonsplit';
  readonly scope: 'all' | 'semisimple';
}

/** Fixed spaces in a common scalar frame. The first block alone represents a quadratic return. */
export interface GOMarkSelection {
  readonly primary: Primary;
  readonly blocks: Pair;
  readonly rationalMarks: readonly GOClassMark[];
  readonly canonical: boolean;
  readonly selfDualFixed: boolean;
}

const partners = new WeakMap<Block, Block>();

// Work in the vector Springer columns, even for native A-chain labels.
// The defect-0 mod 4 systems are precisely those trivial on −I.
function diagonal(block: EvenBlock): EvenBlock {
  if (!block || block.identity || block.form === undefined || block.orbit.labels.length === 2) {
    return block;
  }
  const saved = partners.get(block);
  if (saved) {
    return saved;
  }
  const rank = block.orbit.rank;
  const data = typeDSpringerData(rank, 0, false, block.form === 'nonsplit');
  const [geometric, component] = effectiveRationalColumns(data)[block.greenColumns[0]];
  const target = similitudeComponent(data, geometric, component, (s) => s.defect % 4 === 0);
  const column = block.greenColumns[0] - component + target;
  const partner = orthogonalBlockChoices(rank, block.form).find(
    (b) => b.greenColumns[0] === column,
  );
  if (!partner) {
    throw new Error('A diagonal similitude must preserve the orthogonal support');
  }
  partners.set(block, partner);
  partners.set(partner, block);
  return partner;
}

function key([plus, minus]: Pair): string {
  // Put occupied spaces first so a single block always has a positive-root representative.
  return JSON.stringify(
    [plus, minus].map((block) => {
      if (!block) {
        return [1];
      }
      return [0, block.orbit.rank, block.form, block.orbit.unipotentLabel];
    }),
  );
}

function properMark([plus, minus]: Pair): GOClassMark {
  return Object.freeze({
    kind: 'square',
    ...(plus && { plusOne: fullOrbit(plus) }),
    ...(minus && { minusOne: fullOrbit(minus) }),
    orientations: Object.freeze(orientations(plus, minus)),
  });
}

// The diagonal action is simultaneous. Negation exchanges the two factors
// only after taking this orbit. An odd pair has two discriminant choices
// exchanged by scaling both forms, with unchanged native odd labels.
function square(primary: Primary, plus: EvenBlock, minus: EvenBlock): GOMarkSelection {
  const direct: Pair = [plus, minus];
  const partner: Pair = [diagonal(plus), diagonal(minus)];
  const candidates: Pair[] = [direct, partner, [minus, plus], [partner[1], partner[0]]];
  const keys = candidates.map(key);
  const index = keys.indexOf([...keys].sort()[0]);
  const blocks = candidates[index];
  const [first, second] = blocks;
  const marks: GOClassMark[] = [];
  if (first && second && first.form === undefined) {
    for (const minusDiscriminant of [1, -1] as const) {
      marks.push(
        Object.freeze({
          kind: 'square-outer',
          plusOne: first.orbit,
          minusOne: second.orbit,
          minusDiscriminant,
        }),
      );
    }
  } else {
    marks.push(properMark(blocks));
    if (keys[0] !== keys[1]) {
      marks.push(properMark(candidates[index ^ 1]));
    }
  }
  return {
    primary,
    blocks,
    rationalMarks: Object.freeze(marks),
    canonical: index === 0,
    selfDualFixed: keys[0] === keys[2] || keys[0] === keys[3],
  };
}

function quadratic(primary: Primary, block: EvenBlock): GOMarkSelection {
  let mark: GOClassMark;
  if (!block) {
    mark = { kind: 'nonsquare' };
  } else if (block.form === undefined) {
    mark = { kind: 'nonsquare-outer', exchanged: block.orbit };
  } else {
    mark = { kind: 'nonsquare', exchanged: fullOrbit(block) };
  }
  return {
    primary,
    blocks: [block, undefined],
    rationalMarks: Object.freeze([Object.freeze(mark)]),
    canonical: true,
    selfDualFixed: true,
  };
}

/** Normalize an individual rooted profile without traversing lower-rank families. */
export function goMarkSelection(domain: Domain, input: Profile): GOMarkSelection {
  const primary = normalizedPrimary(input.primary);
  const remaining = domain.rank - primary.reduce((sum, p) => sum + primaryRank(p), 0);
  if (remaining < 0) {
    throw new RangeError('The signed primaries exceed the GO rank');
  }
  if (input.kind === 'square') {
    if (
      'returnLabel' in input ||
      'minusDiscriminant' in input ||
      evenJordanLinearRank(domain.rank, input) !== domain.rank - remaining
    ) {
      throw new RangeError('The two even spaces and the signed primaries must fill the GO rank');
    }
    let orientation = input.orientation;
    if (!input.plusOne && !input.minusOne) {
      orientation ??= 'even';
    }
    const { plus, minus } = evenJordanSelection(
      { ...input, ...(orientation && { orientation }) },
      primary,
      domain.form,
    );
    return square(primary, plus, minus);
  }

  if ('orientation' in input) {
    throw new RangeError('An SO orientation belongs only to a proper square isometry profile');
  }
  if (input.kind === 'square-outer') {
    const { plusOne, minusOne, minusDiscriminant = 1 } = input;
    if (
      'returnLabel' in input ||
      (minusDiscriminant !== 1 && minusDiscriminant !== -1) ||
      !Number.isSafeInteger(plusOne?.rank) ||
      !Number.isSafeInteger(minusOne?.rank) ||
      plusOne.rank < 0 ||
      minusOne.rank < 0 ||
      'form' in plusOne ||
      'form' in minusOne ||
      plusOne.rank + minusOne.rank + 1 !== remaining
    ) {
      throw new RangeError('Choose two odd spaces of the remaining dimension and a discriminant');
    }
    return square(
      primary,
      selectOrthogonalBlock(plusOne.rank, plusOne.unipotentLabel),
      selectOrthogonalBlock(minusOne.rank, minusOne.unipotentLabel),
    );
  }

  if (
    'plusOne' in input ||
    'minusOne' in input ||
    'minusDiscriminant' in input ||
    (input.kind !== 'nonsquare' && input.kind !== 'nonsquare-outer') ||
    (input.kind === 'nonsquare-outer') !== (remaining % 2 === 1)
  ) {
    throw new RangeError('The return dimension determines the nonsquare GO component');
  }
  if (remaining === 0) {
    if (input.returnLabel !== undefined || evenJordanForm(primary) !== domain.form) {
      throw new RangeError('With no return, the free primaries must have the ambient Witt form');
    }
    return quadratic(primary, undefined);
  }
  let form: Block['form'];
  if (remaining % 2 === 0) {
    form = evenJordanForm(primary, domain);
  }
  return quadratic(
    primary,
    selectOrthogonalBlock(Math.floor(remaining / 2), input.returnLabel, form),
  );
}

/** Stream the two SO/O components, then one isometry orbit per quadratic return. */
export function* goMarkSelections(domain: Domain): Generator<GOMarkSelection, void, undefined> {
  const { rank, scope, multiplierSquareClass, determinantSign } = domain;
  if (multiplierSquareClass !== 'nonsquare') {
    if (determinantSign !== -1) {
      for (const { primary, plus, minus } of orthogonalJordanBlocks(
        rank,
        scope,
        evenBlockChoices,
        evenBlockChoices,
      )) {
        if (evenJordanForm(primary, plus, minus) === domain.form) {
          const selection = square(primary, plus, minus);
          if (selection.canonical) {
            yield selection;
          }
        }
      }
    }
    if (determinantSign !== 1) {
      for (const { primary, plus, minus } of orthogonalJordanBlocks(
        rank - 1,
        scope,
        oddBlockChoices,
        oddBlockChoices,
      )) {
        const selection = square(primary, plus, minus);
        if (selection.canonical) {
          yield selection;
        }
      }
    }
  }

  if (multiplierSquareClass === 'square') {
    return;
  }
  for (let dimension = 0; dimension <= rank; dimension++) {
    const even = dimension % 2 === 0;
    if ((even && determinantSign === -1) || (!even && determinantSign === 1)) {
      continue;
    }
    for (const primary of primaryProfiles(rank - dimension, scope)) {
      if (dimension === 0) {
        if (evenJordanForm(primary) === domain.form) {
          yield quadratic(primary, undefined);
        }
        continue;
      }
      let form: Block['form'];
      if (even) {
        form = evenJordanForm(primary, domain);
      }
      for (const block of orthogonalBlockChoices(
        Math.floor(dimension / 2),
        form,
        scope === 'semisimple',
      )) {
        yield quadratic(primary, block);
      }
    }
  }
}
