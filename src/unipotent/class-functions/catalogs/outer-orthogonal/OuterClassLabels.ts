import { evenJordanForm } from '../../symbolic/orthogonal/EvenOrthogonalJordanLabels.js';
import { outerUnipotentFixed } from '../../irreducible/full-orthogonal/OuterClasses.js';
import {
  outerComponentBits,
  outerComponentBlocks,
  type OuterGeometricParameter,
  outerFixedComponentCoordinates,
  outerFixedParameter,
  outerFixedSummands,
  outerRationalFixed,
} from '../../irreducible/full-orthogonal/OuterClassMarks.js';
import {
  evenOrthogonalOuterSpringerData,
  type EvenOrthogonalOuterSpringerData,
} from '../../irreducible/full-orthogonal/OuterSpringer.js';
import type { OrthogonalOuterSummand } from '../../irreducible/full-orthogonal/OuterTypes.js';
import {
  orthogonalCoreGroup,
  type OrthogonalCharacterDomain,
} from '../../irreducible/orthogonal/OrthogonalCharacterDomain.js';
import { normalizedPrimary, primaryProfiles, primaryRank } from '../PrimaryProfiles.js';
import type {
  EvenOrthogonalOuterMark,
  EvenOrthogonalOuterProfile,
  EvenOrthogonalOuterShape,
} from './OuterClassTypes.js';

type Form = OrthogonalOuterSummand['form'];
type Blocks = readonly (readonly number[])[];

/** A family label with the actual orthogonal complement of its reciprocal primaries. */
export interface OuterFamilyLabel {
  readonly primary: EvenOrthogonalOuterProfile['primary'];
  readonly fixed: EvenOrthogonalOuterMark;
  readonly fixedRank: number;
  readonly fixedForm: Form;
  readonly blocks: Blocks;
  readonly summands: readonly OrthogonalOuterSummand[];
}

type Complement = Pick<OuterFamilyLabel, 'primary' | 'fixedRank' | 'fixedForm'>;

function complement(
  domain: OrthogonalCharacterDomain,
  input: EvenOrthogonalOuterProfile['primary'],
): Complement {
  const primary = normalizedPrimary(input);
  const fixedRank = primary.reduce((rank, b) => rank - primaryRank(b), domain.rank);
  if (fixedRank < 1) {
    throw new RangeError('A Dickson-odd class needs a nonempty fixed primary');
  }
  return { primary, fixedRank, fixedForm: evenJordanForm(primary, domain) };
}

function requireList(input: readonly number[] | readonly boolean[], name: string): void {
  if (!Array.isArray(input)) {
    throw new RangeError(`Supply ${name} as an array`);
  }
}

function fixedShape(parts: readonly number[], rank: number) {
  requireList(parts, 'the fixed partition');
  if (
    parts.length % 2 !== 1 ||
    parts.some((h) => !Number.isSafeInteger(h) || h < 1) ||
    parts.reduce((sum, h) => sum + h, 0) !== 2 * rank
  ) {
    throw new RangeError(
      'An outer partition needs an odd number of parts filling the fixed primary',
    );
  }

  const counts = new Map<number, number>();
  for (const h of parts) {
    counts.set(h, (counts.get(h) ?? 0) + 1);
  }
  const choices: number[] = [];
  for (const [h, count] of counts) {
    if (h % 2 === 1 && count % 2 !== 0) {
      throw new RangeError('An odd part needs even multiplicity');
    }
    if (h % 2 === 0 && count % 2 === 0) {
      choices.push(h);
    }
  }

  const partition = Object.freeze([...parts].sort((a, b) => b - a));
  choices.sort((a, b) => a - b);

  function select(zeros: readonly number[]): OuterGeometricParameter {
    requireList(zeros, 'the epsilon-zero sizes');
    if (new Set(zeros).size !== zeros.length || zeros.some((h) => !choices.includes(h))) {
      throw new RangeError('Epsilon zero selects distinct even sizes with even multiplicity');
    }
    return { partition, epsilonZeroParts: Object.freeze([...zeros].sort((a, b) => a - b)) };
  }

  return { choices, select };
}

function markedLabel(
  base: Complement,
  support: OuterGeometricParameter,
  blocks: Blocks,
  coordinates: readonly boolean[],
): OuterFamilyLabel {
  requireList(coordinates, 'the component coordinates');
  if (
    coordinates.length !== blocks.length - 1 ||
    coordinates.some((bit) => typeof bit !== 'boolean')
  ) {
    throw new RangeError('Supply one binary coordinate per component block except the last');
  }
  const fixed = Object.freeze({
    ...support,
    componentCoordinates: Object.freeze([...coordinates]),
  });
  const summands = outerRationalFixed(fixed, blocks, fixed.componentCoordinates, base.fixedForm);
  return { ...base, fixed, blocks, summands };
}

/** Resolve one family directly, without listing any other geometric supports. */
export function outerFamilyLabel(
  domain: OrthogonalCharacterDomain,
  profile: EvenOrthogonalOuterProfile,
): OuterFamilyLabel {
  const base = complement(domain, profile.primary);
  const { fixed } = profile;
  if (fixed !== undefined && typeof fixed !== 'string' && 'partition' in fixed) {
    const p = fixedShape(fixed.partition, base.fixedRank).select(fixed.epsilonZeroParts);
    return markedLabel(base, p, outerComponentBlocks(p), fixed.componentCoordinates);
  }

  const { fixedRank, fixedForm } = base;
  const selected = outerUnipotentFixed(
    { kind: 'even-field', cycles: [], fixed },
    fixedRank,
    fixedForm,
  );
  const summands = outerFixedSummands(selected, fixedRank, fixedForm);
  const p = outerFixedParameter(summands);
  const support = {
    partition: Object.freeze(p.partition),
    epsilonZeroParts: Object.freeze(p.epsilonZeroParts),
  };
  const blocks = outerComponentBlocks(support);
  const coordinates = outerFixedComponentCoordinates(summands, blocks, fixedForm);
  return markedLabel(base, support, blocks, coordinates);
}

function* bitPatterns(length: number): Generator<readonly boolean[], void, undefined> {
  const bound = 2n ** BigInt(length);
  for (let code = 0n; code < bound; code++) {
    yield outerComponentBits(code, length);
  }
}

/** All rational refinements of a single partition, optionally with epsilon already known. */
export function* outerRefinements(
  domain: OrthogonalCharacterDomain,
  shape: EvenOrthogonalOuterShape,
): Generator<OuterFamilyLabel, void, undefined> {
  const base = complement(domain, shape.primary);
  const { partition, epsilonZeroParts } = shape.fixed;
  const { choices, select } = fixedShape(partition, base.fixedRank);
  let bits = 0;
  if (epsilonZeroParts === undefined) {
    bits = choices.length;
  }
  for (const flags of bitPatterns(bits)) {
    const p = select(epsilonZeroParts ?? choices.filter((_, i) => flags[i]));
    const blocks = outerComponentBlocks(p);
    for (const coordinates of bitPatterns(blocks.length - 1)) {
      yield markedLabel(base, p, blocks, coordinates);
    }
  }
}

/** Share the marked local catalogs across all primary profiles of the same complementary type. */
export class OuterLocalLabels {
  readonly #locals = new Map<string, EvenOrthogonalOuterSpringerData>();

  /** Native Springer coordinates on the one-space, with its actual rational form. */
  springer(rank: number, form: Form): EvenOrthogonalOuterSpringerData {
    const key = JSON.stringify([rank, form]);
    let data = this.#locals.get(key);
    if (data === undefined) {
      const group = orthogonalCoreGroup(true, { rank, form, characterIndex: 0 });
      data = evenOrthogonalOuterSpringerData(group);
      this.#locals.set(key, data);
    }
    return data;
  }

  /** Traverse each marked fixed primary once per unordered multiset of trace decorations. */
  *labels(domain: OrthogonalCharacterDomain): Generator<OuterFamilyLabel, void, undefined> {
    for (let fixedRank = 1; fixedRank <= domain.rank; fixedRank++) {
      for (const primary of primaryProfiles(domain.rank - fixedRank)) {
        const fixedForm = evenJordanForm(primary, domain);
        const data = this.springer(fixedRank, fixedForm);
        for (const rational of data.rationalClasses) {
          const support = data.geometricClasses[rational.geometricClass];
          const fixed = Object.freeze({
            partition: support.partition,
            epsilonZeroParts: support.epsilonZeroParts,
            componentCoordinates: rational.componentCoordinates,
          });
          const summands = outerFixedSummands(rational.parameter.fixed, fixedRank, fixedForm);
          yield { primary, fixed, fixedRank, fixedForm, blocks: support.componentBlocks, summands };
        }
      }
    }
  }
}
