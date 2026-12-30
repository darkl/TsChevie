import type { OrdinaryFamily } from '../index.js';
import { mark, sign, type OrdinaryLabelNode as Node } from './Nodes.js';

/** Four-set notation keeps opposite partitions and the return that exchanges them.
 * Spinor, lift, Clifford and volume signs are separate data. */
export function spin(f: OrdinaryFamily): Node[] | undefined {
  const d = f.domain;
  if (d.kind !== 'four-sets') {
    return undefined;
  }
  const nodes: Node[] = [];
  if (d.multiplier !== 0) {
    nodes.push(mark('z', '-'));
  }
  for (const [slot, s] of d.slots.entries()) {
    nodes.push({
      kind: 'orbit',
      slot,
      variable: f.inputs[slot].name,
      degree: s.degree,
      sign: s.sign,
      partition: s.first,
      opposite: s.second,
      exchanged: s.exchanged,
      ...(s.quadratic !== undefined && { quadratic: s.quadratic }),
    });
  }
  if (d.orderFour === true) {
    const p = d.primaries?.find((x) => x.element.variables.some((v) => v.name === 'i'));
    if (p !== undefined) {
      nodes.push({ kind: 'fixed', root: 'i', partition: p.partition });
    } else {
      nodes.push(mark('i', ''));
    }
  }
  for (const m of f.marks) {
    switch (m.kind) {
      case 'packet':
        nodes.push({ kind: 'symbol', sign: 1, rows: m.label.symbol });
        if (m.label.exceptional !== undefined && m.label.exceptional.length !== 0) {
          nodes.push(mark('i', m.label.exceptional.join()));
        }
        if (m.label.orientation !== undefined) {
          nodes.push(mark('frame', m.label.orientation));
        }
        nodes.push(mark('pair', m.pair), mark('s', sign(m.spinor)));
        break;
      case 'restriction': {
        const { row } = m;
        if ('symbol' in row) {
          nodes.push({ kind: 'symbol', sign: 1, rows: row.symbol });
        } else if (m.symbols !== undefined) {
          if (m.symbols.positive !== undefined) {
            nodes.push({ kind: 'symbol', sign: 1, rows: m.symbols.positive });
          }
          if (m.symbols.negative !== undefined) {
            nodes.push({ kind: 'symbol', sign: -1, rows: m.symbols.negative });
          }
        } else if ('residual' in row || 'negative' in row) {
          for (const [direction, c] of [
            ['+', row.residual],
            ['-', row.negative],
          ] as const) {
            if (c !== undefined) {
              nodes.push(
                mark(direction + 'D' + c.rank, (c.form ?? 'split') + ',' + c.characterIndex),
              );
            }
          }
        }
        const special = row.factors.find((x) => x.character === 'x');
        if (special !== undefined) {
          nodes.push(mark('i', special.partition.join()));
        }
        if (row.orientation !== undefined) {
          nodes.push(mark('frame', row.orientation));
        }
        if (row.constituent !== undefined) {
          nodes.push(mark('i', row.constituent));
        }
        break;
      }
      case 'clifford':
        if (m.label.kind === 'extension') {
          nodes.push(mark('e', sign(m.label.sign)));
        } else {
          nodes.push(mark('ind', ''));
        }
        break;
      case 'cayley':
        nodes.push({
          kind: 'fixed',
          root: sign(m.eigenvalue) + '1',
          partition: m.partition,
          component: m.signs.map(sign).join(),
        });
        break;
      case 'lift':
        if (m.orientation !== 'unique') {
          nodes.push(mark('frame', m.orientation));
        }
        nodes.push(mark('side', m.side), mark('s', sign(m.spinor)), mark('l', sign(m.lift)));
        break;
      case 'nonlifting':
        nodes.push(mark('v', m.volume), mark('s', sign(m.spinor)), mark('l', sign(m.lift)));
        break;
      case 'image':
        nodes.push(mark('diag', m.diagonal));
        break;
    }
  }
  const g = d.generalSpin;
  if (g?.kind === 'scalar') {
    nodes.push(mark('norm', g.normParity));
    if (g.orientation !== 'unique') {
      nodes.push(mark('frame', g.orientation));
    }
  }
  const r = d.regularSpin;
  if (r?.kind === 'character') {
    nodes.push(mark('route', r.route));
  }
  if (r?.kind === 'outer') {
    nodes.push(mark('outer', r.orientation));
  }
  const twisted = d.nonlifting;
  const addTwisted = (x: Pick<NonNullable<typeof twisted>, 'orderFourPartition' | 'fixed'>) => {
    if (x.orderFourPartition.length !== 0) {
      nodes.push({ kind: 'fixed', root: 'i', partition: x.orderFourPartition });
    }
    if (x.fixed !== undefined) {
      nodes.push({
        kind: 'fixed',
        root: '~1',
        partition: x.fixed.partition,
        component: x.fixed.signs.map(sign).join(),
      });
    }
  };
  if (twisted !== undefined) {
    addTwisted(twisted);
  }
  if (r?.kind === 'outer') {
    addTwisted(r);
  }
  if (nodes.length === 0) {
    nodes.push(mark('1', ''));
  }
  return nodes;
}
