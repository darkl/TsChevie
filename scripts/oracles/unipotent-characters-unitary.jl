# Exact unitary character metadata from MIT Chevie.jl Uch.jl, Families.jl and weyl2a.jl.
# Frank Luebeck & Jean Michel (C) 1992--2001; Jean Michel & Goetz Pfeiffer (C) 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
using LinearAlgebra: I
metadata_definitions_only=true
include(joinpath(@__DIR__,"classical-class-metadata.jl"))
metadata_definitions_only=false
include(joinpath(@__DIR__,"canonical.jl"))

function unitary_character_cases()
  cases=[(family,[n]) for n in [2,3,4,5,6,8,10,12] for family in [:u,:su,:psu]]
  append!(cases,[(:sumod,[4,2]),(:sumod,[6,2]),(:sumod,[6,3]),(:sumod,[8,2]),(:sumod,[12,3])])
  cases
end
function unitary_character_group(family,args)
  if family==:sumod
    G=rootdatum(:slmod,args...)
    return spets(G,-Matrix{Int}(I,rank(G),rank(G)))
  end
  rootdatum(family,args...)
end
function unitary_character_series(s)
  relative=reflection_group(s[:relativeType])
  G=relative isa Spets ? Group(relative) : relative
  result=Dict("relativeRank"=>semisimplerank(G),"relativeCartan"=>Int.(cartan(G)),
    "levi"=>Int.(s[:levi]).-1,"characterIndices"=>Int.(s[:charNumbers]).-1,
    "parameterExponents"=>Int.(get(s,:parameterExponents,Int[])),
    "cuspidalName"=>s[:cuspidalName],"frobeniusEigenvalue"=>meta_phase(s[:eigenvalue]))
  if relative isa Spets && any(i^relative.phi!=i for i in 1:semisimplerank(G))
    result["relativeFrobenius"]=[Int(i^relative.phi)-1 for i in 1:semisimplerank(G)]
  end
  result
end
function unitary_character_record(family,args)
  W=unitary_character_group(family,args);G=W isa Spets ? Group(W) : W;u=UnipotentCharacters(W)
  q=Pol([big(0),big(1)]);generic=degrees(u,q);fake=fakedegrees(u,q)
  names=charnames(u);eigenvalues=eigen(u)
  characters=map(eachindex(names)) do i
    partition=partβ(only(only(u.charSymbols[i]).S))
    Dict("name"=>names[i],"parameter"=>Dict("kind"=>"partition","parts"=>Int.(partition)),
      "degree"=>fixture_polynomial(generic[i]),"fakeDegree"=>fixture_polynomial(fake[i]),
      "a"=>u.a[i],"A"=>u.A[i],"frobeniusEigenvalue"=>meta_phase(eigenvalues[i]))
  end
  families=map(u.families) do f
    Dict("name"=>f.name,"characterIndices"=>Int.(f.charNumbers).-1,
      "labels"=>f.charLabels,"fourier"=>fixture_coefficient.(fourier(f)),
      "specialCharacter"=>f.charNumbers[special(f)]-1,
      "cospecialCharacter"=>f.charNumbers[cospecial(f)]-1)
  end
  Dict("family"=>string(family),"parameters"=>args,"rootRank"=>rank(G),
    "simpleRoots"=>Int.(simpleroots(G)),"simpleCoroots"=>Int.(simplecoroots(G)),"F"=>(W isa Spets ? Int.(W.F) : Matrix{Int}(I,rank(G),rank(G))),
    "characters"=>characters,"harishChandraSeries"=>unitary_character_series.(u.harishChandra),
    "almostHarishChandraSeries"=>unitary_character_series.(u.almostHarishChandra),
    "families"=>families,"degreesAt2"=>string.(BigInt.(degrees(u,big(2)))))
end
function unitary_characters_export(io=stdout)
  println(io,"TSCHEVIE_CHARACTERS_UNITARY_SOURCE "*meta_json(Dict("revision"=>metadata_revision,"schema"=>"chevie-unipotent-characters-unitary-v1")));flush(io)
  for (family,args) in unitary_character_cases()
    println(io,"TSCHEVIE_CHARACTERS_UNITARY "*meta_json(unitary_character_record(family,args)));flush(io)
  end
end
if !isdefined(Main,:unitary_characters_definitions_only) || !unitary_characters_definitions_only
  unitary_characters_export()
end
