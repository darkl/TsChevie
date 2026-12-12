import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as field from '../src/unipotent/FiniteField.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as values from '../src/unipotent/classical/ClassicalBCData.js';
import {
  verifyGSpMixedClassMetadata,
  verifyGLMixedClassMetadata,
} from './fixtures/verify-mixed-class-metadata.ts';

it('exposes repeated GSp eigenvalues, Jordan partitions and distinct joint rational labels', () => {
  verifyGSpMixedClassMetadata(api);
});

it('retains GL primary Frobenius degrees and mixed Jordan partitions without reading names', () => {
  verifyGLMixedClassMetadata(api);
});

it('inspects both class catalogs without a numerical field, Green factors or value tables', () => {
  const spies = [
    vi.spyOn(field, 'finiteField').mockImplementation(() => {
      throw new Error('A field was chosen');
    }),
    vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
      throw new Error('Green factors were requested');
    }),
    vi.spyOn(values, 'classicalBCFamilyData').mockImplementation(() => {
      throw new Error('Value tables were requested');
    }),
  ];
  try {
    verifyGSpMixedClassMetadata(api);
    verifyGLMixedClassMetadata(api);
    expect(spies.every((spy) => spy.mock.calls.length === 0)).toBe(true);
  } finally {
    for (const spy of spies) {
      spy.mockRestore();
    }
  }
});
