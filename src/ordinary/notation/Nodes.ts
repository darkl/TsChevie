import type { OrdinaryBlock } from './Green.js';

type Sign = 1 | -1;

/** Mathematical atoms of a family, in display order. Slot numbers are zero-based.
 * The active selector supplies the group, field branch, chart relations and side. */
export type OrdinaryLabelNode =
  | ({ readonly kind: 'green'; readonly slot: number } & OrdinaryBlock)
  | {
      readonly kind: 'orbit';
      readonly slot: number;
      readonly variable: string;
      readonly degree: number;
      readonly sign: Sign;
      readonly partition: readonly number[];
      readonly opposite?: readonly number[];
      readonly exchanged?: boolean;
      readonly quadratic?: Sign;
    }
  | {
      readonly kind: 'fixed';
      readonly root: string;
      readonly partition: readonly number[];
      readonly epsilonZeroParts?: readonly number[];
      readonly component?: string;
      readonly form?: 'split' | 'nonsplit';
      readonly discriminantSign?: Sign;
    }
  | { readonly kind: 'symbol'; readonly sign: Sign; readonly rows: readonly (readonly number[])[] }
  | { readonly kind: 'mark'; readonly name: string; readonly value: string }
  | {
      readonly kind: 'local';
      readonly centralizer?: string;
      readonly embedding?: { readonly roots: readonly number[]; readonly twist: readonly number[] };
      readonly torus?: string;
      readonly label: string;
    };

export function mark(name: string, value: string | number): OrdinaryLabelNode {
  return { kind: 'mark', name, value: String(value) };
}
export function sign(x: number) {
  if (x === 1) {
    return '+';
  }
  return '-';
}
function parity(x?: Sign) {
  if (x === undefined) {
    return '';
  }
  if (x === 1) {
    return 'e';
  }
  return 'o';
}
export function atom(node: OrdinaryLabelNode): string {
  switch (node.kind) {
    case 'green':
      return '(' + node.degree + ',[' + node.partition.join() + '])';
    case 'orbit': {
      let partition = node.partition.join();
      if (node.opposite !== undefined) {
        partition += '|' + node.opposite.join();
      }
      let prefix = sign(node.sign);
      if (node.exchanged === true) {
        prefix = '~' + prefix;
      }
      return (
        '(' +
        prefix +
        node.degree +
        parity(node.quadratic) +
        ',[' +
        partition +
        '],' +
        node.variable +
        ')'
      );
    }
    case 'fixed': {
      let degree = 1;
      if (node.root.startsWith('~')) {
        degree = 2;
      }
      let result = '(' + degree + ',[' + node.partition.join() + '],' + node.root;
      if (node.component !== undefined) {
        result += ',' + node.component;
      }
      result += ')';
      if (node.epsilonZeroParts !== undefined && node.epsilonZeroParts.length > 0) {
        result += 'eps0(' + node.epsilonZeroParts.join() + ')';
      }

      if (node.form !== undefined) {
        result += 'O' + sign(1 - 2 * Number(node.form === 'nonsplit'));
      }
      if (node.discriminantSign !== undefined) {
        result += 'd' + sign(node.discriminantSign);
      }
      return result;
    }
    case 'symbol':
      return sign(node.sign) + 'S(' + node.rows.map((row) => row.join()).join('|') + ')';
    case 'mark': {
      if (node.value === '') {
        return node.name;
      }
      return node.name + '(' + node.value + ')';
    }
    case 'local':
      return [node.centralizer, node.torus, node.label]
        .filter((x) => x !== undefined && x !== '')
        .join('.');
  }
}

/** Omit the partition already supplied by the vector model. An exceptional
 * low-rank identification (such as D2) retains its local name. */
export function fixed(
  root: string,
  b: {
    label: string;
    partition: readonly number[];
    epsilonZeroParts?: readonly number[];
    form?: 'split' | 'nonsplit';
    discriminantSign?: Sign;
  },
): OrdinaryLabelNode {
  const { label, partition, epsilonZeroParts, form, discriminantSign } = b;
  let component: string | undefined;
  if (epsilonZeroParts === undefined) {
    const prefix = partition.join('');
    if (label !== prefix) {
      if (label.startsWith(prefix + '(') && label.endsWith(')')) {
        component = label.slice(prefix.length + 1, -1);
      } else {
        component = label;
      }
    }
  } else {
    const suffix = /\(((?:11|2)(?:,(?:11|2))*)\)$/.exec(label);
    if (suffix !== null && !label.endsWith('(' + partition.join('') + ')')) {
      component = suffix[1];
    }
  }
  if (component !== undefined && /^(?:11|2)(?:,(?:11|2))*$/.test(component)) {
    component = component
      .split(',')
      .map((x) => sign(1 - 2 * Number(x === '2')))
      .join('');
  }
  return {
    kind: 'fixed',
    root,
    partition,
    ...(component !== undefined && { component }),
    ...(epsilonZeroParts !== undefined && { epsilonZeroParts }),
    ...(form !== undefined && { form }),
    ...(discriminantSign !== undefined && { discriminantSign }),
  };
}
