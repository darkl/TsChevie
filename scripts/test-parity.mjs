import { writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { repository, run } from './package-consumer.mjs';
import { compareOracle } from './compare-parity.mjs';
import { compareGreenOracle } from './compare-green-parity.mjs';
import { compareTypeAFamilyOracle } from './compare-type-a-family-parity.mjs';
import { compareTypeDOracle } from './compare-type-d-parity.mjs';
import { compareClassicalBCOracle } from './compare-classical-bc-parity.mjs';
import { compareG2Oracle } from './compare-g2-parity.mjs';
import { compareCharacteristic2Oracle } from './compare-g2-characteristic2-parity.mjs';
import { compareCharacteristic3Oracle } from './compare-g2-characteristic3-parity.mjs';
import { compareCyclotomicOracle } from './compare-cyclotomic3-parity.mjs';
const project = process.env.CHEVIE_JULIA_PROJECT;
if (!project)
  throw new Error(
    'Set CHEVIE_JULIA_PROJECT to a Chevie.jl checkout with instantiated dependencies; see docs/coverage.md',
  );
const julia = process.env.JULIA ?? 'julia';
const flags = process.env.JULIA_PARITY_FLAGS?.split(/\s+/).filter(Boolean) ?? ['--startup-file=no'];
console.log('Running live Chevie.jl root datum and Green/value oracle...');
const output = run(
  julia,
  [...flags, `--project=${resolve(project)}`, join(repository, 'scripts/oracles/all.jl')],
  { timeout: 1_200_000, maxBuffer: 64 * 1024 * 1024 },
);
if (process.env.CHEVIE_PARITY_OUTPUT) await writeFile(process.env.CHEVIE_PARITY_OUTPUT, output);
await compareOracle(output);
await compareGreenOracle(output);
await compareTypeAFamilyOracle(output);
await compareClassicalBCOracle(output);
await compareTypeDOracle(output);
await compareG2Oracle(output);
await compareCharacteristic2Oracle(output);
await compareCharacteristic3Oracle(output);
await compareCyclotomicOracle(output);
