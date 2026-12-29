import {
  possibleOrdinaryClassFusions,
  possibleOrdinaryPowerMaps,
  ordinaryCharacterTable,
  ordinaryClassFusion,
  ordinaryCyclicRestriction,
  type OrdinaryClassInput,
} from 'tschevie';
import type {
  CyclotomicNumber,
  OrdinaryCharacterTable,
  OrdinaryCharacterRow,
  OrdinaryClassColumn,
  OrdinaryConstituent,
  OrdinaryCyclicRestriction,
  OrdinaryFusionSearchResult,
  OrdinaryPowerEntry,
  OrdinaryPowerSearchResult,
} from 'tschevie/characters';

const T: OrdinaryCharacterTable = ordinaryCharacterTable({
  order: 1,
  columns: [{ label: 'e', order: 1, classSize: 1 }],
  rows: [{ label: 'one', values: [1] }],
});
const row: OrdinaryCharacterRow = T.row('one');
const column: OrdinaryClassColumn = T.column('e');
const exact: CyclotomicNumber = T.value(row.index, column.index);
const terms: readonly OrdinaryConstituent[] = T.constant(exact).decompose();
const cyclic: OrdinaryCyclicRestriction = ordinaryCyclicRestriction(T, 'one', column.index, {
  maxOrder: 10n,
});
const spectrum: readonly bigint[] = cyclic.multiplicities();
const trace: CyclotomicNumber = cyclic.value(0n);
// @ts-expect-error Unresolved labels can coexist with known traces.
const forcedClass: bigint = cyclic.knownClass(2n);
// @ts-expect-error A missing divisor value requires an explicit check.
const forcedTrace: CyclotomicNumber = cyclic.knownValue(-2);
// @ts-expect-error Eigenvalue multiplicities are immutable exact integers.
cyclic.multiplicities()[0] = 0n;
// @ts-expect-error Exponents are integers, distinct from class labels.
cyclic.multiplicity('e');
const f = ordinaryClassFusion(T, T, ['e']);
const search: OrdinaryFusionSearchResult = possibleOrdinaryClassFusions(T, T, {
  partial: [['e', 0n]],
  maxWork: 100n,
});
const squares: OrdinaryPowerSearchResult = possibleOrdinaryPowerMaps(T, 2n, {
  partial: [['e', 0]],
  maxResults: 1,
});
const entry: OrdinaryPowerEntry = squares.entry('e');
// @ts-expect-error A search may leave this image unresolved.
const unique: bigint = entry.forced;
// @ts-expect-error Candidate images are immutable.
squares.maps[0][0] = 0n;
// @ts-expect-error Exponents must be exact integers.
possibleOrdinaryPowerMaps(T, '2');
// @ts-expect-error Candidate arrays are immutable.
search.fusions.push(f);
// @ts-expect-error Limits require exact integer arguments.
possibleOrdinaryClassFusions(T, T, { maxNodes: '100' });
// @ts-expect-error Each alternative is an exact class index or label.
possibleOrdinaryClassFusions(T, T, { partial: [[true]] });
// @ts-expect-error Each class needs its size or its centralizer.
const missingSize: OrdinaryClassInput = { label: 'e', order: 1 };
// @ts-expect-error No implicit approximation.
const approximate: number = exact;
// @ts-expect-error The class and character axes carry distinct information.
const invalid: OrdinaryCharacterRow = column;
// @ts-expect-error Optional powers can be unresolved.
const power: bigint = T.knownPower('e', 2);
// @ts-expect-error Coordinates may be nonreal.
const integer: bigint = T.character(0).multiplicity(0);
// @ts-expect-error No parsing strings as complex values.
T.classFunction(['1']);
// @ts-expect-error Both the supplied map and its checked images are immutable through the API.
f.images[0] = 0n;
// @ts-expect-error Metadata snapshots are read-only.
terms[0].multiplicity = 1n;
