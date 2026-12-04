# Exact split B/C characters from MIT Chevie.jl Uch.jl, Symbols.jl,
# Families.jl and tbl/weylbc.jl. Jean Michel & Goetz Pfeiffer (C) 1994-2012.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
unitary_characters_definitions_only=true
include(joinpath(@__DIR__,"unipotent-characters-unitary.jl"))

function bc_character_cases()
  cases=Tuple{Symbol,Int}[]
  for r in [1,2,3,4,6,7,8]
    for family in [:pso,:so,:spin]
      push!(cases,(family,2r+1))
    end
    for family in [:sp,:psp,:csp]
      push!(cases,(family,2r))
    end
  end
  cases
end
function bc_character_record(family,n)
  W=rootdatum(family,n);u=UnipotentCharacters(W)
  q=Pol([big(0),big(1)]);generic=degrees(u,q);fake=fakedegrees(u,q)
  names=charnames(u);eigenvalues=eigen(u);numeric=degrees(u,big(2))
  characters=map(eachindex(names)) do i
    S=only(u.charSymbols[i])
    if length(S.S)==1
      parameter=Dict("kind"=>"partition","parts"=>Int.(partβ(only(S.S))))
    else
      parameter=Dict("kind"=>"symbol","symbol"=>[Int.(row) for row in S.S])
    end
    generic[i](big(2))==numeric[i] || error("Exact symbolic/numeric degree mismatch")
    Dict("name"=>names[i],"parameter"=>parameter,
      "degree"=>fixture_polynomial(generic[i]),"fakeDegree"=>fixture_polynomial(fake[i]),
      "a"=>u.a[i],"A"=>u.A[i],"frobeniusEigenvalue"=>meta_phase(eigenvalues[i]))
  end
  families=map(u.families) do f
    Dict("name"=>f.name,"characterIndices"=>Int.(f.charNumbers).-1,
      "labels"=>f.charLabels,"fourier"=>fixture_coefficient.(fourier(f)),
      "specialCharacter"=>f.charNumbers[special(f)]-1,
      "cospecialCharacter"=>f.charNumbers[cospecial(f)]-1)
  end
  # Julia's family dictionary iteration is incidental. Keep every block's
  # literal order and indices, and order blocks by their first global character.
  sourceFamilyOrder=getindex.(families,"characterIndices")
  sort!(families;by=f->minimum(f["characterIndices"]))
  Dict("family"=>string(family),"parameters"=>[n],"rank"=>semisimplerank(W),
    "rootRank"=>rank(W),"simpleRoots"=>Int.(simpleroots(W)),"simpleCoroots"=>Int.(simplecoroots(W)),
    "characters"=>characters,"harishChandraSeries"=>unitary_character_series.(u.harishChandra),
    "almostHarishChandraSeries"=>unitary_character_series.(u.almostHarishChandra),
    "families"=>families,"sourceFamilyOrder"=>sourceFamilyOrder,
    "degreesAt2"=>string.(BigInt.(numeric)))
end
function bc_characters_export(io=stdout)
  println(io,"TSCHEVIE_CHARACTERS_BC_SOURCE "*meta_json(Dict("revision"=>metadata_revision,"schema"=>"chevie-unipotent-characters-bc-v1")));flush(io)
  for (family,n) in bc_character_cases()
    println(io,"TSCHEVIE_CHARACTERS_BC "*meta_json(bc_character_record(family,n)));flush(io)
    GC.gc()
  end
end
if !isdefined(Main,:bc_characters_definitions_only) || !bc_characters_definitions_only
  bc_characters_export()
end
