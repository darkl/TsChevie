import { ambientModel } from './AmbientPoints.js';
import { splitG2Catalog } from '../../irreducible/g2/Catalog.js';
import { polynomial } from '../Exact.js';
import { chart, residues, rationalMatrix, torusCatalog } from '../Tori.js';
import type { OrdinaryGroup } from '../Types.js';

export function splitG2(group: Extract<OrdinaryGroup, { kind: 'g2' }>) {
  const data = splitG2Catalog(group);
  return torusCatalog(
    group,
    () => data,
    (entry, prefix) => {
      const d = entry.domain;
      const marks = [];
      if ('mark' in entry && entry.mark !== undefined) {
        marks.push(entry.mark);
      }
      return {
        series: d.series,
        inputs: residues(d, prefix),
        multiplicity: polynomial(d.multiplicity),
        marks,
        model: ambientModel(d),
        domain: {
          kind: 'root-torus',
          chart: chart(d),
          exclusions: rationalMatrix(d.exclusions),
          actions: d.actions.map(rationalMatrix),
        },
      };
    },
  );
}
