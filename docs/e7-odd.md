# Ordinary characters of E₇ in odd characteristic

Use `oddE7Catalog` to select the form and the residue of the field size
modulo twelve. Residues 3 and 9 cover the powers of three. The other four
residues cover odd fields of good characteristic. The catalog and the
coefficients of each expression are independent of the choice of a
particular field in the branch.

| `form`             | Group                                | Dual and class conditions               |
| ------------------ | ------------------------------------ | --------------------------------------- |
| `adjoint`          | Full adjoint group A                 | Trivial scalar character                |
| `simply-connected` | Simply connected group G             | Trivial similitude                      |
| `simple`           | Derived image P                      | Trivial similitude, even central weight |
| `regular`          | Connected-centre regular embedding C | Both scalar coordinates available       |

## An ordered comparison

```ts
import { oddE7Catalog } from 'tschevie';

const g = oddE7Catalog({ form: 'simply-connected', qMod12: 5 });
const row = g.characters.find(
  (r) =>
    r.domain.type === 'E6' &&
    r.domain.centralizer.phi[0] === 0 &&
    r.label === 'χ3' &&
    r.constituent === 1,
)!;
const c = g.columns.find((c) => c.regularSix && c.cubic === 0)!;
const value = row.expression(c);
const terms = Array.from(value.terms);
const exact = value.specialize(5); // −42 + 40√5
```

The first lift has the positive 3A₁ seed. Passing `{ lift: 1 }` to
`expression` conjugates the class diagonally. Choosing `constituent: -1`
selects the second row. The two operations exchange the same two values.
Central translation has a separate scalar coordinate.

`oddE7Comparison` exposes the parent, folded projection, residual correction,
difference and both halves on the two supports of Theorem 9.1. The common
E₆ slots are 3, 6, 17, 18, 19, 28, 29, 30. Set `delta` to 1 for E₆ and
−1 for ²E₆. The default Gauss choice is √q for q ≡ 1 mod 4 and i√q
otherwise. Changing `gaussSign` exchanges the orientation throughout.

- On E₇(a₅), `order` is 1, 2 or 3 in the ordinary S₃ component.
  At the positive origin relative Weyl row 16 has positive normalized trace.
- On the regular order-six fibre, `cubic` counts powers from the inverse-stable
  origin. The generator is the order-three semisimple part in good
  characteristic. At three it is the regular unipotent element itself.
  The projection vanishes there, while the two cubic lines survive.

## Parameters and phases

`series` and `semisimple` describe the dual and class points projected to
the adjoint torus. The base in `centralizer`, the entire return and the
component action distinguish families with the same abstract type.
Coordinates are in turns. For a chart with numerator U and denominator d,
take the column U(1,k) / d modulo integers. Use integer k modulo the
columns of `relations`, impose the root and stabilizer exclusions and
identify orbits under `actions()`. The action can move a chart. The value
of `domain.multiplicity` counts projected orbits and
`domain.liftingMultiplicity` counts the ones of defect zero. These
polynomials may vanish at small fields.

For a character point x and a class point y choose integers b and m
modulo 2N, where N = q − 1. They represent the scalar coordinates
b/(2N) and m/(2N) of the regular embedding. Each exponent has the parity
of the sum of coordinates 2, 5 and 7 of (qF − I) times the corresponding
point in its own frame. `domain.defect(q, k, chart)` checks this bit.
Changing the chosen weight lift by a weight outside the root lattice
adds N to the corresponding scalar exponent.

For A require b divisible by N. For G and P require m divisible by N.
For P require b even. Quotient twists add 2k to b. The component
translating a lift by the central involution transports the connected
label from `indices` to `transported`. For G and P the catalog takes this
orbit and distinguishes the two halves exactly for invariant labels
on the disconnected locus. Sum `row.multiplicity` once per row.

Choose `characterChart` and `classChart` in the expression options.
Each term has a cyclotomic polynomial in √q and a phase matrix in turns.
Evaluate the phase on (1,b,k) and (1,m,j). With Cartan matrix K and
matched Weyl transport A the phase is

```text
xᵀ K⁻¹ (qD − I) A y + b m / (2N).
```

Use `polynomialValue(q, [b, ...k], [m, ...j])` for the coefficients with
phases evaluated, or `specialize` for the exact number. For a chart of
dimension zero an omitted tuple means exponent zero. For example, the
regular embedding's trivial connected row at b = 2 has value −1 on
the central class of m = 2 at q = 5. Specialization verifies both points
and the form conditions.

## Marked inputs and current scope

`columns` lists connected Jordan inputs. Several can represent the same
class after scalar fusion, and choices on the cover can refine one input.
Use `columns` to select an argument. Counting quotient classes also requires fusion of these labels.

| Calculation            | Scope                                                                                                                                                                                                                              |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Torus projection       | Every connected return, including cycle products, D₄ triality and E₆ returns. Select `projection: 'uniform'` explicitly.                                                                                                           |
| Ordinary parent values | All dual products of type A on all columns. All parent rows on unipotent columns, with the extra cubic terms at three. The cubic inductions on A₂³ and A₅A₂, and the order-four pair on regular A₃²A₁, use the native marks below. |
| Quadratic induction    | The regular orthogonal quartet in its D₄ closure, including a perpendicular A₁. Other active quadratics require the local relative Green calculation in §4.                                                                        |
| Split restrictions     | Both §9 comparisons and halving on diagonal-fixed pure unipotent columns. `projection: 'parent'` asks for the sum on a split restriction. General folded and residual differences in §§6–8 remain to be integrated.                |

The evaluator raises a range error when the requested ordinary value
needs an unimplemented difference or quadratic induction. For quadratic
induction the remaining connected types are D₆A₁, A₃²A₁, A₇, A₃A₁³,
A₅A₁, A₃², D₄A₁² and A₃A₁². These are specific local calculations,
independent of the separate tasks of fusing all class representatives,
recognizing matrices and comparing external table names.

`quadratic` records the sign of the D₄ almost value divided by q² at
the transported regular product. `coxeter` counts powers of the semisimple
component from the class meeting the rational Coxeter cell in **each**
adjoint coset. For the cubic systems use the element's own component
and the indicated inverse-stable origin. Ordinary unipotent marks follow
Lübeck's column order. `oddE7Green` includes both positive-rank Springer
blocks. Its faithful rows 18 and 7 on E₇(a₄) use ε′ and
(−1)^((q−1)/2) ε″ respectively. The common Gauss cube and the external
permutation sign are outside the displayed relative Green matrix.

## Sources and checks

See the [odd E₇ paper and handoff](https://github.com/darkl/TsChevie/tree/e3e88dd305fe28e5d05a5f49e1f37df107e47a14/papers/exceptional/e7-odd)
for the normalization, the Coxeter convention of Geck and Hetz and the
Lübeck–Shoji comparison. The implementation uses Springer correspondence
data from [CHEVIE](https://github.com/jmichel7/Chevie.jl/blob/main/src/tbl/weyle7.jl)
and calculates the Green matrices by factorization.

The tests compare every coefficient and class length in Lübeck's
[good characteristic](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/Green/GreenE7good.g)
and [characteristic three](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/Green/GreenE7char3.g)
files. They compare all six odd branches of each of the
[adjoint, simply connected and simple degree lists](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/DegMult/index.html?LANG=en#E7ad)
after aggregating equal degree polynomials. Counts and squared-degree sums
also cover the regular embedding. These checks and individual entry tests
do not constitute a comparison against a full ordinary character table.
