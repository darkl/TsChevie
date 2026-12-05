# Standalone Ree F4 characters from MIT Chevie.jl Uch.jl and tbl/weyl2f4.jl.
# Meinolf Geck, Jean Michel; Copyright (C) 1998-2001 The Chevie Team.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit export only. No classes, Green tables or ICC factors are constructed.
ree_f4_class_definitions_only=true
include(joinpath(@__DIR__,"ree-f4-class-metadata.jl"))
include(joinpath(@__DIR__,"canonical.jl"))
using SHA

# a/A use exact half-integral Q exponents; coefficients use rational strings.
f4_class_json(x::Rational)=begin
  denominator(x) in (1,2) || error("Metadata is not a half integer")
  string(numerator(x)/denominator(x))
end

function ree_character_phase(x)
  for n in 1:24,k in 0:n-1
    if E(n,k)==x return Dict("order"=>n,"exponent"=>k) end
  end
  error("Unexpected Ree character eigenvalue")
end

# Phi16=X^8+1: its monomial basis is orthogonal for the Galois trace pairing.
function ree_character_coordinates(x)
  z=E(16)
  a=[convert(Rational{BigInt},sum(galois(x*z^(-j),k) for k in 1:2:15)//8) for j in 0:7]
  sum(a[j+1]*z^j for j in 0:7)==x || error("Coefficient is outside Q(zeta16)")
  fixture_fraction.(a)
end

function ree_character_polynomial(x)
  p=x isa Pol ? x : Pol(x)
  [Any[i-1+valuation(p),ree_character_coordinates(c)] for (i,c) in enumerate(coefficients(p)) if !iszero(c)]
end

function ree_character_series(s,indices)
  relative=reflection_group(s[:relativeType]);R=relative isa Spets ? Group(relative) : relative
  n=semisimplerank(R)
  result=Dict("relativeRank"=>n,"relativeCartan"=>ree_character_coordinates.(cartan(R)),
    "levi"=>sort(indices[s[:levi]].-1),"characterIndices"=>Int.(s[:charNumbers]).-1,
    "parameterExponents"=>Int.(get(s,:parameterExponents,Int[])),
    "cuspidalName"=>s[:cuspidalName],"frobeniusEigenvalue"=>ree_character_phase(s[:eigenvalue]))
  if relative isa Spets && any(i^relative.phi!=i for i in 1:n)
    result["relativeFrobenius"]=[Int(i^relative.phi)-1 for i in 1:n]
  end
  result
end

function ree_f4_characters_export(io=stdout)
  W=rootdatum("2F4");u=UnipotentCharacters(W);v=Pol([big(0),big(1)])
  generic=degrees(u,v);fake=fakedegrees(u,v);names=charnames(u);phases=eigen(u)
  length(names)==21 || error("Ree character count differs")
  characters=map(eachindex(names)) do i
    cusp,parameter=only(u.charParams[i])
    if isempty(cusp) cusp="Id" end
    Dict("name"=>names[i],"parameter"=>Dict("kind"=>"harishChandra","cuspidalName"=>cusp,
      "relativeParameter"=>Int.(parameter)),"degree"=>ree_character_polynomial(generic[i]),
      "fakeDegree"=>ree_character_polynomial(fake[i]),"a"=>u.a[i]//2,"A"=>u.A[i]//2,
      "frobeniusEigenvalue"=>ree_character_phase(phases[i]))
  end
  families=map(u.families) do f
    Dict("name"=>f.name,"characterIndices"=>Int.(f.charNumbers).-1,"labels"=>f.charLabels,
      "fourier"=>ree_character_coordinates.(fourier(f)),
      "specialCharacter"=>f.charNumbers[special(f)]-1,"cospecialCharacter"=>f.charNumbers[cospecial(f)]-1)
  end
  sourceFamilyOrder=getindex.(families,"characterIndices")
  sort!(families;by=f->minimum(f["characterIndices"]))
  samples=map([2,8,32,128]) do Q
    values=degrees(u,root(big(Q)))
    all(i->generic[i](root(big(Q)))==values[i],eachindex(values)) || error("Symbolic/numeric degree mismatch")
    Dict("fieldSize"=>Q,"degrees"=>string.(BigInt.(values)))
  end
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dirname(pathof(Chevie)),p)))))
    for p in ["Uch.jl","Families.jl","tbl/weyl2f4.jl"]]
  println(io,"TSCHEVIE_REE_F4_CHARACTERS_SOURCE "*f4_class_json(Dict("revision"=>f4_class_revision,
    "schema"=>"chevie-ree-f4-characters-v1","sourceFiles"=>files)));flush(io)
  for (frame,permutation) in [("adjoint",[1,2,3,4]),("adjoint",[4,2,1,3]),
      ("adjoint",[4,3,2,1]),("simply-connected",[1,2,3,4]),("shear",[3,1,4,2])]
    G=f4_class_group(frame,permutation);indices=only(refltype(G)).indices
    record=Dict("frame"=>frame,"permutation"=>permutation.-1,"rootRank"=>rank(G),
      "simpleRoots"=>Int.(simpleroots(G)),"simpleCoroots"=>Int.(simplecoroots(G)),
      "canonicalRoots"=>indices.-1,"characters"=>characters,"families"=>families,
      "sourceFamilyOrder"=>sourceFamilyOrder,"degreeSpecializations"=>samples,
      "harishChandraSeries"=>[ree_character_series(s,indices) for s in u.harishChandra],
      "almostHarishChandraSeries"=>[ree_character_series(s,indices) for s in u.almostHarishChandra])
    println(io,"TSCHEVIE_REE_F4_CHARACTERS "*f4_class_json(record));flush(io)
  end
end

if !isdefined(Main,:ree_f4_characters_definitions_only) || !ree_f4_characters_definitions_only
  ree_f4_characters_export()
end
