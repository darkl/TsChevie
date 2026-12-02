# Exact type A character metadata from MIT Chevie.jl Uch.jl, Families.jl and weyla.jl.
# Jean Michel & Goetz Pfeiffer (C) 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
metadata_definitions_only=true
include(joinpath(@__DIR__,"classical-class-metadata.jl"))
metadata_definitions_only=false
include(joinpath(@__DIR__,"canonical.jl"))

function character_a_record(family,args)
  if family==:torus
    W=torus(only(args))
  else
    W=rootdatum(family,args...)
  end
  u=UnipotentCharacters(W)
  q=Pol([big(0),big(1)])
  generic=degrees(u,q)
  fake=fakedegrees(u,q)
  names=charnames(u)
  eigenvalues=eigen(u)
  characters=map(eachindex(names)) do i
    if semisimplerank(W)==0
      partition=Int.(u.charParams[i][2])
    else
      partition=Int.(last(only(u.charParams[i])))
    end
    Dict("name"=>names[i],"parameter"=>Dict("kind"=>"partition","parts"=>partition),
      "degree"=>fixture_polynomial(generic[i]),"fakeDegree"=>fixture_polynomial(fake[i]),
      "a"=>u.a[i],"A"=>u.A[i],"frobeniusEigenvalue"=>meta_phase(eigenvalues[i]))
  end
  series=map(u.harishChandra) do s
    relative=reflection_group(s[:relativeType])
    Dict("relativeRank"=>semisimplerank(relative),
      "relativeCartan"=>cartan(relative),"levi"=>Int.(s[:levi]).-1,
      "characterIndices"=>Int.(s[:charNumbers]).-1,
      "parameterExponents"=>Int.(s[:parameterExponents]),
      "cuspidalName"=>s[:cuspidalName],"frobeniusEigenvalue"=>meta_phase(s[:eigenvalue]))
  end
  families=map(u.families) do f
    Dict("name"=>f.name,"characterIndices"=>Int.(f.charNumbers).-1,
      "labels"=>f.charLabels,"fourier"=>fixture_coefficient.(fourier(f)),
      "specialCharacter"=>f.charNumbers[special(f)]-1,
      "cospecialCharacter"=>f.charNumbers[cospecial(f)]-1)
  end
  Dict("family"=>string(family),"parameters"=>args,"rootRank"=>rank(W),
    "simpleRoots"=>simpleroots(W),"simpleCoroots"=>simplecoroots(W),
    "characters"=>characters,"harishChandraSeries"=>series,"families"=>families,
    "degreesAt2"=>string.(BigInt.(degrees(u,big(2)))))
end

println("TSCHEVIE_CHARACTERS_A_SOURCE {\"revision\":\""*metadata_revision*"\",\"schema\":\"chevie-unipotent-characters-a-v1\"}");flush(stdout)
for n in [2,3,4,6,9,10,12],family in [:gl,:sl,:pgl]
  println("TSCHEVIE_CHARACTERS_A "*meta_json(character_a_record(family,[n])));flush(stdout)
end
for (family,args) in [(:gl,[1]),(:slmod,[4,2]),(:slmod,[6,2]),(:slmod,[6,3]),
                      (:slmod,[12,3]),(:tgl,[5,2]),(:tgl,[6,5]),(:torus,[0]),(:torus,[3])]
  println("TSCHEVIE_CHARACTERS_A "*meta_json(character_a_record(family,args)));flush(stdout)
end
