import * as api from 'tschevie';
import { verifyCellsFixtures } from '../../test/fixtures/verify-hecke-cells.ts';

verifyCellsFixtures(api);
console.log('Installed exact weighted C-prime actions and all cell preorders passed');
