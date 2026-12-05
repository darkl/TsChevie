# Ree F4 Springer metadata and ordinary Green functions from MIT Chevie.jl.
# Meinolf Geck, Jean Michel; Copyright (C) 1998-2001 The Chevie Team.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit export only. All source ICC blocks are computed once and reused;
# public generalized ICC and actual values are outside this fixture's scope.
ree_f4_class_definitions_only=true
include(joinpath(@__DIR__,"ree-f4-class-metadata.jl"))
include(joinpath(@__DIR__,"canonical.jl"))
using SHA

# Trace-dual coordinates in (1,zeta8,zeta8^2,zeta8^3), independent of Cyc's printer.
function ree_green_coordinates(x)
  z=E(8)
  a=[convert(Rational{BigInt},sum(galois(x*z^(-j),k) for k in [1,3,5,7])//4) for j in 0:3]
  sum(a[j+1]*z^j for j in 0:3)==x || error("Coefficient is outside Q(zeta8)")
  fixture_fraction.(a)
end

# Exponents are integer powers of v=sqrt(Q), matching CyclotomicHalfPolynomial.
function ree_green_polynomial(x)
  p=x
  if !(p isa Pol) p=Pol(p) end
  [Any[i-1+valuation(p),ree_green_coordinates(c)] for (i,c) in enumerate(coefficients(p)) if !iszero(c)]
end

function ree_green_phase(x)
  for n in 1:8,k in 0:n-1
    if E(n,k)==x return Dict("order"=>n,"exponent"=>k) end
  end
  error("Unexpected Ree Springer scalar")
end

function ree_green_determinant(A)
  n=size(A,1)
  if n==1 return A[1,1] end
  sum((-1)^(j+1)*A[1,j]*ree_green_determinant(A[2:end,[k for k in 1:n if k!=j]]) for j in 1:n)
end

function ree_green_series(uc,indices)
  map(enumerate(uc.springerseries)) do (i,s)
    R=s[:relgroup];n=semisimplerank(R)
    names=charnames(R);hc=get(s,:hc,0)
    if i==1
      names=charinfo(R).kondo;hc=1
    end
    record=Dict{String,Any}("relativeRank"=>n,"relativeCartan"=>zeros(Int,0,0),
      "characterNames"=>names,
      "levi"=>sort(indices[s[:levi]].-1),"defect"=>0,"centralCharacter"=>Int[],
      "harishChandraSeries"=>hc-1,
      "localSystems"=>[pair.-1 for pair in s[:locsys]])
    if n>0
      D=Diagonal(vcat(ones(Int,div(n,2)),fill(root(2),div(n,2))))
      if n==2
        # The existing relative B2 convention has short,long simple roots.
        D=Diagonal([root(2),1])
      end
      B=simpleroots(Group(R))
      record["relativeCartan"]=Int.(D*cartan(Group(R))*inv(D))
      record["relativeFrobenius"]=collect(n-1:-1:0)
      record["relativeFrobeniusPullback"]=Int.(inv(D)*(root(2)*B*R.F*inv(B))*D)
    end
    if haskey(s,:greenSigns) record["greenSigns"]=s[:greenSigns] end
    if haskey(s,:scalars) record["frobeniusScalars"]=ree_green_phase.(s[:scalars]) end
    record
  end
end

function ree_green_components(uc)
  map(uc.classes) do c
    A=get(c.prop,:AuF,c.Au);info=charinfo(A)
    rows=collect(1:nconjugacy_classes(A))
    if haskey(info,:charRestrictions) rows=info.charRestrictions end
    Dict("geometricCharacterIndices"=>rows.-1,"characters"=>ree_green_coordinates.(CharTable(A).irr),
      "classSizes"=>Int.(classinfo(A).classes),"order"=>Int(length(A)),
      "trivialCharacter"=>rows[info.positionId]-1)
  end
end

function ree_f4_green_export(io=stdout)
  overlay=joinpath(@__DIR__,"patches","chevie-jl-exact-x-table.patch")
  digest=bytes2hex(sha256(read(overlay)))
  sourceDigest=bytes2hex(sha256(read(joinpath(dirname(pathof(Chevie)),"Ucl.jl"))))
  digest=="c8c1a3fe1406bf73c625729df5473f3493b2b228b24f9b7d4e010aeed256e678" || error("Overlay differs")
  sourceDigest=="618b8fe2489509541b5476664c4d406044bfc7d95ab584fa0dc87a99e155c2bf" || error("Patched source differs")
  WF=rootdatum("2F4");uc=UnipotentClasses(WF);R=uc.springerseries[1][:relgroup]
  pieces=[ICCTable(uc,i) for i in eachindex(uc.springerseries)]
  v=Mvp(:v);t=Mvp(:t)
  g=GreenTable(uc;q=v,classes=true,icc=pieces)
  h=GreenTable(uc;q=v,classes=false,icc=pieces)
  principal=g.indices[1];length(principal)==11 || error("Principal row count differs")
  words=classinfo(R).classwords
  determinants=[ree_green_determinant(Matrix{Int}(I,4,4)-root(2)*t*reflrep(R,w)) for w in classreps(R)]
  weyl=Dict("classNames"=>classnames(R),"classWords"=>[w.-1 for w in words],
    "classSizes"=>string.(classinfo(R).classes),"characterNames"=>charinfo(R).kondo,
    "characters"=>ree_green_coordinates.(CharTable(R).irr),"restrictions"=>charinfo(R).charRestrictions.-1,
    "order"=>string(length(R)),"dimBu"=>[uc.classes[c].dimBu for (c,a) in uc.springerseries[1][:locsys]],"fakeDegrees"=>ree_green_polynomial.(fakedegrees(R)),
    "torusDeterminants"=>fixture_polynomial.(determinants))
  source=Dict("revision"=>f4_class_revision,"schema"=>"chevie-ree-f4-green-v1","weyl"=>weyl,
    "sourceOverlay"=>Dict("path"=>"scripts/oracles/patches/chevie-jl-exact-x-table.patch","sha256"=>digest,"uclSha256"=>sourceDigest))
  println(io,"TSCHEVIE_REE_F4_GREEN_SOURCE "*f4_class_json(source));flush(io)
  geometry=ree_f4_metadata(uc);components=ree_green_components(uc)
  fields=map([2,8,32,128]) do Q
    value=root(big(Q))
    Dict("fieldSize"=>Q,"green"=>[string(BigInt(Pol(x)(value))) for x in g.scalar[principal,:]],
      "classSizes"=>[string(BigInt(Pol(x)(value))) for x in g.cardClass])
  end
  for (frame,permutation) in [("adjoint",[1,2,3,4]),("adjoint",[4,2,1,3]),
      ("adjoint",[4,3,2,1]),("simply-connected",[1,2,3,4]),("shear",[3,1,4,2])]
    W=f4_class_group(frame,permutation);indices=only(refltype(W)).indices
    record=Dict("frame"=>frame,"permutation"=>permutation.-1,
      "simpleRoots"=>Int.(simpleroots(W)),"simpleCoroots"=>Int.(simplecoroots(W)),
      "canonicalRoots"=>indices.-1,"characteristic"=>2,"springerSeries"=>ree_green_series(uc,indices),
      "rowNames"=>classnames(R),"rowWords"=>[indices[word].-1 for word in words],
      "columnNames"=>geometry["rationalClassNames"],"rationalClasses"=>[x.-1 for x in g.classes],
      "localSystems"=>[x.-1 for x in h.locsys],"components"=>components,
      "green"=>ree_green_polynomial.(g.scalar[principal,:]),"localGreen"=>ree_green_polynomial.(h.scalar[principal,:]),
      "classSizes"=>[fixture_polynomial(Pol(x)(root(Mvp(:Q)))) for x in g.cardClass],"specializations"=>fields)
    println(io,"TSCHEVIE_REE_F4_GREEN "*f4_class_json(record));flush(io)
  end
end

if !isdefined(Main,:ree_f4_green_definitions_only) || !ree_f4_green_definitions_only
  ree_f4_green_export()
end
