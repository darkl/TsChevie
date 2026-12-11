import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { ClassicalBCUnipotentFamily } from '../../../classical/ClassicalBCProvider.js';
import { classicalSpringerData } from '../../../classical/springer/ClassicalSpringer.js';
import type {
  SymbolicSelfDualUnipotentOrbit,
  SymbolicUnipotentClass,
  SymplecticSelfDualBlock,
} from '../ConstrainedExpressionTypes.js';

const providers = new Map<string, ClassicalBCUnipotentFamily>();

/** One Sp rational column, with its exact partner under a nonsquare similitude. */
export interface SymplecticBlockClass {
  readonly provider: ClassicalBCUnipotentFamily;
  readonly column: number;
  readonly label: string;
  readonly partner: string;
  readonly identity: boolean;
}

/** Keep geometric metadata lazy; Green factors are requested only by a nonidentity coefficient. */
function blockProvider(rank: number, characteristic: 0 | 2): ClassicalBCUnipotentFamily {
  const key = `${rank}:${characteristic}`;
  let provider = providers.get(key);
  if (provider === undefined) {
    provider = new ClassicalBCUnipotentFamily(rootdatum('sp', 2 * rank), characteristic, 'C');
    providers.set(key, provider);
  }
  return provider;
}

/** Exact rational labels in the selected characteristic; metadata access leaves Green and ICC factors lazy. */
export function symplecticBlockLabels(rank: number, characteristic: 0 | 2 = 0): readonly string[] {
  return blockProvider(rank, characteristic).columnNames;
}

/**
 * In odd characteristic the CSp fusion kernel annihilates precisely those
 * component characters trivial on Z(Sp): their relative ranks have even
 * codimension. It has order one or two. Its nonidentity element translates
 * the elementary component basis. This derives the diagonal action in the
 * existing Springer coordinates, without interpreting printed label suffixes.
 * Over q^2 every base-field multiplier is a square, so that action is trivial.
 */
export function symplecticBlockClass(
  rank: number,
  degree: number,
  characteristic: 0 | 2,
  selection?: SymbolicUnipotentClass,
): SymplecticBlockClass {
  const provider = blockProvider(rank, characteristic);
  let column = provider.rationalClasses.findIndex(([c]) =>
    provider.geometricClasses[c].partition.every((part) => part === 1),
  );
  if (selection !== undefined) {
    column = provider.columnNames.indexOf(selection.label);
  }
  if (column < 0) {
    throw new RangeError(
      'Select an exact rational Sp unipotent label in the recorded characteristic',
    );
  }
  const [geometric, component] = provider.rationalClasses[column];
  let partner = component;
  if (characteristic === 0 && degree % 2 !== 0) {
    const data = classicalSpringerData('C', rank, false, characteristic);
    const characters = data.series
      .filter((series) => (rank - series.relativeRank) % 2 === 0)
      .flatMap((series) =>
        series.localSystems.filter(([c]) => c === geometric).map(([, chi]) => chi),
      );
    const matrix = data.classes[geometric].componentCharacters;
    const kernel = Array.from({ length: matrix.length }, (_, i) => i).filter((i) =>
      characters.every((chi) => matrix[chi][i] === 1n),
    );
    if (kernel[0] !== 0 || (kernel.length !== 1 && kernel.length !== 2)) {
      throw new Error(
        'The symplectic central quotient must have component kernel of order one or two',
      );
    }
    if (kernel.length === 2) {
      partner = Number(BigInt(component) ^ BigInt(kernel[1]));
    }
  }
  const partnerColumn = provider.rationalClasses.findIndex(
    ([c, j]) => c === geometric && j === partner,
  );
  if (partnerColumn < 0) {
    throw new Error('A simultaneous similitude must retain a rational Sp component');
  }
  return Object.freeze({
    provider,
    column,
    label: provider.columnNames[column],
    partner: provider.columnNames[partnerColumn],
    identity: provider.geometricClasses[geometric].partition.every((part) => part === 1),
  });
}

/**
 * Descend a tuple by one common base-field multiplier, not independent CSp
 * quotients of its blocks. The canonical tuple list retains rational classes
 * on which ordinary Green functions can coincide. No coefficients are summed.
 */
export function selfDualUnipotentOrbit(
  blocks: readonly SymplecticSelfDualBlock[],
  characteristic: 0 | 2,
  similitude: boolean,
): {
  readonly classes: readonly SymplecticBlockClass[];
  readonly orbit: SymbolicSelfDualUnipotentOrbit;
} {
  const classes = blocks.map((block) =>
    symplecticBlockClass(
      block.rank,
      block.element.field.degree,
      characteristic,
      block.unipotentClass,
    ),
  );
  const first = classes.map((choice) => choice.label);
  const representatives = [first];
  const partner = classes.map((choice) => choice.partner);
  if (similitude && partner.some((label, i) => label !== first[i])) {
    representatives.push(partner);
  }
  representatives.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  return Object.freeze({
    classes: Object.freeze(classes),
    orbit: Object.freeze({
      characteristic,
      representatives: Object.freeze(representatives.map((labels) => Object.freeze(labels))),
    }),
  });
}
