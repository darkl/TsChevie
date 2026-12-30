import { it, expect } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import {
  parseOrdinaryLabel as parse,
  formatOrdinaryLabel as format,
} from '../src/ordinary/notation/index.js';

it('binds named and specialized signed orbits in place on both sides', async () => {
  const s = await open({ kind: 'gsp', rank: 2, characteristic: 0, qMod4: 1 });
  const c = parse(s, 'class', 'rho (+1, [1], a) (-1,[1],b)');
  expect(c.names).toEqual(['rho', 'a', 'b']);
  expect(parse(s, 'class', 'rho (+1,[1],a),(-1,[1],b)').family.id).toBe(c.family.id);
  expect(c.canonical).toBe('rho (+1,[1],a) (-1,[1],b)');
  expect(format(s, c.family.id, { names: ['r', 'u', 'v'] })).toBe('rho (+1,[1],u) (-1,[1],v) {r}');
  const x = parse(s, 'class', 'rho (+1,[1],1) (-1,[1],1) {0} q=5');
  expect(x.point?.parameters.values).toEqual(['0', '1', '1']);
  expect(x.canonical).toBe('rho (+1,[1],1) (-1,[1],1) {0} q=5');
  expect(parse(s, 'class', 'rho (+1,[1],x1) (-1,[1],x2) {0,1,1} q=5').point).toEqual(x.point);
  const row = parse(s, 'character', '+S(0|) (+1,[1],\\theta) (-1,[1],b) omega');
  expect(row.names).toEqual(['\\theta', 'b', 'omega']);
  expect(row.canonical).toBe('+S(0|) (+1,[1],\\theta) (-1,[1],b) omega');
  for (const bad of [
    'rho (+1,[1],a) (-1,[1],a)',
    'rho (+1,[1],a) (-1,[1],b) {r,u,v}',
    'rho (+1,[1],1) (-1,[1],1) q=5',
    'rho (+1,[1],\\href) (-1,[1],b)',
  ]) {
    expect(() => parse(s, 'class', bad)).toThrow();
  }
}, 30000);

it('binds the exchanged partitions of a spin four-set without changing its frame', async () => {
  const s = await open({ kind: 'spin', dimension: 5, form: 'split', qMod8: 3 });
  const c = parse(s, 'class', '(+1e,[|1],a) (1,[1],i) side(0) s(+) l(+) (1,[1],+1,-)');
  expect(c.names).toEqual(['a']);
  expect(c.canonical.startsWith('(+1e,[|1],a)')).toBe(true);
  expect(parse(s, 'class', format(s, c.family.id, { names: ['u'] })).names).toEqual(['u']);
}, 30000);
