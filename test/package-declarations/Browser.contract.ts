import type { OrdinaryCharacterSelector, OrdinaryTypeAChoice } from 'tschevie';
import { loadOrdinaryCharacterSelector, loadOrdinaryTypeABranches } from 'tschevie/ordinary';
import { ordinarySelectionGroups, type OrdinaryGroupChoice } from 'tschevie/ordinary/groups';
import { greenTable } from 'tschevie/green';
import { HeckeAlgebra } from 'tschevie/hecke/algebra';

const choice: OrdinaryGroupChoice = ordinarySelectionGroups()[0];
const opened: OrdinaryCharacterSelector = await loadOrdinaryCharacterSelector(choice.group);
const branches: readonly OrdinaryTypeAChoice[] = await loadOrdinaryTypeABranches({
  kind: 'su',
  dimension: 3,
});
const table: typeof import('tschevie').greenTable = greenTable;
const algebra: typeof import('tschevie').HeckeAlgebra = HeckeAlgebra;
// @ts-expect-error The lazy API has the same discriminated group types as the synchronous one.
await loadOrdinaryCharacterSelector({ kind: 'e8', qMod15: 3 });
// @ts-expect-error Wait for the provider before querying classes.
loadOrdinaryCharacterSelector(choice.group).classes();
