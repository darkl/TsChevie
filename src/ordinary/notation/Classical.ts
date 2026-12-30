import type { OrdinaryFamily, OrdinaryGroup } from '../index.js';
import { fixed, mark, sign, type OrdinaryLabelNode as Node } from './Nodes.js';

/** Signed trace orbits, fixed Jordan spaces and dual symbols use the same
 * order on the vector, similitude and projective models. */
export function classical(group: OrdinaryGroup, f: OrdinaryFamily): Node[] | undefined {
  const d = f.domain;
  if (
    d.kind !== 'primary' &&
    d.kind !== 'symplectic-dual' &&
    d.kind !== 'symplectic-class' &&
    d.kind !== 'orthogonal-dual' &&
    d.kind !== 'orthogonal-class'
  ) {
    return undefined;
  }
  const out: Node[] = [];
  for (const m of f.marks) {
    if (m.kind === 'symbol') {
      if (m.positive.some((row) => row.length > 0)) {
        out.push({ kind: 'symbol', sign: 1, rows: m.positive });
      }
      if (m.negative.some((row) => row.length > 0)) {
        out.push({ kind: 'symbol', sign: -1, rows: m.negative });
      }
    } else if (m.kind === 'block') {
      out.push(fixed(sign(m.sign) + '1', m));
    } else if (m.kind === 'central-scalar') {
      out.push(mark('z', sign(m.sign)));
    }
  }
  if (d.kind === 'symplectic-class') {
    const isometry = group.kind === 'psp';
    let base = 'rho';
    if (isometry) {
      base = '1';
    }
    if (d.selfDual.length === 0 && !isometry) {
      if (d.multiplierSquareClass === 'nonsquare') {
        base = '~rho';
      }
      out.push(mark(base, ''));
    }
    for (const b of d.selfDual) {
      let root = '+' + base;
      if (b.root === 'minus') {
        root = '-' + base;
      } else if (b.root === 'exchanged') {
        root = '~rho';
      }
      out.push(fixed(root, { ...b, label: b.unipotentLabel }));
    }
  } else if (d.kind === 'orthogonal-class') {
    if (d.component < 0) {
      out.push(mark('outer', ''));
    }
    let base = '1';
    if (d.multiplierSquareClass !== undefined) {
      base = 'rho';
      if (d.multiplierSquareClass === 'nonsquare') {
        base = '~rho';
      }
      if (d.plusOne === undefined && d.minusOne === undefined && d.exchanged === undefined) {
        out.push(mark(base, ''));
      }
    }
    if (d.plusOne !== undefined) {
      out.push(fixed('+' + base, d.plusOne));
    }
    if (d.minusOne !== undefined) {
      out.push(fixed('-' + base, d.minusOne));
    }
    if (d.exchanged !== undefined) {
      out.push(fixed('~rho', d.exchanged));
    }
    if (d.fixed !== undefined) {
      const { partition, epsilonZeroParts, componentCoordinates } = d.fixed;
      out.push({
        kind: 'fixed',
        root: '1',
        partition,
        epsilonZeroParts,
        ...(d.fixedForm !== undefined && { form: d.fixedForm }),
        component: componentCoordinates.map(Number).join(),
      });
    }
  }
  for (const [slot, x] of d.slots.entries()) {
    let variable = 'k' + (slot + 1);
    if (f.side === 'class') {
      variable = 'x' + (slot + 1);
    }
    const node: Node = {
      kind: 'orbit',
      slot,
      variable,
      degree: x.degree,
      sign: x.sign ?? 1,
      partition: x.partition,
    };
    if ('quadratic' in x && (x.quadratic === 1 || x.quadratic === -1)) {
      out.push({ ...node, quadratic: x.quadratic });
    } else {
      out.push(node);
    }
  }
  if (
    (d.kind === 'symplectic-dual' || d.kind === 'orthogonal-dual') &&
    f.inputs.length > d.slots.length
  ) {
    out.push(mark(f.inputs[d.slots.length].name, ''));
  }
  if (d.kind === 'symplectic-class' && d.selfDualFixed !== undefined) {
    out.push(mark('z', d.scalarOrder));
  }
  if (d.kind === 'symplectic-dual' && d.multiplier !== undefined && d.twistStabilizer === 1) {
    out.push(mark('b', d.multiplier.solution));
  }
  if (d.kind === 'orthogonal-dual' || d.kind === 'orthogonal-class') {
    if (d.orientation !== undefined && d.orientation !== 'unique') {
      out.push(mark('frame', d.orientation));
    }
    if (d.kind === 'orthogonal-dual') {
      if (d.constituent !== undefined) {
        out.push(mark('i', d.constituent));
      }
      if (d.connectedExtension !== undefined) {
        out.push(mark('e', d.connectedExtension));
      }
      if (d.extension !== undefined) {
        out.push(mark('E', d.extension));
      }
    } else {
      if (d.fullScalarOrder !== undefined) {
        out.push(mark('z', d.fullScalarOrder));
      }
      if (d.scalarOrder !== undefined && d.scalarOrder !== d.fullScalarOrder) {
        out.push(mark('z0', d.scalarOrder));
      }
    }
  }
  if (out.length === 0) {
    out.push(mark('1', ''));
  }
  return out;
}
