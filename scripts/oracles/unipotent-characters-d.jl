# Exact split D characters from MIT Chevie.jl Uch.jl, Symbols.jl,
# Families.jl and tbl/weyld.jl.
# (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
unitary_characters_definitions_only=true
include(joinpath(@__DIR__,"unipotent-characters-unitary.jl"))

function d_character_cases()
  cases=Tuple{String,Int,Int}[]
  for r in 4:9
    for family in ["pso","so","spin","cso","gpin","gspin","spin-torus"]
      push!(cases,(family,2r,0))
    end
    if iseven(r)
      for orientation in 0:1
        push!(cases,("halfspin",2r,orientation))
      end
    end
  end
  for n in [8,12]
    push!(cases,("gspin-inverse",n,0))
  end
  cases
end

function d_character_group(family,n,orientation)
  if family in ["gspin","gspin-inverse"]
    cso=rootdatum(:cso,n)
    G=rootdatum(simplecoroots(cso),simpleroots(cso))
    if family=="gspin-inverse"
      tau=Matrix{Int}(I,rank(G),rank(G))
      tau[1,:].=-1
      return spets(G,tau)
    end
    return G
  elseif family=="spin-torus"
    G=rootdatum(:spin,n)
    padding=zeros(Int,semisimplerank(G),1)
    return rootdatum(hcat(simpleroots(G),padding),hcat(simplecoroots(G),padding))
  end
  G=rootdatum(Symbol(family),n)
  if family=="halfspin" && orientation==1
    p=vcat([2,1],3:semisimplerank(G))
    G=rootdatum(simpleroots(G)[p,:],simplecoroots(G)[p,:])
  end
  G
end

function d_character_record(family,n,orientation)
  W=d_character_group(family,n,orientation)
  G=W isa Spets ? Group(W) : W
  u=UnipotentCharacters(W)
  q=Pol([big(0),big(1)])
  generic=degrees(u,q);fake=fakedegrees(u,q)
  names=charnames(u);eigenvalues=eigen(u);numeric=degrees(u,big(2))
  characters=map(eachindex(names)) do i
    S=only(u.charSymbols[i])
    parameter=Dict{String,Any}("kind"=>"symbol","symbol"=>[Int.(row) for row in S.S])
    if S.repeats>1
      parameter["degeneracy"]=S.no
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
  sourceFamilyOrder=getindex.(families,"characterIndices")
  sort!(families;by=f->minimum(f["characterIndices"]))
  Dict("family"=>family,"parameters"=>[n],"orientation"=>orientation,
    "rank"=>semisimplerank(G),"rootRank"=>rank(G),
    "simpleRoots"=>Int.(simpleroots(G)),"simpleCoroots"=>Int.(simplecoroots(G)),
    "F"=>(W isa Spets ? Int.(W.F) : Matrix{Int}(I,rank(G),rank(G))),
    "characters"=>characters,"harishChandraSeries"=>unitary_character_series.(u.harishChandra),
    "almostHarishChandraSeries"=>unitary_character_series.(u.almostHarishChandra),
    "families"=>families,"sourceFamilyOrder"=>sourceFamilyOrder,
    "degreesAt2"=>string.(BigInt.(numeric)))
end

function d_characters_export(io=stdout)
  println(io,"TSCHEVIE_CHARACTERS_D_SOURCE "*meta_json(Dict("revision"=>metadata_revision,"schema"=>"chevie-unipotent-characters-d-v1")));flush(io)
  for (family,n,orientation) in d_character_cases()
    println(io,"TSCHEVIE_CHARACTERS_D "*meta_json(d_character_record(family,n,orientation)));flush(io)
    GC.gc()
  end
end
if !isdefined(Main,:d_characters_definitions_only) || !d_characters_definitions_only
  d_characters_export()
end
