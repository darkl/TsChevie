// Native longest-in-class 2A words: MIT Chevie.jl tbl/weyl2a.jl.
// Copyright (C) 1992-2001 Frank Luebeck and Jean Michel; (c) 2025
// Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import type { Word } from '../../../../coxeter/Coxeter.js';
import { ProductVector } from '../../../characters/products/TableIndex.js';
import type { CosetFactor } from '../Context.js';
import { wrongParameter, type LocalAxes, type LocalColumn } from './Axes.js';
import type { WeylCosetFactorParameter } from './Types.js';

/** The source's longest cycle representative, translated by w0, with its
 * native left-descent reduction. It need not be an ordinary minimal lift. */
function twistedAWord(parts: readonly number[], frame: Word): Word {
  const n = frame.length + 1,
    order: number[] = [];
  for (let j = 0; j < Math.floor(n / 2); j++) {
    order.push(j, n - 1 - j);
  }
  if (n % 2 === 1) {
    order.push(Math.floor(n / 2));
  }
  let p = Array.from({ length: n }, (_, i) => i),
    offset = 0;
  for (const part of [
    ...parts.filter((p) => p % 2 === 0),
    ...parts.filter((p) => p % 2 === 1 && p !== 1),
  ]) {
    for (let j = 1; j < part; j++) {
      const a = order[offset],
        b = order[offset + j];
      p = p.map((x) => {
        if (x === a) {
          return b;
        }
        if (x === b) {
          return a;
        }
        return x;
      });
    }
    offset += part;
  }
  p = p.map((x) => n - 1 - x);
  const word: number[] = [];
  for (;;) {
    const i = p.findIndex((x, j) => j < n - 1 && x > p[j + 1]);
    if (i < 0) {
      return Object.freeze(word);
    }
    word.push(frame[i]);
    [p[i], p[i + 1]] = [p[i + 1], p[i]];
  }
}

/** Split axes, or native opposition axes indexed by their underlying ordinary labels. */
export async function ordinaryAxes(
  factor: CosetFactor,
  family: 'split' | '2A' | '2E6',
  longest: Word,
): Promise<LocalAxes> {
  const table = factor.table,
    frame = factor.algebra.group.cartantype[0][1];
  let words: readonly Word[] | undefined;
  if (family === '2E6') {
    const { twistedE6Words } = await import('./NativeData.js');
    words = twistedE6Words.map((w) => Object.freeze(w.map((s) => frame[s])));
  }
  function parameter(p: ReturnType<typeof table.row>['parameter']): WeylCosetFactorParameter {
    if (p.family === 'product') {
      throw new Error('A local coset axis requires a connected parameter');
    }
    return Object.freeze({ family, parameter: p });
  }
  function locate(p: WeylCosetFactorParameter, character: boolean): bigint {
    if (p.family !== family || !('parameter' in p)) {
      return wrongParameter();
    }
    if (character) {
      return table.rowIndex(p.parameter);
    }
    return table.classIndex(p.parameter);
  }
  const columns = new ProductVector(table.size, (i): LocalColumn => {
    const column = table.column(i);
    let word = column.word;
    if (family === '2A') {
      if (column.parameter.family !== 'A') {
        throw new Error('Expected an A class parameter');
      }
      word = twistedAWord(column.parameter.partition, frame);
    } else if (words !== undefined) {
      word = words[Number(i)];
    }
    return Object.freeze({
      label: column.label,
      parameter: parameter(column.parameter),
      word,
      centralizer: column.centralizer,
    });
  });
  return Object.freeze({
    size: table.size,
    row: (i: bigint) => {
      const row = table.row(i);
      return Object.freeze({
        ordinaryIndex: i,
        label: row.label,
        parameter: parameter(row.parameter),
      });
    },
    column: (i: bigint) => columns.at(i),
    rowIndex: (p: WeylCosetFactorParameter) => locate(p, true),
    classIndex: (p: WeylCosetFactorParameter) => locate(p, false),
    classOf: (word: Word) => table.classOf([...word, ...longest]),
  });
}
