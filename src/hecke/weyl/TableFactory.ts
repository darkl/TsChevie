import type { Coxeter } from '../../coxeter/Coxeter.js';
import type { WeylCharacterTable } from './Types.js';

/**
 * Load an indexed ordinary Weyl table for the identified crystallographic
 * diagram. Provider implementations and class-function operations are loaded
 * on demand; the synchronous methods of the resulting table are unchanged.
 */
export async function weylCharacterTable(group: Coxeter): Promise<WeylCharacterTable> {
  const provider = await import('./WeylCharacterTable.js');
  return provider.weylCharacterTable(group);
}
