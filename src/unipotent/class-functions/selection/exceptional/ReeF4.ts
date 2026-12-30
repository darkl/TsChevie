import { ambientModel } from './AmbientPoints.js';
import { reeF4Catalog } from '../../irreducible/ree-f4/Catalog.js';
import { reeOrbitActions } from '../../irreducible/ree-f4/Parameters.js';
import { inField } from '../../irreducible/ree-f4/Tori.js';
import { suzukiSign, unitaryExponent } from '../../irreducible/ree-f4/Green.js';
import { polynomial } from '../Exact.js';
import type { OrdinaryMark, OrdinaryReeField } from '../Types.js';
import { chart, rationalMatrix, residues, torusCatalog } from '../Tori.js';

/** Apply the first transport for regularity and retain the native
 * torus sum over all transports for ordinary values. */
export function reeF4(group: OrdinaryReeField) {
  return torusCatalog(
    group,
    () => reeF4Catalog(group),
    (entry, prefix) => {
      const d = entry.domain;
      const first = d.charts[0];
      const action = reeOrbitActions(d);
      const marks: OrdinaryMark[] = [];
      const direction = suzukiSign(entry);
      if (direction === 1 || direction === -1) {
        marks.push({ kind: 'suzuki', sign: direction });
      }
      const exponent = unitaryExponent(entry);
      if (exponent !== undefined) {
        marks.push({ kind: 'component', order: 3, exponent });
      }
      return {
        series: d.type + ':' + d.factor,
        inputs: residues(d, prefix),
        multiplicity: polynomial(d.multiplicity),
        marks,
        model: ambientModel(d),
        domain: {
          kind: 'root-torus',
          ree: { type: d.type, factor: d.factor },
          chart: chart({
            numerator: first.numerator.map((row) => row.map(inField)),
            denominator: inField(first.denominator),
          }),
          exclusions: rationalMatrix(d.exclusions),
          actions: action.matrices?.map(rationalMatrix) ?? [],
          ...(action.powers !== undefined && { powers: action.powers.map(polynomial) }),
        },
      };
    },
  );
}
