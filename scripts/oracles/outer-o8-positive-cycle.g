# Exact controls for Q_(+3) on C4 plus a split identity four-space.
# Run with GAP 4.14.0 and CTblLib 1.3.11. See docs/outer-orthogonal-traces.md.
if LoadPackage("ctbllib") = fail then Error("CTblLib is required"); fi;

# Enumerate via invariant flags, without projecting onto the C4 summand.
# For W already found, enumerate singular lines in
# (preimage of W under T) intersect W^perp, modulo W.
StableSpaces := function(q)
  local F, T, Q, I, B, next, spaces, i, L, W, v, U, A, j, pts,
        pointCount, counts, green, image, form, key;
  F := GF(q);
  I := IdentityMat(8,F);
  T := NullMat(8,8,F);
  for i in [2..4] do T[i][i-1] := One(F); od;
  Q := x -> x[1]*x[4]+x[2]*x[3]+x[2]*x[4]+x[2]^2+x[5]*x[6]+x[7]*x[8];
  form := rows -> List(rows,x -> List(rows,y -> Q(x+y)-Q(x)-Q(y)));
  B := form(I);
  if RankMat(B) <> 8 or form(I+T) <> B or List(I,Q) <> List(I+T,Q)
     or RankMat(T) <> 3 or RankMat(T^3) <> 1 or not IsZero(T^4) then
    Error("Incorrect quadratic model or action");
  fi;
  # The displayed four-space certifies the ambient plus type.
  L := I{[1,3,5,7]};
  if not IsZero(form(L)) or not ForAll(L,x -> IsZero(Q(x))) then
    Error("Expected a totally singular four-space");
  fi;
  pts := [];
  spaces := [[]];
  for j in [1..3] do
    next := [];
    for W in spaces do
      if j = 1 then
        A := NullspaceMat(T);
      else
        U := List(NullspaceMat(Concatenation(T,W)),v -> v{[1..8]});
        U := NullspaceMat(U*B*TransposedMat(W))*U;
        A := BaseSteinitzVectors(U,W).factorspace;
      fi;
      key := Length(A);
      if key > 0 then
        if not IsBound(pts[key]) then
          pts[key] := List(Subspaces(F^key,1),L -> Basis(L)[1]);
        fi;
        for v in pts[key] do
          image := v*A;
          if IsZero(Q(image)) then
            Add(next,TriangulizedMat(Concatenation(W,[image])));
          fi;
        od;
      fi;
    od;
    spaces := Set(next);
    if j = 1 then pointCount := Length(spaces); fi;
  od;
  counts := List([0..2],i -> Number(spaces,L -> RankMat(L*T)=i));
  if counts <> [2*(q+1),(q+1)^2*(q-1),0] then Error("Stable-space counts"); fi;
  green := counts[1]*(1-q)*(1-q^2)+counts[2]*(1-q)+counts[3];
  if green <> (q^2-1)^2 then Error("Weighted count"); fi;
  Print("q=",q,"  singular lines=",pointCount,"  ranks 0,1,2=",counts,
        "  weighted sum=",green,"\n");
  return pointCount;
end;;

# Use the 135-point action to identify both columns before looking
# at the degree-6075 entries. Distinguish GAP and ATLAS class names.
CheckTable := function(pointCount)
  local t, irr, degrees, orders, outer, involutions, fourth, pairs,
        options, pin, target, points, symmetry, rows, positive, negative;
  t := CharacterTable("O8+(2).2");
  irr := Irr(t);
  degrees := List(irr,r -> r[1]);
  orders := OrdersClassRepresentatives(t);
  outer := Filtered([1..Length(orders)],j -> irr[2][j] = -1);
  if Positions(degrees,1) <> [1,2] or irr[1] <> TrivialCharacter(t) then
    Error("Unexpected linear characters");
  fi;
  involutions := Filtered(outer,j -> orders[j] = 2);
  fourth := Filtered(outer,j -> orders[j] = 4);
  pairs := Filtered(Combinations([3..Length(irr)],2),
                    p -> Sum(degrees{p}) = 134);
  options := Cartesian(pairs,involutions);
  pin := Filtered(options,a -> 1+Sum(a[1],i -> irr[i][a[2]]) = 63);
  if Length(pin) <> 1 then Error("Ambiguous point action or symmetry"); fi;
  symmetry := pin[1][2];
  points := irr[1] + Sum(irr{pin[1][1]});
  target := Filtered(fourth,j -> points[j] = pointCount);
  if Length(target) <> 1 then Error("Ambiguous order-four column"); fi;
  target := target[1];
  Print("GAP ",GAPInfo.Version," / CTblLib ",PackageInfo("ctbllib")[1].Version,
        " / ",Identifier(t),"\n");
  Print("Point action ",pin[1][1]," plus 1, order-four counts ",
        List(fourth,j -> points[j]),"\n");
  Print("Columns ",[symmetry,target],"  GAP ",
        ClassNames(t){[symmetry,target]},"  ATLAS ",
        AtlasClassNames(t){[symmetry,target]},"\n");
  # 2025 singular three-spaces, 135 in the mirror, GL3 degree 3.
  rows := Positions(degrees,2025*3);
  positive := Filtered(rows,i -> irr[i][symmetry]=135*3);
  negative := Filtered(rows,i -> irr[i][symmetry]=-135*3);
  if [symmetry,target] <> [41,44] or positive <> [66] or negative <> [67] then
    Error("Unexpected class or extension numbering");
  fi;
  if [irr[positive[1]][target],irr[negative[1]][target]] <> [9,-9] then
    Error("Twisted value disagreement");
  fi;
  Display(t,rec(classes:=[1,symmetry,target],chars:=Concatenation([1],pin[1][1],rows)));
end;;

fixedLines := List([2,4,8],StableSpaces);;
CheckTable(fixedLines[1]);
QUIT;
