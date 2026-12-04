# Exact order-two D character metadata from MIT Chevie.jl Uch.jl,
# Symbols.jl, Families.jl and tbl/weyl2d.jl.
# (C) Frank Luebeck 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
d_characters_definitions_only=true
include(joinpath(@__DIR__,"unipotent-characters-d.jl"))

function td_character_cases()
  cases=Tuple{String,Int,String,Int}[]
  for r in 4:9
    for family in ["pso-","so-","spin-","cso-","gpin-","gspin-","spin-torus-"]
      push!(cases,(family,2r,"standard",0))
    end
  end
  for n in [8,12]
    push!(cases,("gspin-inverse-",n,"standard",0))
  end
  for family in ["pso-","spin-"],variant in ["swap03","swap13"]
    push!(cases,(family,8,variant,0))
  end
  for orientation in 0:1
    push!(cases,("halfspin-",8,"preserving",orientation))
  end
  cases
end

function td_character_group(family,n,variant,orientation)
  if family=="halfspin-"
    G=d_character_group("halfspin",n,orientation)
    if orientation==0
      permutation=[1,4,3,2]
    else
      permutation=[4,2,3,1]
    end
    return spets(G,Perm(permutation))
  elseif variant in ["swap03","swap13"]
    G=rootdatum(Symbol(chop(family)),n)
    if variant=="swap03"
      permutation=[4,2,3,1]
    else
      permutation=[1,4,3,2]
    end
    return spets(G,Perm(permutation))
  elseif family in ["gspin-","gspin-inverse-"]
    G=d_character_group("gspin",n,0)
    W=spets(G,Perm(1,2))
    if family=="gspin-inverse-"
      tau=Matrix{Int}(I,rank(G),rank(G));tau[1,:].=-1
      return spets(G,Int.(W.F)*tau)
    end
    return W
  elseif family=="cso-"
    return spets(rootdatum(:cso,n),Perm(1,2))
  elseif family=="spin-torus-"
    G=d_character_group("spin-torus",n,0)
    W=rootdatum(Symbol("spin-"),n)
    F=Matrix{Int}(I,rank(G),rank(G))
    F[1:rank(Group(W)),1:rank(Group(W))]=Int.(W.F)
    return spets(G,F)
  end
  rootdatum(Symbol(family),n)
end

function td_character_record(family,n,variant,orientation)
  W=td_character_group(family,n,variant,orientation);G=Group(W)
  u=UnipotentCharacters(W)
  q=Pol([big(0),big(1)]);generic=degrees(u,q);fake=fakedegrees(u,q)
  names=charnames(u);eigenvalues=eigen(u)
  characters=map(eachindex(names)) do i
    S=only(u.charSymbols[i])
    Dict("name"=>names[i],"parameter"=>Dict("kind"=>"symbol","symbol"=>[Int.(row) for row in S.S]),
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
  numeric=map([3,5,9]) do Q
    values=degrees(u,big(Q))
    all(i->generic[i](big(Q))==values[i],eachindex(values)) || error("Symbolic/numeric character degree mismatch")
    Dict("fieldSize"=>Q,"degrees"=>string.(BigInt.(values)))
  end
  Dict("family"=>family,"parameters"=>[n],"variant"=>variant,"orientation"=>orientation,
    "rank"=>semisimplerank(G),"rootRank"=>rank(G),
    "simpleRoots"=>Int.(simpleroots(G)),"simpleCoroots"=>Int.(simplecoroots(G)),"F"=>Int.(W.F),
    "simplePermutation"=>[Int(i^W.phi)-1 for i in 1:semisimplerank(G)],
    "characters"=>characters,"harishChandraSeries"=>unitary_character_series.(u.harishChandra),
    "almostHarishChandraSeries"=>unitary_character_series.(u.almostHarishChandra),
    "families"=>families,"sourceFamilyOrder"=>sourceFamilyOrder,
    "sourceAlmostSymbols"=>[[Int.(row) for row in only(s).S] for s in u.almostCharSymbols],
    "degreeSpecializations"=>numeric)
end

function td_characters_export(io=stdout)
  println(io,"TSCHEVIE_CHARACTERS_TD_SOURCE "*meta_json(Dict("revision"=>metadata_revision,"schema"=>"chevie-unipotent-characters-twisted-d-v1")));flush(io)
  for (family,n,variant,orientation) in td_character_cases()
    println(io,"TSCHEVIE_CHARACTERS_TD "*meta_json(td_character_record(family,n,variant,orientation)));flush(io)
    GC.gc()
  end
end
if !isdefined(Main,:td_characters_definitions_only) || !td_characters_definitions_only
  td_characters_export()
end
