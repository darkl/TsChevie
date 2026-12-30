/** Signed primary orbits have a variable in their third position.
 * Fixed roots start with an unsigned degree and remain literal. */
const orbit = /\(\s*(~?[+-]\d+[eo]?)\s*,\s*\[([\d,\s|]*)\]\s*,\s*([^\s,()]+)\s*\)/g;

function substitute(body: string, bind: (x: string) => string) {
  return body.replace(
    orbit,
    (_original: string, degree: string, partition: string, x: string) =>
      '(' + degree + ',[' + partition.replace(/\s*([,|])\s*/g, '$1').trim() + '],' + bind(x) + ')',
  );
}

/** Index on the signed degrees, partitions and marks. Variable names
 * do not distinguish two mathematical families. */
export function template(body: string) {
  const values: string[] = [];
  const joined = body.replace(/\),\s*(?=\(\s*~?[+-]\d)/g, ') ');
  const name = substitute(joined, (x) => {
    values.push(x);
    return '_';
  });
  return { name, values };
}

/** Keep the old full list when the signed slots use their default
 * spelling. Otherwise braces supply just the remaining coordinates. */
export function bind(
  defaults: readonly string[],
  variables: readonly string[],
  values: readonly string[],
  rest?: string[],
): readonly (string | undefined)[] | undefined {
  if (
    variables.length === 0 ||
    (rest?.length === defaults.length && variables.every((v, i) => v === values[i]))
  ) {
    return rest;
  }
  const free = new Map<string, string>();
  for (const [i, key] of variables.entries()) {
    if (defaults.includes(key)) {
      free.set(key, values[i]);
    } else if (values[i] !== key) {
      throw new RangeError('Cannot assign a dependent orbit');
    }
  }
  if (rest !== undefined && rest.length !== defaults.length - free.size) {
    throw new RangeError('Wrong number of remaining orbit assignments');
  }
  let j = 0;
  return defaults.map((key) => free.get(key) ?? rest?.[j++]);
}

/** Assign independent orbit parameters where they occur. Braces carry
 * scalar, central or chart inputs without an explicit orbit slot. */
export function assign(
  body: string,
  defaults: readonly string[],
  args: readonly string[],
  symbolic: boolean,
) {
  const used = new Set<number>();
  const result = substitute(body, (x) => {
    const i = defaults.indexOf(x);
    if (i < 0) {
      return x;
    }
    used.add(i);
    return args[i];
  });
  const words = body.split(/[^A-Za-z0-9]+/);
  const missing = args.filter((_, i) => !used.has(i));
  if (
    missing.length === 0 ||
    (symbolic && args.every((x, i) => used.has(i) || (defaults[i] === x && words.includes(x))))
  ) {
    return result;
  }
  return result + ' {' + missing.join() + '}';
}
