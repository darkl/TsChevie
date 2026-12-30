import type {
  OrdinaryCharacterSelector as Selector,
  OrdinaryFamily,
  OrdinaryFamilyPoint,
  OrdinaryParameters,
  OrdinaryPoint,
  OrdinarySelection,
  OrdinaryParameterValues,
  OrdinaryCentralPoint,
  OrdinaryGroup,
} from '../index.js';
import { assign, bind, template } from './Bindings.js';
import { syntax, ordinaryLabelNodes } from './Syntax.js';
import type { OrdinaryLabelNode } from './Nodes.js';
export { ordinaryLabelNodes };
export type { OrdinaryLabelNode };
import { blocks, greenText, matchGreen, type OrdinaryBlock } from './Green.js';

export type { OrdinaryBlock } from './Green.js';

/** Symbolic aliases or a validated specialization. Chart indices start at zero. */
export interface OrdinaryLabelOptions {
  readonly names?: readonly string[];
  /** Retain the indexed provider spelling on non-Green families. */
  readonly legacy?: boolean;
  readonly point?: OrdinaryPoint;
  readonly chart?: number;
}

/** The resolved family retains its symbols, central marks and field relations. */
export interface OrdinaryLabel {
  readonly group: OrdinaryGroup;
  readonly canonical: string;
  readonly nodes: readonly OrdinaryLabelNode[];
  readonly family: OrdinaryFamily;
  readonly parameters: OrdinaryParameters;
  readonly blocks?: readonly OrdinaryBlock[];
  readonly names: readonly string[];
  readonly chart?: number;
  readonly point?: OrdinaryFamilyPoint;
}

const greek = new Set(
  'alpha beta gamma delta epsilon varepsilon zeta eta theta vartheta iota kappa lambda mu nu xi pi rho varrho sigma varsigma tau upsilon phi varphi chi psi omega Gamma Delta Theta Lambda Xi Pi Sigma Upsilon Phi Psi Omega'.split(
    ' ',
  ),
);

function identifier(x: string) {
  const match = /^([a-zA-Z]+|\\[a-zA-Z]+)(?:_?(\d+)|_\{(\d+)\})?$/.exec(x);
  if (!match || (match[1].startsWith('\\') && !greek.has(match[1].slice(1)))) {
    throw new RangeError('Expected a letter name or Greek symbol with optional numeric subscript');
  }
  return match[1] + (match[2] ?? match[3] ?? '');
}

function aliases(
  f: OrdinaryFamily,
  p: OrdinaryParameters,
  requested?: readonly (string | undefined)[],
) {
  let free = f.inputs.map((_, i) => i);
  if ('free' in p) {
    free = [...p.free];
  }
  if (requested !== undefined && requested.length !== free.length) {
    throw new RangeError('Wrong number of aliases');
  }
  let prefix = 'x';
  if (f.side === 'character') {
    prefix = 'k';
  }
  let defaults = free.map((slot) => prefix + (slot + 1));
  if ('names' in p) {
    defaults = [...p.names];
  }
  const names = defaults.map((v, i) => identifier(requested?.[i] ?? v));
  if (new Set(names).size !== names.length) {
    throw new RangeError('Use distinct aliases');
  }
  return names;
}

function chartIndex(f: OrdinaryFamily, index?: number) {
  if (
    index !== undefined &&
    (!('charts' in f.domain) ||
      !Number.isSafeInteger(index) ||
      index < 0 ||
      index >= f.domain.charts.length)
  ) {
    throw new RangeError('Invalid chart index');
  }
  return index;
}

function qualifiers(point: OrdinaryFamilyPoint) {
  const { central, root } = point.parameters;
  const fields = ['q=' + point.point.fieldSize];
  if (root !== undefined) {
    fields.push('root=' + root);
  }
  if (central?.extension !== undefined) {
    fields.push('e=' + central.extension);
  }
  if (central?.weight !== undefined) {
    fields.push('w=' + central.weight.join());
  }
  if (central?.torus !== undefined) {
    fields.push('t=' + central.torus.join());
  }
  return fields;
}

function nativeName(f: OrdinaryFamily, index: number) {
  return f.series + '/' + f.label + ' #' + index;
}

function render(
  s: Selector,
  f: OrdinaryFamily,
  p: OrdinaryParameters,
  names: readonly string[],
  chart?: number,
  point?: OrdinaryFamilyPoint,
  legacy: boolean = false,
) {
  const shape = blocks(f);
  const args = point?.parameters.values.map(String) ?? names;
  let body: string;
  if (shape !== undefined && 'free' in p) {
    body = greenText(f, shape, p.free, args);
  } else {
    body = syntax(s, f.side).name(f.id);
    if (legacy) {
      body = nativeName(f, s.familyIndex(f.id));
    }
    if (legacy || / #\d+$/.test(body)) {
      if (args.length > 0) {
        body += ' {' + args.join() + '}';
      }
    } else {
      body = assign(body, aliases(f, p), args, point === undefined);
    }
  }
  if (chart !== undefined) {
    body += ' chart=' + chart;
  }
  if (point !== undefined) {
    body += ' ' + qualifiers(point).join(' ');
  }
  return body;
}

/** Format a family or native half-point for the selected group and side.
 * Preserve the returned text with URLSearchParams when constructing a link. */
export function formatOrdinaryLabel(
  s: Selector,
  id: string,
  options: OrdinaryLabelOptions = {},
): string {
  const f = s.family(id),
    p = s.parameters(id);
  const { point, names, chart } = options;
  if (point !== undefined && names !== undefined) {
    throw new RangeError('Choose a point or symbolic aliases');
  }
  let checked: OrdinaryFamilyPoint | undefined;
  if (point !== undefined) {
    checked = s.fromPoint(id, point);
    if (chart !== undefined && chart !== checked.parameters.chart) {
      throw new RangeError('Point and display charts must agree');
    }
  }
  return render(
    s,
    f,
    p,
    aliases(f, p, names),
    chartIndex(f, checked?.parameters.chart ?? chart),
    checked,
    options.legacy,
  );
}

function separate(text: string) {
  let body = text.trim();
  const options = new Map<string, string>();
  for (;;) {
    const match = /\s+([a-z]+)=([^\s=]+)$/.exec(body);
    if (!match) {
      break;
    }
    if (options.has(match[1])) {
      throw new RangeError('Duplicate qualifier');
    }
    options.set(match[1], match[2]);
    body = body.slice(0, match.index);
  }
  function take(k: string) {
    const x = options.get(k);
    options.delete(k);
    return x;
  }
  return { body, options, take };
}

function native(s: Selector, side: OrdinaryFamily['side'], body: string) {
  const match = /^(.*) #(\d+)(?: \{(.+)\})?$/.exec(body);
  if (!match) {
    const short = /^(.*?)(?: \{(.+)\})?$/.exec(body);
    if (!short) {
      throw new RangeError('Expected a mathematical family label');
    }
    const pattern = template(short[1]);
    const index = syntax(s, side);
    const family = index.resolve(pattern.name.replaceAll('ρ', 'rho').replaceAll('\\rho', 'rho'));
    const rest = short[2]?.split(',').map((x) => x.trim());
    if (pattern.values.length === 0) {
      return { family, args: rest };
    }
    const variables = template(index.name(family.id)).values;
    const defaults = aliases(family, s.parameters(family.id));
    return { family, args: bind(defaults, variables, pattern.values, rest) };
  }
  const offset = Number(match[2]);
  let read = s.classes;
  if (side === 'character') {
    read = s.characters;
  }
  const family = read({ offset, limit: 1 }).items[0];
  if (
    family === undefined ||
    nativeName(family, offset) !== match[1] + ' #' + match[2] ||
    blocks(family) !== undefined
  ) {
    throw new RangeError('Catalog position and mathematical label disagree');
  }
  return { family, args: match[3]?.split(',').map((x) => x.trim()) };
}

function index(x: string | undefined) {
  if (x === undefined) {
    return undefined;
  }
  if (!/^\d+$/.test(x) || !Number.isSafeInteger(Number(x))) {
    throw new RangeError('Expected a nonnegative index');
  }
  return Number(x);
}

function coordinates(
  args: readonly (string | undefined)[] | undefined,
  root?: number,
  extension?: number,
  w?: string,
  t?: string,
): OrdinaryParameterValues {
  const values = (args ?? []).map((x) => {
    if (x === undefined || !/^-?\d+$/.test(x)) {
      throw new RangeError('A fixed field needs all free digits');
    }
    return x;
  });
  const central: OrdinaryCentralPoint = {
    ...(extension !== undefined && { extension }),
    ...(w !== undefined && { weight: w.split(',') }),
    ...(t !== undefined && { torus: t.split(',') }),
  };
  return {
    values,
    ...(root !== undefined && { root }),
    ...(Object.keys(central).length > 0 && { central }),
  };
}

/** Parse in a known selector and side. Fixed-field digits are independent
 * parameters. Native lift coordinates are returned separately in point. */
export function parseOrdinaryLabel(
  s: Selector,
  side: OrdinaryFamily['side'],
  text: string,
): OrdinaryLabel {
  const { body, options, take } = separate(text);
  const q = take('q'),
    root = index(take('root')),
    extension = index(take('e')),
    w = take('w'),
    t = take('t');
  let chart = index(take('chart'));
  let resolved: { family: OrdinaryFamily; args: readonly (string | undefined)[] | undefined };
  if (s.group.kind === 'gl' || s.group.kind === 'gu' || 'fieldIndex' in s.group) {
    resolved = matchGreen(s, side, body, options);
  } else {
    if (options.size > 0) {
      throw new RangeError('Unexpected qualifier on a native label');
    }
    resolved = native(s, side, body);
  }
  const { family, args } = resolved;
  const shape = blocks(family);
  const parameters = s.parameters(family.id);
  chartIndex(family, chart);
  let point: OrdinaryFamilyPoint | undefined;
  let names: string[];
  if (q === undefined) {
    if (root !== undefined || extension !== undefined || w !== undefined || t !== undefined) {
      throw new RangeError('A central specialization requires q');
    }
    let requested = args;
    if (
      / #\d+/.test(body) &&
      parameters.kind === 'similitude' &&
      args?.length === family.inputs.length
    ) {
      requested = parameters.free.map((i) => args[i]);
    }
    names = aliases(family, parameters, requested);
  } else {
    point = s.fromParameters(family.id, q, {
      ...coordinates(args, root, extension, w, t),
      ...(chart !== undefined && { chart }),
    });
    chart = point.parameters.chart;
    names = aliases(family, parameters);
  }
  return {
    group: s.group,
    nodes: ordinaryLabelNodes(s, family.id),
    family,
    parameters,
    names,
    canonical: render(s, family, parameters, names, chart, point),
    ...(shape !== undefined && { blocks: shape }),
    ...(chart !== undefined && { chart }),
    ...(point !== undefined && { point }),
  };
}

/** Join compatible labels. A symbolic pair may still require rational comparisons. */
export function ordinaryPair(
  row: OrdinaryLabel,
  column: OrdinaryLabel,
): { readonly selection: OrdinarySelection; readonly point?: OrdinaryPoint } {
  if (
    row.family.side !== 'character' ||
    column.family.side !== 'class' ||
    JSON.stringify(row.group, Object.keys(row.group).sort()) !==
      JSON.stringify(column.group, Object.keys(column.group).sort())
  ) {
    throw new RangeError('Choose a row and a class in the same group and branch');
  }
  const selection = {
    characterId: row.family.id,
    classId: column.family.id,
    ...(row.chart !== undefined && { characterChart: row.chart }),
    ...(column.chart !== undefined && { classChart: column.chart }),
  };
  const r = row.point?.point,
    c = column.point?.point;
  if (r === undefined && c === undefined) {
    return { selection };
  }
  if (r === undefined || c === undefined || r.fieldSize !== c.fieldSize) {
    throw new RangeError('Choose the same specialization on both sides');
  }
  const central = { ...r.central, ...c.central };
  return { selection, point: { ...r, ...c, ...(Object.keys(central).length > 0 && { central }) } };
}
