# Coverage inventory

## Read-only reference baseline

Reference commit: `8fa3445f34c594f1db74fa43669b6c6f18e56a43`.
The complete existing suite was run from an isolated copy with Node 24.22.3,
the checked-in dependency lockfile, `--run --maxWorkers=2 --reporter=dot`.

- 116 of 119 files passed; 5,226 tests passed, 72 skipped, 2 timed out.
- `CentralizerFormatting.test.ts` and `UnipotentClasses.ui.test.ts` cannot load
  the external UI module `components/FiniteGroupsLieType/LieTypeFormSetup`,
  which is absent from the supplied checkout.
- `UniChars.test.ts`: the A3 and A6 `almostCharacter` cases exceeded their
  existing 5-second timeout on this shared computer. This is not a measured
  mathematical disagreement.
- Duration: 384.63 seconds. The first run's JSON report failed with `ENOSPC`;
  the repeat used this task's workspace volume and preserved the above result.

The baseline records existing behavior; it does not specify correct root data.
In particular, existing TypeScript/Python root datum support is incomplete.

## First milestone scope

Work in progress: a typed ESM package with installed-consumer checks; finite
crystallographic Coxeter foundations; complete integral root/coroot embeddings;
and CHEVIE root datum constructors and Frobenius conventions, using Chevie.jl
as the primary reference. Final checks and measured coverage will be recorded
here with the implementation milestone.

## Deferred capabilities

No claim of parity with the entire legacy port is made. Character and Hecke
tables, unipotent characters/classes/values, Green functions, KL polynomials
and cells, arbitrary reflection subgroups, complex reflection groups, and
noncrystallographic/affine systems remain deferred. The legacy code and fixture
collections have not been transplanted; see [provenance.md](provenance.md).
