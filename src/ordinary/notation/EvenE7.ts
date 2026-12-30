// GreenE7char2.g uses Mizuno subsystem names on these orbits.
// Keep y_N as a readable alias of the positive signed origin.
const subsystems = new Map<string, string>([
  ["(A5+A1)'", 'E6(a3)'],
  ["(A5+A1)''", 'A5+A1'],
  ['D6(a2)+A1', 'E7(a5)'],
  ['D6(a1)+A1', 'E7(a4)'],
  ['D6+A1', 'E7(a3)'],
]);
const evenPairs = new Set([
  'A2',
  'A2+A1',
  'D4(a1)+A1',
  'A4',
  'A4+A1',
  'D5(a1)',
  'E6(a3)',
  'A6',
  'E6(a1)',
  'E7(a3)',
]);

/** Characteristic-two support and its rational component.
 * Every y_N pair is calibrated by the signed D₄ induction,
 * and the four regular classes are powers of the Lang generator. */
export function evenE7Class(label: string) {
  const [raw, mark] = label.split(':');
  const name = subsystems.get(raw) ?? raw;
  if (name === 'E7' && /^y1@[0-3]$/.test(mark)) {
    return 'E7:z4(' + mark.slice(-1) + ')';
  }
  if (/^y[1-9][0-9]*@[01]$/.test(mark)) {
    return name + [':+', ':-'][Number(mark.slice(-1))];
  }
  const j = ['1', '(12)', '(123)'].indexOf(mark);
  if (j === -1) {
    return label;
  }
  if (name === 'D4(a1)' || name === 'E7(a5)') {
    return name + ':[' + ['1', '12', '123'][j] + ']';
  }
  if (evenPairs.has(name) && j < 2) {
    return name + [':+', ':-'][j];
  }
  if (j === 0) {
    return name;
  }
  return label;
}
