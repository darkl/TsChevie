import type { OrdinaryFamily, OrdinaryGroup } from '../index.js';
import { mark, sign, type OrdinaryLabelNode as Node } from './Nodes.js';

/** A Jordan label has a rational centralizer, a return and a local
 * unipotent label. Central lifts are independent of the local label. */
export function local(group: OrdinaryGroup, f: OrdinaryFamily): Node[] {
  const d = f.domain;
  let label = f.label,
    centralizer: string | undefined,
    torus: string | undefined;
  if (d.kind === 'torus') {
    label = 'T';
  } else if (d.kind === 'smith' || d.kind === 'affine' || d.kind === 'exceptional-centre') {
    centralizer = d.centralizerType;
    label = label.replace(/\)#([01])(?=$|,)/g, ')fork($1)');
    if (f.series !== centralizer) {
      torus = f.series;
    }
    if (centralizer.toLowerCase() === group.kind && f.series.endsWith(':1')) {
      torus = undefined;
    }
  } else if (d.kind === 'triality') {
    centralizer = f.series;
    if (d.orbit.kind === 'regular') {
      torus = 'F(' + d.orbit.twist.join() + ')';
    }
  } else if (d.kind === 'tits') {
    label = d.parents.map((x) => x.type + '.' + x.label + '(' + x.residues.join() + ')').join('/');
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
      ...(torus !== undefined && { torus }),
    },
  ];
  for (const m of f.marks) {
    switch (m.kind) {
      case 'component':
        nodes.push(mark('z' + m.order, m.exponent));
        break;
      case 'suzuki':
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
