// Stable exact polynomial fixture schema, independent of display pretty-printers.
function fraction(value) {
  if (!/^[+-]?\d+(?:\/{1,2}[+-]?\d+)?$/.test(String(value)))
    throw new RangeError('Invalid exact rational fixture coordinate');
  const [n, d = '1'] = String(value).replace('//', '/').split('/');
  let a = BigInt(n),
    b = BigInt(d);
  if (!b) throw new RangeError('A fixture denominator must be nonzero');
  if (b < 0n) {
    a = -a;
    b = -b;
  }
  let x = a < 0n ? -a : a,
    y = b;
  while (y) [x, y] = [y, x % y];
  return [a / x, b / x];
}
const show = ([n, d]) => (d === 1n ? String(n) : `${n}/${d}`);
const sum = (a, b) => fraction(`${a[0] * b[1] + b[0] * a[1]}/${a[1] * b[1]}`);
export function canonicalCoefficient(value) {
  const x = value?.toJSON?.() ?? value;
  return x !== null && typeof x === 'object'
    ? { a: show(fraction(x.a)), b: show(fraction(x.b)) }
    : { a: show(fraction(x)), b: '0' };
}
/** Sorted sparse terms in the basis (1,zeta3); normalize fractions and omit zeros. */
export function canonicalPolynomial(value) {
  const p = value?.toJSON?.() ?? value;
  const terms = Array.isArray(p)
    ? p
    : p !== null && typeof p === 'object' && 'coefficients' in p
      ? p.coefficients.map((coefficient, i) => ({ exponent: p.valuation + i, coefficient }))
      : [{ exponent: 0, coefficient: p }];
  const byExponent = new Map();
  for (const term of terms) {
    const { exponent, coefficient } = Array.isArray(term)
      ? { exponent: term[0], coefficient: { a: term[1], b: term[2] } }
      : term;
    if (!Number.isSafeInteger(exponent))
      throw new RangeError('A Laurent exponent must be a safe integer');
    const c = canonicalCoefficient(coefficient),
      previous = byExponent.get(exponent) ?? { a: '0', b: '0' };
    byExponent.set(exponent, {
      a: show(sum(fraction(previous.a), fraction(c.a))),
      b: show(sum(fraction(previous.b), fraction(c.b))),
    });
  }
  return [...byExponent]
    .sort(([a], [b]) => a - b)
    .filter(([, c]) => c.a !== '0' || c.b !== '0')
    .map(([exponent, coefficient]) => [exponent, coefficient.a, coefficient.b]);
}
