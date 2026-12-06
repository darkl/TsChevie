import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { compareGreenOracle } from './compare-green-parity.ts';
export async function compareTypeAFamilyOracle(output: string) {
  await compareGreenOracle(output, { prefix: 'TSCHEVIE_A_FAMILY ', expectedCases: 6 });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (!process.argv[2]) {
    throw new Error('Provide output from scripts/oracles/type-a-family.jl');
  }
  await compareTypeAFamilyOracle(await readFile(process.argv[2], 'utf8'));
}
