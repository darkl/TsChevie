# Scope of the marked ordinary character formulas

## Conclusion

The [exceptional article](../individual.pdf), its
[supplementary proofs and tables](../exceptional.pdf) and the [classical
companions](../../README.md) give the coefficients for an ordinary row
and a rational class in the coordinates below. The review identified
no unresolved ordinary coefficient on these marked domains. The
[coverage inventory](../../../docs/ordinary-coverage.md) describes
the public evaluator and the limits of its independent validation.

A row specifies the integral dual point, the ordered label on the
centralizer and, where applicable, a central weight, a component or
an extension. A class specifies the rational point, the embedded
centralizer with its return, and the local rational class. The latter
can require a determinant, a form, a spin lift, a flag, a component
cocycle or an actual comparison of origins. Fix the torus pairing,
the roots of unity and the additive character used for Gauss sums.
An omitted choice can change the answer. Treat the input as incomplete
unless the value is invariant under the remaining choices.

## Classical groups

The [classical scope guide](../../../docs/classical-theory/scope.md)
states the precise hypotheses. Use the [proof archive](../../../manuscript/values.pdf),
the [shorter odd-characteristic papers](../../odd/README.md) and the
[characteristic-two article](../../even/outer.pdf) together.

| Domain | What fixes individual values |
| --- | --- |
| Tori, GL, GU, SL, SU, the determinant variants and the stated intermediate isogenies | §§2–3 and 35 use the integral torus quotient, determinant image and self-twist traces. The conjugator determinant or Hermitian cut orders restrictions. |
| Sp, GSp, SO, O, GSO and GO in the stated dimensions and both Witt forms | §§4–11 give the symbol, Gauss, orientation and scalar rules, with nonsquare exchange where required. Use the cyclic plane rule in the scope guide at the endpoint. |
| Even-dimensional disconnected O, GO and PGO in characteristic two | Theorems 7.1 and 8.1 of the separate article complete the individual coefficients left open in §§12–14. Use the entire family matrix and the determinant phase on each returning cycle. Fix one extension sign per row. |
| Standard general spin, Spin, the image $\Omega$, the two-coordinate regular embedding and the split half-spin quotients | §§16–34 assemble the sum, difference and graph component. Keep both kernel signs, both obstructions of §34 on a half-spin Levi and the chosen fixed volume. A Frobenius must preserve the quotient lattice. In characteristic two the central isogenies induce bijections on finite points. |
| Triality | §15 covers both orientations and the specified central tori. Use paired weights in the actual lattices and the [exceptional column test](../../../docs/classical-theory/triality-marks.md). |

For a finite central quotient retain the scalar-trivial rows and
evaluate on a lift. The image of the fixed points under an algebraic
isogeny can be smaller than the fixed points of its target. For
example PSL and rational PGL, PSp and rational PGSp, or
$\mathrm P\Omega$ and the rational adjoint group require separate
tests. The distinction persists on class fusion even if the input
label is trivial on the kernel.

## Exceptional and exceptional graph forms

| Domain | Source of the last distinctions |
| --- | --- |
| [Split G₂](../../../docs/exceptional-theory/split-g2.md) | The four extra almost rows have specified quadratic and cubic marks, including characteristics two and three. The result includes the full group at two. |
| [Ree G₂](../ree-g2/handoff.md) | Use the field parity, the ordered cubic traces and the actual torus rotation. The boundary $Q=3$ is the full fixed group. Its derived subgroup is $\mathrm{PSL}_2(8)$. Likewise $G_2(2)'$ is $\mathrm{PSU}_3(3)$. Those derived groups have classical formulas in their own coordinates. |
| Suzuki | Suzuki's published table, also [GenericCharacterTables.jl](https://github.com/oscar-system/GenericCharacterTables.jl/tree/7b4e6e01d00786141c33dd44b4b195c7f937d322/data/Tables) `2B2.jl`, uses $Q=2t^2$, $t=2^m$. The paired torus exponents use multipliers $\pm1$ or $\pm1,\pm Q$. Order the two degree $t(Q-1)$ rows by $+it,-it$ on local `u_2`. At $Q=2$ the full group is $C_5\rtimes C_4$ with four linear characters and one of degree four. This is published input to the Ree F₄ comparison. |
| [Split F₄](../f4/handoff.md) | Characteristic two uses relative induction and the smaller Green inverse. Odd characteristic uses the mixed involution, order-four and spin comparisons even at three. The split flag and the transported short-root action are part of the mark. |
| [Ree F₄](../ree-f4/handoff.md) | Use the two parameter branches and all three Suzuki differences. The published supplements matter because the two generic files omit families. At $Q=2$ the full group has 29 rows. The Tits subgroup has 22, requiring five split differences and their marks. |
| E₆ and ²E₆ | Use [adjoint even](../e6-adjoint-even/handoff.md), [cubic even](../e6-cubic-even/handoff.md) and [odd](../e6-odd/handoff.md). Keep the regular embedding, full adjoint group, simple image and simply connected group distinct for $\gcd(3,q-\varepsilon)=3$. The ordered triples and both central phases are fixed there. At three use the regular cubic system and the finite-point isomorphism. |
| E₇ | At [two](../e7-even/handoff.md) the simple image, cover and adjoint groups agree. The [regular embedding](../overview.tex) adds a split torus. For [odd fields](../e7-odd/handoff.md) use the [two-triple comparison](../e7-odd/two-triples.tex), the [central sector](../e7-odd/primitive-sector.tex) and the [primitive positions](../e7-odd/primitive-orientation.tex). [§9](../e7-odd/comparison.tex) resolves both rank-three comparisons for eight labels, including the separate support at three. |
| E₈ | Use [two](../e8-even/handoff.md), [three and five](../e8-odd-bad/handoff.md), and [good characteristic](handoff.md). These include the non-Levi orders, actual mixed placements and all individual cuspidal phases. At good primes just one of the thirteen cuspidal almost rows is visible on pure unipotents. |

## What still requires work for other input conventions

* **Recognition and transport.** A matrix, a word or a partition tuple
  alone need not specify the reference displacement. For the comparisons
  in [F₄ §9](../f4/checks.tex) the [selector](../../../docs/ordinary-selection.md#exceptional-torus-parameters)
  can use an ordered flag frame or the commuting component permutations.
  A determinant representative without a common component generator
  can still leave the fourth-root phase ambiguous. Likewise the vector
  partition alone cannot separate the central lifts over $531$.
* **External numbering.** To compare with other tables one must align
  torus generators, repeated Jordan labels, central lifts and ordered
  conjugates. Equal degrees, equal class lengths and Gram matrices
  survive simultaneous permutations. For example [E₈ §6](checks.tex)
  gives a marked test on $D_8(a_3)$ where the minimal row is constant.
  The available $E_8(2)$ comparison uses one ordinary character.
  There is no claim of a complete external ordinary table comparison.
* **Computation.** Producing a complete symbolic catalogue, specializing
  the empty types, calculating transporters, storing the proper Green
  and intersection cohomology blocks and exposing them through an API
  are separate from giving a value at supplied arguments. A runtime
  guard does not decide the mathematical question.

These conclusions apply to the named finite groups of Lie type and
specified variants. They do not extend by implication to arbitrary
central couplings of products, general disconnected groups, disconnected
Clifford Pin groups, arbitrary automorphism extensions or exceptional
abstract Schur covers. For example the algebraic cubic cover in
²E₆ at two does not supply rows for the additional abstract multiplier.
