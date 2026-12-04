# Exact triality character metadata from MIT Chevie.jl Uch.jl,
# Families.jl and tbl/weyl3d4.jl.
# Copyright (C) 1994-2001 The Chevie Team; Frank Luebeck and Jean Michel.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
unitary_characters_definitions_only=true
include(joinpath(@__DIR__,"unipotent-characters-unitary.jl"))

function triality_character_cases()
  [(family,orientation) for family in ["3D4","3D4sc","3gpin8"] for orientation in 0:1]
end

function triality_character_group(family,orientation)
  W=rootdatum(family)
  if orientation==1
    return spets(Group(W),Int.(W.F)^2)
  end
  W
end

function triality_character_record(family,orientation)
  W=triality_character_group(family,orientation);G=Group(W)
  u=UnipotentCharacters(W);q=Pol([big(0),big(1)])
  generic=degrees(u,q);fake=fakedegrees(u,q)
  names=charnames(u);eigenvalues=eigen(u)
  sourceParameters=[Any[first(only(x)),Int.(last(only(x)))] for x in u.charParams]
  characters=map(eachindex(names)) do i
    cuspidal,relative=sourceParameters[i]
    if isempty(cuspidal)
      cuspidal="Id"
    end
    Dict("name"=>names[i],"parameter"=>Dict("kind"=>"harishChandra",
      "cuspidalName"=>cuspidal,"relativeParameter"=>relative),
      "degree"=>fixture_polynomial(generic[i]),"fakeDegree"=>fixture_polynomial(fake[i]),
      "a"=>u.a[i],"A"=>u.A[i],"frobeniusEigenvalue"=>meta_phase(eigenvalues[i]))
  end
  families=map(u.families) do f
    Dict("name"=>f.name,"characterIndices"=>Int.(f.charNumbers).-1,
      "labels"=>f.charLabels,"fourier"=>fixture_coefficient.(fourier(f)),
      "specialCharacter"=>f.charNumbers[special(f)]-1,"cospecialCharacter"=>f.charNumbers[cospecial(f)]-1)
  end
  sourceFamilyOrder=getindex.(families,"characterIndices")
  sort!(families;by=f->minimum(f["characterIndices"]))
  samples=map([(2,2),(3,3),(4,2),(5,5),(8,2),(9,3)]) do (Q,p)
    values=degrees(u,big(Q))
    all(i->generic[i](big(Q))==values[i],eachindex(values)) || error("Symbolic/numeric triality degree mismatch")
    Dict("fieldSize"=>Q,"characteristic"=>p,"degrees"=>string.(BigInt.(values)))
  end
  Dict("family"=>family,"parameters"=>Int[],"orientation"=>orientation,
    "rootRank"=>rank(G),"simpleRoots"=>Int.(simpleroots(G)),"simpleCoroots"=>Int.(simplecoroots(G)),
    "F"=>Int.(W.F),"simplePermutation"=>[Int(i^W.phi)-1 for i in 1:semisimplerank(G)],
    "characters"=>characters,"sourceCharacterParameters"=>sourceParameters,
    "harishChandraSeries"=>unitary_character_series.(u.harishChandra),
    "almostHarishChandraSeries"=>unitary_character_series.(u.almostHarishChandra),
    "families"=>families,"sourceFamilyOrder"=>sourceFamilyOrder,"degreeSpecializations"=>samples)
end

function triality_characters_export(io=stdout)
  println(io,"TSCHEVIE_CHARACTERS_TRIALITY_SOURCE "*meta_json(Dict("revision"=>metadata_revision,
    "schema"=>"chevie-unipotent-characters-triality-v1")));flush(io)
  for (family,orientation) in triality_character_cases()
    println(io,"TSCHEVIE_CHARACTERS_TRIALITY "*meta_json(triality_character_record(family,orientation)));flush(io)
  end
end
if !isdefined(Main,:triality_characters_definitions_only) || !triality_characters_definitions_only
  triality_characters_export()
end
