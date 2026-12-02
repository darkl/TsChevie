# Coverage inventory

## Read-only reference baseline

The complete existing suite was run from an isolated copy with Node 24.22.3,
the checked-in dependency lockfile, `--run --maxWorkers=2 --reporter=dot`.

- 116 of 119 files passed; 5,226 tests passed, 72 skipped, 2 timed out.
- Two UI integration suites cannot load an external formatting module,
  which is absent from the supplied checkout.
- The A3 and A6 almost-character cases exceeded their
  existing 5-second timeout on this shared computer. This is not a measured
  mathematical disagreement.
- Duration: 384.63 seconds. The first run's JSON report failed with `ENOSPC`;
  the repeat used this task's workspace volume and preserved the above result.

The baseline records existing behavior; it does not specify correct root data.
In particular, legacy root datum support is incomplete.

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
