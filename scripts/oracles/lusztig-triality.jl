# Exact triality rational-Levi oracles from MIT Chevie.jl Lusztig.jl,
# Uch.jl, Cosets.jl and tbl/weyl3d4.jl / tbl/weylg2.jl.
# Copyright (C) 1994-2001 The Chevie Team; Frank Luebeck and Jean Michel.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only; ordinary tests use committed exact coefficients.
triality_hc_definitions_only=true
include(joinpath(@__DIR__,"harish-chandra-triality.jl"))

function triality_lusztig_record(family,orientation,kind;permutation=nothing,torusindex=0,within=false)
  WF=rootdatum(family)
  G=Group(WF)
  if orientation==1
    WF=spets(G,Int.(WF.F)^2)
  end
  C=cartan(G)
  center=only(findall(i->count(!iszero,C[i,:])==4,1:4))
  arms=setdiff(collect(1:4),[center])
  I=Int[]
  twist=Int[]
  torusname=nothing
  if startswith(kind,"central")
    I=[center]
  elseif startswith(kind,"arms")
    I=arms
  elseif startswith(kind,"a2")
    I=sort([first(arms),center])
  elseif kind=="full"
    I=collect(1:4)
  end
  if kind=="torus"
    twist=classinfo(WF).classwords[torusindex]
    torusname=classinfo(WF).classnames[torusindex]
  elseif startswith(kind,"a2")
    chain=Int.(only(refltype(G)).indices)
    if kind=="a2-split"
      twist=chain[[2,3,1,4,3,2]]
    else
      twist=chain[[4,3,1]]
    end
  elseif endswith(kind,"nonsplit")
    w0=longest(G)
    simpleroots(G)*reflrep(G,w0)==-simpleroots(G) || error("Longest element is not minus identity on roots")
    twist=vcat(word(G,w0),I)
  end
  # Invert wF to transport an A2 normalizer to the opposite graph action:
  # (wF)^-1 = (F^-1 w^-1 F) F^-1.
  if startswith(kind,"a2") && orientation==1
    R=simpleroots(G)
    images=R*Int.(WF.F)^2
    forward=[only(findall(j->images[i,:]==R[j,:],1:4)) for i in 1:4]
    twist=forward[reverse(twist)]
  end
  if within
    pushfirst!(twist,first(I))
  end
  if permutation!==nothing
    G=rootdatum(simpleroots(G)[permutation,:],simplecoroots(G)[permutation,:])
    WF=spets(G,Int.(WF.F))
    I=invperm(permutation)[I]
    twist=invperm(permutation)[twist]
  end
  I=sort(I)
  L=subspets(WF,I,G(twist...))
  q=Pol([big(0),big(1)])
  sizes=Int[]
  roots=Vector{Int}[]
  factors=Dict[]
  models=Union{CoxeterGroup,Spets}[]
  powers=Int[]
  if kind=="full"
    push!(models,WF)
    push!(powers,1)
  elseif isempty(I)
    # A torus has a single Id character. Its full rational lattice is retained
    # separately: exceptional tori need not be products of GL1 extension fields.
    push!(models,rootdatum(:gl,1))
    push!(powers,1)
  elseif startswith(kind,"a2")
    unitary=kind=="a2-unitary"
    sizes=[3]
    roots=[I]
    factor=Dict("blocks"=>[0],"size"=>3,"extensionDegree"=>1)
    if unitary
      factor["unitary"]=true
      push!(models,rootdatum(:u,3))
    else
      push!(models,rootdatum(:gl,3))
    end
    push!(factors,factor)
    push!(powers,1)
  else
    rows=simpleroots(G)[I,:]
    images=rows*L.F
    action=[only(findall(j->images[i,:]==rows[j,:],eachindex(I))) for i in eachindex(I)]
    sizes=fill(2,length(I))
    roots=[[i] for i in I]
    for cycle in triality_hc_cycles(action)
      push!(factors,Dict("blocks"=>cycle.-1,"size"=>2,"extensionDegree"=>length(cycle)))
      push!(models,rootdatum(:gl,2))
      push!(powers,length(cycle))
    end
  end
  catalogs=[triality_hc_catalog(M,q^powers[i];exceptional=kind=="full") for (i,M) in enumerate(models)]
  target=triality_hc_catalog(WF,q;exceptional=true)
  uL=UnipotentCharacters(L)
  uG=UnipotentCharacters(WF)
  if kind=="full"
    parameters=[[c["parameter"]] for c in target]
  elseif isempty(I)
    parameters=[[Dict("kind"=>"partition","parts"=>[1])]]
  else
    parameters=[[d_hc_parameter_tuple(uL.charSymbols[i])] for i in eachindex(charnames(uL))]
  end
  position(tuple,k)=only(findall(c->c["parameter"]==tuple[k],catalogs[k]))
  source=[prod(degrees(UnipotentCharacters(models[k]),q^powers[k])[position(tuple,k)] for k in eachindex(models)) for tuple in parameters]
  fake=[prod(fakedegrees(UnipotentCharacters(models[k]),q^powers[k])[position(tuple,k)] for k in eachindex(models)) for tuple in parameters]
  source==degrees(uL,q) || error("Whole-Levi generic degrees differ")
  fake==fakedegrees(uL,q) || error("Whole-Levi fake degrees differ")
  table=lusztig_induction_table(L,WF)
  native=BigInt.(table.scalar)
  induction=permutedims(native)
  pg=generic_order(WF,q)
  pg*=q^(-valuation(pg))
  pl=generic_order(L,q)
  pl*=q^(-valuation(pl))
  index,remainder=divrem(pg,pl)
  iszero(remainder) || error("Nonpolynomial degree index")
  index*=Int(generic_sign(WF)*generic_sign(L))
  induced=[sum(induction[i,j]*degrees(uG,q)[j] for j in axes(induction,2)) for i in axes(induction,1)]
  induced==source.*index || error("Exact generic-degree recomposition differs")
  for j in unique([1,size(induction,1)])
    lusztig_induce(WF,unichar(L,j)).v==native[:,j] || error("Native induction wrapper differs")
  end
  Dict("family"=>family,"orientation"=>orientation,"kind"=>kind,"within"=>within,
    "permutation"=>permutation===nothing ? nothing : permutation.-1,
    "torusIndex"=>torusindex-1,"torusName"=>torusname,
    "rank"=>rank(G),"simpleRoots"=>Int.(simpleroots(G)),"simpleCoroots"=>Int.(simplecoroots(G)),"F"=>Int.(WF.F),
    "leviSimpleRoots"=>I.-1,"twistWord"=>twist.-1,"blockSizes"=>sizes,"blockRoots"=>[r.-1 for r in roots],"factors"=>factors,
    "leviRoots"=>Int.(simpleroots(G)[I,:]),"leviCoroots"=>Int.(simplecoroots(G)[I,:]),"leviFrobenius"=>Int.(L.F),
    "factorCharacters"=>catalogs,"leviParameters"=>parameters,"nativeLeviNames"=>charnames(uL),"groupCharacters"=>target,
    "leviDegrees"=>fixture_polynomial.(source),"leviFakeDegrees"=>fixture_polynomial.(fake),
    "inducedDegrees"=>fixture_polynomial.(induced),"degreeIndex"=>fixture_polynomial(index),
    "induction"=>fixture_polynomial.(induction),"restriction"=>fixture_polynomial.(native),
    "comparisonScalars"=>string.(get(table.prop,:scalars,ones(Int,length(table.pieces)))))
end

function triality_lusztig_export(io=stdout)
  dir=dirname(pathof(Chevie))
  revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Reference pin differs")
  paths=["Lusztig.jl","Uch.jl","Cosets.jl","tbl/weyl3d4.jl","tbl/weylg2.jl"]
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in paths]
  println(io,"TSCHEVIE_LUSZTIG_TRIALITY_SOURCE "*hc_a_json(Dict("revision"=>revision,"schema"=>"chevie-lusztig-triality-v1","sourceFiles"=>files)))
  flush(io)
  emit(args...;kwargs...)=begin
    println(io,"TSCHEVIE_LUSZTIG_TRIALITY "*hc_a_json(triality_lusztig_record(args...;kwargs...)))
    flush(io)
    GC.gc()
  end
  for family in ["3D4","3D4sc","3gpin8"], orientation in 0:1, permutation in [nothing,[4,2,1,3]]
    for i in 1:7
      emit(family,orientation,"torus";permutation,torusindex=i)
    end
    for kind in ["central","arms","central-nonsplit","arms-nonsplit","full"]
      emit(family,orientation,kind;permutation)
    end
  end
  for kind in ["central-nonsplit","arms-nonsplit"]
    emit("3D4",0,kind;within=true)
  end
end

if !isdefined(Main,:triality_lusztig_definitions_only) || !triality_lusztig_definitions_only
  triality_lusztig_export()
end
