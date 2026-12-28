# Rational half-spin classes

Choose a split vector space of dimension $2n$, with $n\ge4$ even,
and an odd field size $q$ specified modulo eight. The weight-lattice
index `quotient` is $\eta\in\{0,1\}$. Write $h=(1/2)^n$.
The killed volume $v=V_\rho=h+\rho e_1$ has index
$\rho=\eta+n/2\bmod 2$. Both indices are available on every family.

Let $S=\mathrm{Spin}_{2n}^+(q)$, $I=S/\langle v\rangle$ and
$M=(\mathbf{Spin}_{2n}/\langle v\rangle)^F$. The image $I$ has index
two in $M$. The two cosets are distinguished by the lifting bit
`volume`, written $e$ in $F(X)=v^eX$ for a geometric lift $X$.

```ts
import { spinClassCatalog } from 'tschevie';

const catalog = spinClassCatalog(8, 3);
const quotient = 0;
const image = catalog.classes(3, { quotient });
console.log(Array.from(image).length);
console.log(Array.from(catalog.halfSpinClasses(3, quotient, 0)).length);
console.log(Array.from(catalog.halfSpinClasses(3, quotient, 1)).length);
console.log(catalog.halfSpinCounts(quotient).total.evaluate(3).toBigInt());
```

```text
194
148
102
250n
```

## Choosing a representative

Use `halfSpinFamilies(quotient, volume)` for symbolic classes. Omit
`volume` to visit both cosets. On the nonlifting coset an optional
third argument restricts the dimension of one exchanged space over
$\mathbb F_{q^2}$ before the free spectrum is expanded. The same
restriction is the fourth argument to `halfSpinClasses`.
For each entry of `capacities` require
`available(q) >= required`. The number of classes is `multiplicity`.
The product of `centralizerOrder` and `classSize` is `catalog.order()`,
the order of $M$. In each coset the sum of `multiplicity` times
`classSize` equals `catalog.order({ quotient })`. The
[counts by coset](spin-class-catalog.md#full-rational-half-spin-counts)
also follow independently from the diagonal action on rows.

On the image, `family.image` gives the [finite-image representative](spin-class-catalog.md).
The field `diagonal` distinguishes a stable class, a pair exchanged on
primitive forms, and a pair exchanged on spinor signs. On the other
coset, `fixed` records the positive space over $q^2$ and `coordinates`
uses negative Frobenius. The order-four primary has its own partition.
The sign pair `marks` is relative to the ordered frame described below.

```ts
import { spinClassCatalog } from 'tschevie';

const classes = spinClassCatalog(12, 3);
for (const family of classes.halfSpinFamilies(0, 1)) {
  if (family.volume !== 1 || family.fixed?.partition.join() !== '5,1') {
    continue;
  }
  const column = family.specialize(3);
  // In this family the sign spaces fill the rank. There are no free starts.
  console.log(column.point.fixed?.signs, column.point.spinor, column.point.lift);
}
```

```text
[ 1, 1 ] 1 1
[ 1, 1 ] 1 -1
[ -1, -1 ] 1 1
[ -1, -1 ] -1 1
```

Use `family.specialize(q, residues)` to resolve one tuple directly.
`halfSpinClasses(q, quotient, volume)` iterates canonical tuples and
gives the same marked representatives. On the image `column.point` is
in the [Spin packet frame](spin-assembly.md). On the other coset it
can be used in [`nonlifting(point)`](half-spin.md#a-marked-nonlifting-class).
Keep native Green columns, cuts and any row-specific transports in
the same frame. An independent reference lift or table generator
requires its own comparison.

At a Levi position `column.obstruction(free)` takes the selected
determinants before scalar removal. It returns both $e$ and the
[independent kernel bit](spin-assembly.md#lifting-and-levi-obstructions).
For instance on a degree-one linear plane with determinant exponent
$k$, the kernel bit is $k-e\bmod 2$. It can vary between positions
over one class.

## Diagonal action on the image

Write $g$ for the vector projection of $X$, $z$ for the nontrivial
vector kernel element and $H=\mathrm{SO}_{2n}^+(q)$. We use the
[spinor and covering signs](classical-theory/spinor-kernel.md#half-spin-classes-including-those-without-a-rational-spin-lift)
of a proper transporter $k$ with geometric lift $Y$,

$$
 F(Y)Y^{-1}=v^a z^b,\qquad YXY^{-1}X^{-1}=v^t z^r
$$

when $k$ carries $g$ to $(-1)^t g$. In particular the diagonal
action has $a=1$. A transporter with $b=0$ lifts into the required
coset. If $b=1$, composing with a rational proper isometry of
nonsquare spinor norm changes the spinor mark. The covering mark
changes by $(-1)^r$. We compare these changes modulo the
[central fusion of the marked fibre](spin-class-fusion.md).

A proper similitude of nonsquare multiplier, divided by a square
root of its multiplier, gives $F(k)=-k$. It scales every fixed
primitive form by a nonsquare in the rational model. Thus each
determinant sign on an odd length of multiplicity $l$ acquires
$(-1)^l$. Free labels are unchanged. Compare these forms with the
original ones after normalization by simultaneous negation of the
whole spectrum. If the labels differ, retain all image classes
above the larger label. This selects one member of every pair
without identifying independently marked lifts.

Three cases decide the action when the labels agree.

1. **Unchanged forms with an odd chain.** A commuting similitude can
   be chosen proper on each fixed space. Indeed the odd primitive
   spaces have even dimension and admit either multiplier in the proper
   similitude group. The alternating factors and the free pairs also
   admit both multipliers, by the symplectic and norm maps. The
   normalized isometry has covering commutator $+1$ by its determinant
   on the negative space. A free odd chain or an even-dimensional odd
   primitive allows either spinor sign in the centralizer with this
   commutator. Every lift is stable.
2. **All chains even.** For the skew Cayley operator $N$ let
   $L=\sum_{j\ge1}(\operatorname{im}N^j\cap\ker N^j)$. It consists
   of the bottom halves of the chains and is maximal isotropic.
   The normalized isometry preserves $L$ with determinant one. On
   the length-$j$ graded piece its determinant contributes the
   primitive determinant to power $j/2$, and each primitive form
   is alternating. On the stabilizer of $L$ the spin cover takes
   the square root of the determinant on $L$, as one sees on a
   hyperbolic basis and the odd-order radical. Hence $F(Y)Y^{-1}$
   has half determinant $+1$ there.

   In the [ordered frame](ordinary-selection.md#maximal-two-plane-flags)
   use the **entire first chain** of each alternating pair on the
   fixed spaces and the marked eigenspaces on the free part. Both
   intersect $L$ in half their dimension over the algebraic closure.
   The component change from the coordinate half to $L$ thus has
   parity $n/2+o$, where $o$ is the odd-end bit. On the coordinate
   isotropic space $V_\rho$ has half determinant $(-1)^{\rho+n/2}$.
   The diagonal action therefore multiplies the spinor mark by
   $(-1)^{\rho+o}$ and keeps the lift sign. Apply that change to the
   finite-image orbit. See Corollary 7.8 of the Spin paper.

3. **Forms exchanged by negation.** There are odd chains on both
   fixed spaces. The joint stabilizer is full unless the free
   chains are even and the odd primitives are single lines, all
   of one sign on the positive space and the opposite sign on
   the negative space. In this last case the stabilizer is
   $\{(+,+),(-,-)\}$, so it suffices to prove $b=r$.

   Model the two spaces by $Q$ and $\delta Q$ with identical
   unipotent operators and $\delta$ nonsquare. Use orthogonal
   bases $a_i,b_i$ of equal norms, dividing the second rational
   basis by $\sqrt\delta$. Thus $F(b_i)=-b_i$. Interchange the
   bases. In their common even dimension $m$ the isometry is
   proper. Its lift is the ordered Clifford product of $a_i-b_i$
   divided by $\sqrt{2^m\det Q}$. Take the normalized volume of
   the $b_i$ for the semisimple lift. In $F(Y)Y^{-1}$ the paired
   products are $(a_i+b_i)(a_i-b_i)=-2a_i b_i$. The commutator
   with the volume has the same normalized products since $m$
   is even. The only possible discrepancy is the quadratic
   character of $\det Q$. This is positive since $g\in\Omega$
   and all free multiplicities are even.

   On the free part compose a rational matching isometry with a
   commuting normalized similitude. Both preserve the bottom
   halves as above. The Frobenius quotient and the commutator
   over $-I$ both have half determinant one there. The unipotent
   lift is unique of odd order. This proves $b=r$ and stability.

A stable class doubles its image centralizer order in $M$. An
exchanged pair doubles the class size instead.

## The nonlifting coset

Now $F(g)=-g$. Conjugacy under $M$ on this coset is already conjugacy
under $I$, since the element being conjugated represents the other
coset and centralizes itself.

### The projection and the proper frame

The sign spaces are exchanged. Take the positive space $W$ of even
dimension $m$ over $E=\mathbb F_{q^2}$ and its conjugate. The form on
their rational sum is the transfer of the form on $W$. Every remaining
pair of reciprocal eigenvalues has a return under $T(\alpha)=-\alpha^q$.
The trace determinant occurs $m$ times in the transfer, so its contribution
is square. The ambient space is split precisely when the determinant
character on $W$ equals the product of the free return signs raised
to their partition sizes. Indeed the transferred space has Witt sign
equal to that character, and a unitary block reverses the sign once
per copy.

These data classify the full isometry orbits. On $W$ use the
[primitive forms](classical-theory/spinor-kernel.md#the-class-record)
over $E$. On each free pair the return preserves the two sides or
interchanges them. The centralizer is respectively linear or unitary
over the return field, with unipotent orbit given by its partition.
All these centralizers act properly. In particular a determinant on
$W$ occurs together with its conjugate. Thus every projection has
two $H$-orbits. An improper rational isometry interchanges $V_0$ and
$V_1$ in $F(X)X^{-1}$. Exactly one end belongs to the chosen quotient.

For the free coordinates use the [four-set count](spin-character-catalog.md#counting-and-choosing-the-free-starts)
with negative cover. Dividing by a square root of a nonsquare
multiplier turns ordinary Frobenius into $T$. The order-four primary
has phase $1/4$ and return sign $-\kappa_q(-1)$. For a different
coordinate let $d$ be its degree, $s$ its sign and $j$ its exchange
bit. Thus $T^d(\alpha)=(-1)^j\alpha^s$. With $\delta=d\bmod2$ and
$\epsilon=j+\delta\bmod2$, the starting phase is

$$
 y_0=\frac{k+\epsilon/2}{q^d-s}.
$$

Take the least phase among all four sides and all conjugates. Require
distinct sides and full period on the four-set, and increasing starts
within each type. The sets of candidates under $F$ and $T$ agree.
For $j=0$ the two partitions are at $y_0$ and $y_0+1/2$ modulo one.
For $j=1$ there is one linear primary of degree $2d$.

To see how `orientation` chooses the proper end, write $y$ for the
ordered logarithm of the semisimple part. Use $m/2$ zeros and $m/2$
halves, then each free phase in $T$-order repeated by the partition
size. The signed Frobenius permutation $P$ exchanges the two sign
spaces, reversing one plane on return if $W$ is nonsplit. It advances
each free cycle, reversing on unitary return. Its total sign is
positive by the Witt test. Since the Spin coroot lattice consists
of integral vectors of even sum, the volume bit in this frame is

$$
 B=\sum_i (qPy-y-h)_i\bmod2 .
$$

Integral changes of $y$ preserve $B$. Reversing one coordinate
changes it by one, so the required end is $B+\rho\bmod2$.
`logarithm` reverses the first coordinate for an odd end and then
adds $e_1$ for a negative covering mark.

For explicit coefficients put $Q=q^d$, $S_d=1+q+\cdots+q^{d-1}$.
The sign spaces contribute $(m/2)(q-3)/2$ plus the nonsplit bit of
$W$. A copy of the order-four primary of return sign $s$ contributes
$(sq-3)/4$. On a free cycle take $y_i=q^i y_0-S_i/2$ before reduction.
All interior entries of $qPy-y-h$ vanish. The last is
$(sQ-1)y_0-s(S_d-1)/2-1/2$. Consequently separate sides of sizes
$t,u$ contribute modulo two

$$
 (t+u)\left(k+\frac{s\delta-s(S_d-1)-1}{2}\right)
       +u\frac{sQ-1}{2}.
$$

For a joined return apply the same calculation at degree $2d$ with
sign $+1$. Its contribution is
$t((Q+s)(1-\delta)-S_{2d})/2$ since the coefficient of $k$ is even.
All constants use only $q\bmod8$.

### The marks above a projection

Write $C$ for the order of the vector centralizer. Multiply the full
orthogonal unipotent centralizer of $W$ at $q^2$ by the linear and
unitary unipotent centralizers at their return degrees. There is no
determinant divisor because the two fixed factors are exchanged.

Above one proper projection use the two signs of the rational
transporter and of the covering translate. For a nonempty
staircase the [ordered rotation frame](half-spin.md#transporting-a-staircase)
fixes a common origin. By
[Proposition 3 and its transfer calculation](classical-theory/spinor-kernel.md#half-spin-classes-including-those-without-a-rational-spin-lift),
the centralizer changes them by $(-1,+1)$ if a free chain is odd,
and by $(-a,-1)$ for each odd primitive line of character $a$ on
$W$. A repeated odd length allows both characters.

Negation exchanges the separate decorations and conjugates $W$,
preserving its primitive signs. Keep the larger decoration list
when they differ. When they agree there is a proper matching
isometry. Indeed multiplication by the rational volume preserves
the prescribed end. We need its two signs only modulo the
centralizer changes.

- **Odd chains on $W$.** The mark stabilizer is full unless all
  free chains are even and the odd primitives are single lines
  of one character. For square lines use the rational antidiagonal
  chain models. Interchange the two sign spaces by field conjugation.
  The negative space has form $2\delta Q_W$ for a nonsquare
  $\delta\in\mathbb F_q$, with square determinant since $m$ is
  even and the model has square determinant. The normalized volume
  is carried to its Frobenius image. For nonsquare lines a covering
  change is already allowed. Multiply the odd models by a common
  nonsquare $a\in E$ and use $x\mapsto a^{(q-1)/2}x^q$ on them.
  This preserves the trace form and squares to $-1$. On a transferred
  length $j$ its spinor norm is represented by
  $\det((1+k)/2)=2^{-j}$, by the spinor norm formula for an isometry
  without eigenvalue $-1$. The total odd length is even. Even
  chains on either part have positive spinor sign by the bottom
  halves argument. On the free part the matched even chains also
  give trivial covering comparison, as in the calculation below
  applied to the free rank. Thus the match fixes all mark classes.
- **No odd chains on $W$.** If all free chains are even the
  transporter has positive spinor sign by the same bottom halves
  argument. Otherwise either sign is already allowed. For the
  covering sign use the [signed permutation comparison](spin-class-fusion.md#comparison-within-a-fixed-fibre).
  The number $R$ of reversals is the size at $1/4$ plus $2dt$
  for every joined inverse return. The fixed copies can be
  exchanged with no reversals in the bottom-half frame.
  If $w$ is this matching permutation, the sum of the entries of
  $wy-y-h$ is $(n+R)/2$ modulo two. Each reversed two-cycle
  contributes one to $-2\sum_{\rm reversed}y_i$ modulo two,
  and each reversed singleton contributes $-1/2$. There are
  evenly many singletons. Subtracting the Frobenius comparison
  gives the covering bit $(n+R)/2+B\bmod2$. Changing ends
  reverses both bits together. The weights of $B$ vanish for
  matched decorations, so the comparison is constant throughout
  this family. A nonzero bit adds $(+1,-1)$ to the stabilizer.

Let $A$ be the resulting subgroup of changes. There are $4/|A|$
representatives. For distinct projections the two $H$-classes
each have size $|H|/C$. Each vector representative has two lifts
and the volume identifies the two sides in pairs, giving $2|H|/C$
points. For a matched projection the same argument gives $|H|/C$.
The surviving mark classes have equal size, since conjugation by
rational proper isometries and multiplication by $z$ permute them
transitively. As $|M|=|H|$, the centralizer in $M$ has order
$2C/|A|$ for distinct projections and $4C/|A|$ for a match.
