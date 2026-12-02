# Provenance and transplant decisions

The target MIT license and Elad Zelingher's copyright notice are preserved.
Elad authorized reuse of his own port, but that permission does not relicense
third-party source, translated source, tables, or fixtures.

| Material | Evidence | Decision |
| --- | --- | --- |
| Original package, tests, CI, and integer algorithms in this repository | Written for this milestone from mathematical definitions | MIT under the target license |
| Named root datum constructions and CHEVIE conventions | [Chevie.jl](https://github.com/jmichel7/Chevie.jl/tree/00aacd4d90da277a3ea1567802c254d94c052cc9), root MIT license, source notices | Adapt with upstream MIT license and individual credits retained |
| Reference Part1–4 / PyCox core | Reference README identifies a PyCox translation; bundled PyCox.py and [upstream](https://github.com/geckmf/PyCox/blob/main/chv1r6180.py) carry GPL-3.0-or-later | No transplant into this MIT package |
| Reference extensions, generated tables, and fixture collections | No root license; mixed GAP3, Julia, and PyCox origins | Deferred pending per-file provenance; none bundled |
| GAP3/CHEVIE | [gap3-jm](https://github.com/jmichel7/gap3-jm/tree/64365f30757f5374c86511b377d7d98eb15c1e02) | Run externally for comparison; no source or tables bundled |
| New regression expectations | Small mathematical identities and hand-specified examples | Original tests; no existing fixture collections copied |
| Live oracle outputs | Generated only in temporary test processes | Compared in memory; not shipped as fixture tables |

Chevie.jl's MIT license is reproduced in `LICENSES/Chevie.jl.txt`. The adapted
constructors are based on `src/Cosets.jl`; lattice conventions and formulas on
`src/Rootdata.jl`, `src/Weyl.jl`, and `src/PermRoot.jl`. Upstream code remains
outside this repository except the attributed adaptations. See [coverage.md](coverage.md)
for what was verified and what remains unimplemented.
