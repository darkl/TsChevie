# Provenance and transplant decisions

The target MIT license and Elad Zelingher's copyright notice are preserved.
Only original code and attributed MIT adaptations are included. GPL-covered
translations and material without established per-file provenance are excluded.

| Material                                                                                  | Evidence                                                                                                                                      | Decision                                                                                        |
| ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Original package, tests, CI, and integer algorithms in this repository                    | Written for this milestone from mathematical definitions                                                                                      | MIT under the target license                                                                    |
| Root datum constructions and Green/unipotent conventions                                  | [Chevie.jl](https://github.com/jmichel7/Chevie.jl/tree/00aacd4d90da277a3ea1567802c254d94c052cc9), root MIT license, source notices            | Adapt with upstream MIT license and individual credits retained                                 |
| G2 character-sheaf table, Weyl characters, Springer correspondence, and S3 Fourier matrix | Chevie.jl `src/Ucl.jl`, `src/tbl/weylg2.jl`, and `src/Families.jl` at the pinned MIT revision; G2 source credits Meinolf Geck and Jean Michel | Adapt small source tables with the MIT license and source credits preserved                     |
| Type A intersection-cohomology factorization                                              | [GenLinearAlgebra.jl](https://github.com/jmichel7/GenLinearAlgebra.jl), version 0.1.5, MIT license                                            | Preserve the upstream notice in `LICENSES/GenLinearAlgebra.jl.txt`                              |
| PyCox translations                                                                        | [Upstream PyCox](https://github.com/geckmf/PyCox/blob/main/chv1r6180.py) carries GPL-3.0-or-later                                             | No transplant into this MIT package                                                             |
| Legacy extensions, generated tables, and fixture collections                              | Mixed upstream origins without established per-file licensing                                                                                 | Deferred pending per-file provenance; none bundled                                              |
| GAP3/CHEVIE                                                                               | [gap3-jm](https://github.com/jmichel7/gap3-jm/tree/64365f30757f5374c86511b377d7d98eb15c1e02)                                                  | Run externally for comparison; no source or tables bundled                                      |
| New regression expectations                                                               | Small mathematical identities and hand-specified examples; G2 formulas attributed to the MIT upstream Ucl tables                              | Original test harnesses and attributed MIT expectations; no existing fixture collections copied |
| Live oracle outputs                                                                       | Generated only in temporary test processes                                                                                                    | Compared in memory; not shipped as fixture tables                                               |

Chevie.jl's MIT license is reproduced in `LICENSES/Chevie.jl.txt`. The adapted
constructors are based on `src/Cosets.jl`; lattice conventions and formulas on
`src/Rootdata.jl`, `src/Weyl.jl`, and `src/PermRoot.jl`; Green/value conventions
on `src/Ucl.jl`, `src/tbl/weyla.jl`, `src/tbl/weylg2.jl`, and `src/Families.jl`.
The G2 implementation derives complete Green and unipotent matrices from the
small attributed character-sheaf and Fourier tables; it includes no oracle-generated
fixture collection. Upstream code remains
outside this repository except the attributed adaptations. See [coverage.md](coverage.md)
for what was verified and what remains unimplemented.

The G2 negative-residue Frobenius trace follows the GreenTable documentation in
MIT Chevie.jl `src/Ucl.jl` at the pinned revision. The live oracle identifies the
cuspidal Springer row through upstream metadata and applies its documented sign
before the upstream Fourier contribution. Both residues retain upstream rational
class labels; generated oracle outputs remain temporary comparison artifacts.

The characteristic-2 G2 provider reuses the attributed character-sheaf data and
adds the regular C₂ class expansion and cuspidal row from the pinned MIT source.
Its Springer series select the source Fourier rows for G2[1] and G2[-1]. The
subregular negative-residue trace follows `src/Ucl.jl`; the live comparison applies
that trace before the upstream Fourier contribution and retains the regular C₂
normalization. Complete small q=2,4 regression tables are attributed to the same
MIT source. Generated oracle output remains outside the repository.

The characteristic-3 G2 provider adapts the small sparse character-sheaf data,
class data, and Springer conventions of the same pinned MIT Chevie.jl. It derives
the full Green and unipotent tables with the shared Weyl characters and Fourier
matrix. The source C₃ generator and Harish-Chandra ordering are preserved. Its
notice and complete upstream MIT license are retained. The small q=3 regression
matrices follow `src/Ucl.jl` and `src/tbl/weylg2.jl`. Full live reference outputs
remain temporary comparison artifacts; no generated fixture collection is bundled.

The Q(ζ₃) scalar and Laurent arithmetic is an original implementation of the
relation ζ₃²+ζ₃+1=0, using the existing exact rational type. Its live oracle runs
[CyclotomicNumbers.jl](https://github.com/jmichel7/CyclotomicNumbers.jl) and
[LaurentPolynomials.jl](https://github.com/jmichel7/LaurentPolynomials.jl) through the pinned public
Chevie.jl environment; no implementation source from those libraries is
transplanted. The characteristic-3 reference coordinates verify the coefficient
representation and all checked specializations.
