import {
  degree as e6,
  b as b6,
} from '../../unipotent/class-functions/irreducible/e6/WeylLabels.js';
import {
  degrees as e7,
  firstDegrees as b7,
} from '../../unipotent/class-functions/irreducible/e7/WeylLabels.js';
import { labels as e8 } from '../../unipotent/class-functions/irreducible/e8/WeylLabels.js';
import type { OrdinaryFamily, OrdinaryGroup } from '../index.js';
import { harishChandra } from './HarishChandra.js';
import { largeRee, titsParent } from './LargeRee.js';
import { mark, sign, type OrdinaryLabelNode as Node } from './Nodes.js';

/** The principal part of each local E-series is in its reflection-table order. */
function weylLabel(type: string, index: number): string | undefined {
  if (type.includes('E6') && index < e6.length) {
    return 'phi' + e6[index] + ',' + b6[index];
  }
  if (type.includes('E7') && index < e7.length) {
    return 'phi' + e7[index] + ',' + b7[index];
  }
  if (type.includes('E8') && index < e8.length) {
    return 'phi' + e8[index].join();
  }
  return undefined;
}

/** A Jordan label has a rational centralizer, a return and a local
 * unipotent label. Central lifts are independent of the local label. */
export function local(group: OrdinaryGroup, f: OrdinaryFamily, previous: boolean = false): Node[] {
  const d = f.domain;
  let label = f.label,
    centralizer: string | undefined,
    torus: string | undefined;
  if (d.kind === 'torus') {
    label = 'T';
  } else if (d.kind === 'smith' || d.kind === 'affine' || d.kind === 'exceptional-centre') {
    centralizer = d.centralizerType;
    label = label.replace(/\)#([01])(?=$|,)/g, ')fork($1)');
    if (f.side === 'character') {
      label = label.replace(/χ([1-9]\d*)/g, (original: string, n: string) => {
        const slot = Number(n);
        const principal = weylLabel(d.centralizerType, slot - 1);
        if (principal !== undefined || previous) {
          return principal ?? original;
        }
        return harishChandra(d.centralizerType, slot) ?? original;
      });
    }
    if (centralizer.toLowerCase() === group.kind) {
      centralizer = undefined;
    } else if (d.embedding !== undefined) {
      const { roots, twist } = d.embedding;
      let word = '1';
      if (twist.length !== 0) {
        word = 's' + twist.join('s');
      }
      if (centralizer === 'T' && label === '1') {
        label = 'T(' + word + ')';
        centralizer = undefined;
      } else {
        centralizer += '[' + roots.join() + ']';
        if (twist.length !== 0) {
          torus = 'F(' + word + ')';
        }
        if ('componentOrder' in d && d.componentOrder > 1) {
          centralizer += 'C' + d.componentOrder;
        }
      }
    } else if (f.series !== centralizer) {
      torus = f.series;
    }
  } else if (d.kind === 'triality') {
    centralizer = f.series;
    if (d.orbit.kind === 'regular') {
      torus = 'F(' + d.orbit.twist.join() + ')';
    }
  } else if (d.kind === 'tits') {
    if (previous) {
      label = d.parents
        .map((x) => x.type + '.' + x.label + '(' + x.residues.join() + ')')
        .join('/');
    } else {
      label = d.parents.map(titsParent).join('/');
    }
  } else if (!previous && d.kind === 'root-torus' && d.ree !== undefined) {
    ({ label, centralizer } = largeRee(d.ree.type, label));
  } else if (
    f.series !== group.kind &&
    f.series !== f.label &&
    f.series.toLowerCase() !== group.kind
  ) {
    centralizer = f.series;
  }
  const nodes: Node[] = [
    {
      kind: 'local',
      label,
      ...(centralizer !== undefined && { centralizer }),
      ...('embedding' in d && d.embedding !== undefined && { embedding: d.embedding }),
      ...(torus !== undefined && { torus }),
    },
  ];
  for (const m of f.marks) {
    switch (m.kind) {
      case 'component':
        nodes.push(mark('z' + m.order, m.exponent));
        break;
      case 'suzuki':
        if (previous || group.kind !== 'ree-f4') {
          nodes.push(mark(m.kind, sign(m.sign)));
        }
        break;
      case 'tits-constituent':
      case 'tits-lift':
      case 'split-flag':
      case 'transposition':
        nodes.push(mark(m.kind, sign(m.sign)));
        break;
      case 'triality':
        if (m.square !== undefined) {
          nodes.push(mark('O', m.square.plane));
        }
        break;
      case 'e6-column':
        if (m.determinant !== undefined) {
          nodes.push(mark('det', m.determinant));
        }
        if (m.regular !== undefined) {
          nodes.push(mark('reg', m.regular));
        }
        if (m.involution !== undefined) {
          nodes.push(mark('inv', sign(m.involution.sign)));
        }
        if (m.lift !== undefined) {
          nodes.push(mark('l', m.lift));
        }
        if (m.translation !== undefined) {
          nodes.push(mark('t', m.translation));
        }
        break;
      case 'e6-row':
      case 'e7-row':
        if (m.kind === 'e6-row' && m.centralExponent !== undefined) {
          nodes.push(mark('z', m.centralExponent));
        }
        if (m.constituent !== undefined) {
          nodes.push(mark('i', m.constituent));
        }
        break;
      case 'e7-column':
        nodes.push(mark('l', m.lift));
        if (m.translation !== undefined) {
          nodes.push(mark('t', m.translation.bit));
        }
        break;
    }
  }
  return nodes;
}
