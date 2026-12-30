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
import { evenE7Class } from './EvenE7.js';
import { e6Class, e7Class } from '../ExceptionalClasses.js';
import { weylReturn } from './WeylReturn.js';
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

function componentNames(label: string, three: boolean) {
  return label.replace(
    /(^|,)([^,:]+):([012])(?=$|,|@)/g,
    (_s: string, separator: string, name: string, i: string) =>
      separator + e7Class(name, Number(i), three),
  );
}

/** A Jordan label has a rational centralizer, a return and a local
 * unipotent label. Central lifts are independent of the local label. */
export function local(
  group: OrdinaryGroup,
  f: OrdinaryFamily,
  previous: boolean = false,
  compact: boolean = !previous,
): Node[] {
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
    if (!previous && f.side === 'class') {
      if (centralizer.includes('E6')) {
        const regular = f.marks.some((m) => m.kind === 'e6-column' && m.regular !== undefined);
        label = label.replace(/\bu(\d+)\b/g, (s: string, k: string) => {
          if (regular) {
            return 'E6';
          }
          return e6Class(group, Number(k)) ?? s;
        });
      }
      if (centralizer.includes('E7')) {
        if (group.kind === 'e7' && group.characteristic === 0) {
          label = componentNames(label, group.qMod12 % 3 === 0);
        } else if (group.kind === 'e8' && 'qMod60' in group) {
          label = componentNames(label, group.qMod60 % 3 === 0);
        } else if (group.kind === 'e7' || group.kind === 'e8') {
          label = label.split(',').map(evenE7Class).join(',');
        }
      }
    }
    if (centralizer.toLowerCase() === group.kind) {
      centralizer = undefined;
    } else if (d.embedding !== undefined) {
      const { roots, twist } = d.embedding;
      let word = '1';
      if (twist.length !== 0) {
        word = 's' + twist.join('s');
      }
      let stabilizer = '';
      if (
        compact &&
        d.kind === 'exceptional-centre' &&
        (group.kind === 'e6' || group.kind === 'e7')
      ) {
        ({ word, stabilizer } = weylReturn(Number(group.kind[1]), d));
      }
      if (centralizer === 'T' && label === '1') {
        // On odd E7 a disconnected torus can precede its connected
        // locus, which retains the same unqualified legacy spelling.
        if (compact && group.kind === 'e7' && group.characteristic === 0 && stabilizer === '') {
          stabilizer = 'C1';
        }
        label = 'T(' + word + ')' + stabilizer;
        centralizer = undefined;
      } else {
        centralizer += '[' + roots.join() + ']';
        if (word !== '1') {
          torus = 'F(' + word + ')';
        }
        if (stabilizer !== '') {
          centralizer += stabilizer;
        } else if ('componentOrder' in d && d.componentOrder > 1) {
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
  if (
    compact &&
    f.side === 'class' &&
    d.kind === 'exceptional-centre' &&
    d.cubic !== undefined &&
    d.cubic.residue !== 0
  ) {
    nodes.push(mark('obs', d.cubic.residue));
  }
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
        if (
          m.lift !== undefined &&
          (previous ||
            (group.kind === 'e6' &&
              group.isogeny === 'simply-connected' &&
              d.kind === 'exceptional-centre' &&
              d.componentOrder === 1 &&
              group.qMod3 === 1 + Number(group.form === 'twisted')))
        ) {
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
        if (
          previous ||
          m.lift !== 0 ||
          (m.reference.split &&
            group.kind === 'e7' &&
            (group.isogeny === 'simple' || group.isogeny === 'simply-connected'))
        ) {
          nodes.push(mark('l', m.lift));
        }
        if (m.translation !== undefined) {
          nodes.push(mark('t', m.translation.bit));
        }
        break;
    }
  }
  return nodes;
}
