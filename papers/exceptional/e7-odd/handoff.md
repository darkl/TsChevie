# Odd E₇ on marked Jordan classes

[Paper](odd7.pdf) · [TeX](odd7.tex) · [Relative sign](sign.tex) ·
[Descent](descent.tex) · [Coxeter marks](exceptional.tex) ·
[Green normalization](green.tex) · [Parent rows](parents.tex) ·
[Differences](differences.tex) · [Two active triples](two-triples.md) ·
[Folded coefficients](moments.tex) ·
[Residual support](residual.tex) · [D₆ reduction](relative.tex) ·
[Half-spin evaluation](half.tex) · [Primitive sectors](primitive-sector.tex) ·
[Order-four transports](primitive-orientation.tex) · [Two E₆ comparisons](comparison.tex) ·
[Counts](checks.tex)

Use every odd prime power, with a separate branch at 3. The theory
checkout for the API names is `b40baa127b67`. Paper, CHEVIE and Lübeck
indices start at **one** unless explicitly described as native. The
manuscript gives mathematical input for an evaluator. It adds no provider.

## Which values are available

The regular embedding and the full adjoint group have complete formulas.
On the simply connected group use the sum or the two ordered halves
below. The simple image retains the even central weights. The extra
term in [§9](comparison.tex) applies exactly at the intersection of the
following two conditions.

- The projected adjoint dual point has disconnected type 6, with connected
  factor E₆ or ²E₆. In the [common E₆ order](../e6-adjoint-even/handoff.md)
  the label is one of **3, 6, 17, 18, 19, 28, 29, 30**.
- Up to central translation the class is unipotent $E_7(a_5)$, or is the
  regular order-six fibre. The latter means semisimple order 3 with
  centralizer $A_5 A_2$ and both factors regular for $p>3$. At $p=3$
  it means regular unipotent.

Use the ordered correction below for both returns, including the full
group at $q=3$. The Lübeck–Shoji sign in §1 concerns $E_7(a_4)$, a
different unipotent class.

## Lattices and labels

1. In [SplitRootData.ts](../../../src/rootdata/SplitRootData.ts) use
   `rootdatum('CE7')` for $C$, `E7sc` for $G$ and `E7` for $A$.
   The derived image is $P=G/\langle z\rangle$, of index two in $A$.
   With native cocharacter columns indexed here from one, $e_8$ is the
   central line, $\nu=(1,0,0,0,0,0,0,2)$ and
   $e_1=(\alpha_2^\vee+\alpha_5^\vee+\alpha_7^\vee+e_8)/2$.
   The other six coroots are $e_2,e_3,\ldots,e_7$ in simple order
   $1,3,4,5,6,7$. In native dual row coordinates $X$, the central
   exponent is $b=(q-1)X_8\bmod(q-1)$. Add $k\nu/(q-1)$ for quotient twist $k$.
   The native pairing is $X(qF_T-I)y$ in turns. The factor two of §2 is
   already included in these dual coordinates.
2. For `rationalSemisimpleClasses` retain the component return and the
   actual `connectedFrobenius`, including its torus action. An adjoint
   component is detected by translating a geometric lift by $z$.
   The coset bit is the sum of weight entries 2,5,7 of the displacement
   modulo two. A stable disconnected orbit has two rational returns,
   one of each bit. See [root data](../../../docs/root-data.md).
3. A parent is a rational lift and a unipotent label of its connected
   dual centralizer. Take exactly $b=0$ for $A$. For $G$ take quotient
   twist orbits. Only twist $(q-1)/2$ can fix one. Test both the lift
   and the diagram action on the label. For $P$ keep $b$ even.
4. For $G$-classes use Lang marks in the connected semisimple centralizer,
   keeping component groups before central quotient. Diagonal conjugation
   multiplies the cocycle by $z$. Compare **twisted conjugacy classes**.
   Central multiplication sends $s$ to $zs$ and needs the full return
   of the unipotent mark. Use this second operation for $G\to P$,
   and scalar translations for $C\to A$. On a fixed split column use
   [the central action in §8.3](primitive-sector.tex) at the shared
   origin to select the representative for $P$. A root permutation
   alone loses signs.

## Parent computation

- Start with [deligneLusztigMixedValue](../../../docs/deligne-lusztig.md),
  `options.character` equal to the native integral torus row.
  Use §5 with the actual rational torus fusion. Keep the rank sign once.
  A product of type A dual factors is complete at the uniform term.
- Reuse the [E₇ Fourier and induction matrices](../e7-even/handoff.md),
  including the $D_6$ row order and the signed cycle ordering. Use only
  their constant matrices. Pure characteristic-two columns do not apply.
  On dual types 2 and 17 tensor the indicated D matrix with returning
  $A_1$ torus columns. For a column use all fixed Weyl double cosets
  with intersection $4A_1$. Multiply the full linear phase, the
  [odd D₄ value](../e6-odd/handoff.md) at the transported regular origin,
  and §4's normalized induction. The possible primal types are
  2, 4, 5, 10, 14, 15, 17, 25, 27, 36.
- Use the same rule with $A_2^3$ for cubic columns at $p>3$, or the
  central-times-regular rule of §5 at $p=3$. In the latter case slots
  $(71,72)$ are $(0,q^3)$ on the real regular class and $(q^6,q^5)$
  on the real $E_6$ class. Multiply both by $\omega^j$ at the mark
  given by the element's own component. Conjugate for $(73,74)$.
- In the 512 family use order $(60,59,76,75)$ with negative final
  **ordinary columns** in the Fourier matrix. The two exceptional
  almost rows vanish except at type 4 with all factors regular.
  In each adjoint coset the unique class meeting the Coxeter cell
  is mark zero. Advancing the cocycle by $s$ increments $j\bmod4$.
  Rows 76,75 give $q^{7/2}(i^j,i^{-j})$.

## Split differences

- On a mixed column with two individually stable active triples, use
  [the comparison in §6](two-triples.tex). The relative sign is the
  full parent quadratic mark times $\tau$ for type A and times
  $\tau^{(e+1)/2}$ for a D factor with smaller odd part $e$.
  The [primitive order-four comparison](primitive-orientation.tex)
  uses the Coxeter index as well.

- Use [greenTable and iccTable](../../../docs/green-values.md) with the
  [classical and Spin providers](../../../docs/green-algorithm.md) for
  available smaller blocks. Supply the E₇ correspondence from
  [weyle7.jl](https://github.com/jmichel7/Chevie.jl/blob/main/src/tbl/weyle7.jl)
  with the correction in Lübeck–Shoji §5.3(5). On $D_6(a_1)+A_1$ the
  four local values are $1,\epsilon,\epsilon',\tau\epsilon''$ with
  $\tau=(-1)^{(q-1)/2}$. In the $F_4$ block the last two are Weyl
  rows **18 and 7** respectively. In the order in the proof the
  coefficients of rows 7,18 are $-1,-2+q^{-1}$ before $q^5$. The proof checks the ordinary split
  origin against column 50 in both odd E₇ Green files. The two lifts
  over each ordinary mark differ by the sign on both faithful systems.
- Normalize an inducing regular trace to one at $v$. Transport to $v_w$
  in the **same finite ambient orbit**. Invert the preferred Weyl coset
  table with Bonnafé's character as in §4. In the $3A_1$ block this
  character is the sign of the three-factor permutation. Do not insert
  the common $q^{3/2}$ twice. The seed difference has scale
  $\mathfrak g^3$, $\mathfrak g^2=\tau q$, with one fixed Gauss choice.
- Construct $r$, $B_x$, the rational coset and the seed central character
  as in §6. Use $F_h$ with the ambient permutation sign. For symmetric
  factors the matrix $c$ is the symmetric character table on returning
  cycles. For the other folds use the exact parity recursion of §7
  with rational budgets and **averages before reduction**. This is
  finite Weyl data independent of $q$. Choose a stable class order and
  orient each row by its first nonzero coefficient, then reorient
  the eight labels below by §9 before evaluating any projections. Check
  $c^t c=\mathrm{diag}(n_h)$, $n_h=|C_{B_x}(h)|$.
  The projected difference is $\sum c_i(h)F_h/n_h$.
- For zero rows at $(321)$ of $A_5$, $(521),(32111)$ of $A_7$ and
  22,23 of $E_6$ use §§8.1–8.2. In $D_6$ order $7,6,5,4,3,2$ use
  [halfSpinCharacter](../../../docs/half-spin.md), dimension 12,
  `quotient: 0`, no free blocks, `exceptional.partition: [3,2,1]`.
  In the adapted positive frame the self-opposite phase is
  $\log(\mu)/2+1/4$ modulo one, with $\kappa(\mu)=(-1)^{(q\eta-1)/2}$.
  Match `end` and `dualLift` by equality to $y$ modulo $X_0$,
  retaining orientation. Multiply `lifting` or `nonlifting` by the
  central-line phase of §8.2. Use $\omega=\tau k$ and the local signs
  of §§8.3–8.4. The connected block swap in $A_7$ contributes a
  minus sign before the Green factor. Match any external staircase
  ordering at the first Coxeter index in the sector.
  The two zero rows use $(J_1\pm J_2)/2$.
  The order-four eigenspace trace test in §8.2 decides which belongs
  to a named label. It distinguishes them by an odd multiple of $1/2$
  times a unit.
- Finally take $(\chi\pm d_i)/2$ on split restrictions. On classes fixed
  by the diagonal action the difference is zero. External names for
  group words or table counters require matching the intrinsic mark.

## The two E₆ comparisons

Use the [coordinates and formulas of §9](comparison.tex) for the eight
slots in the order $I=(3,6,17,18,19,28,29,30)$. The return $\delta$ is
$+1$ for the split centralizer and $-1$ for the twisted one. The central
sign $(-1)^{(\delta q-1)/2}$ multiplies both sum and difference on a
central translate.

1. With $h=\delta b$, orient the eight folded rows so that
   $I_8-c_I\mathrm{diag}(1/n_h)c_I^t=K(K^tK)^{-1}K^t$ for the
   $8\times3$ matrix in (19). The nonzero entries of this projector
   determine the relative row signs. Set $c_{29}(\delta b)=1$ on
   $\Phi_{12}$, using the characteristic polynomial of $b$ on the
   fixed four-space. All eight signs are then fixed. Slot 30 has
   the same folded row as 29. If the local catalog uses a different
   orientation, change each entire difference by the relative sign.
2. Set $\rho=-1$ for $q\equiv-1\bmod3$ and $+1$ otherwise.
   Define $x=(2,-1,-3,-1,-2,-3,2,2)/6$,
   $b_0=\rho(-2,-2,0,-2,2,0,1,1)/6$ and
   $A=(0,0,0,0,0,0,1,-1)$. With the single Gauss choice of §6 use
   $d=p+x X+(b_0+\rho A/2)Y_+ +(b_0-\rho A/2)Y_- .$
   Here $p$ denotes the eight projections. Off the two fibres and
   their translates, the added term vanishes.
3. On $E_7(a_5)$ use $X=\mathfrak g^3 q^9(-1)^a\mathrm{sgn}(\pi)$
   for $(\pi,z^a)\in S_3\times C_2$ and zero $Y_\pm$. The origin
   has trivial ordinary mark and positive normalized trace on relative
   Weyl row 16 for the split seed. Lübeck's columns 44–46 correspond
   to orders 1, 2, 3 of $\pi$. Formula (27) gives both $p$ and the
   parent on all marks.
4. On the regular order-six fibre use $X=0$ and
   $Y_\pm=\mathfrak g^3 q^2(-1)^a\omega^{\pm j}$ at $z^a c^j$.
   The generator $c$ is the semisimple element of order 3 for $p>3$
   and the regular unipotent element for $p=3$. Mark zero modulo
   $z$ is the unique inverse-stable pair. At $p>3$ choose its lift by
   projecting the regular unipotent along the rational parabolic of
   $A_5 A_2$ to nodes 1, 3, 5 in the $A_5$ chain. Require the projection
   to be in the finite ambient orbit of the positive seed. At $p=3$
   use the positive product of quadratic characters on simple entries
   2, 5, 7. Formula (28) gives the sum and projection. Its $r_0$
   equals $\rho$ for $p>3$ and **zero** at 3, whereas $\rho=1$ at 3.
5. Equations (27) and (28) can replace the general calculation of the
   projection and parent on these fibres. Add the correction once,
   then form $(\chi\pm d)/2$. For example on the second fibre at
   $a=j=0$, the ordered pair in slot 3 at $q=5$ is
   $-42\delta\pm40\sqrt5$ for the standard prime-field Gauss choice.
   At $q=3$ the pair in slot 29 there is
   $9(\delta\mp\sqrt{-3})/2$ with $\mathfrak g=\sqrt{-3}$.

The [checks](checks.tex) distinguish full adjoint and simply connected
degree-multiplicity comparisons in six residue branches from the simple
image mass checks. The local checks in §§1 and 9 use published Green data,
torus fixed-point counts, the E₆ Fourier columns and the Coxeter cell.
No comparison against a full odd E₇ character table was made.
