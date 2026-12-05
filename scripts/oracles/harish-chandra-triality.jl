# Exact triality Harish-Chandra oracles from MIT Chevie.jl Lusztig.jl,
# Uch.jl, Cosets.jl and tbl/weyl3d4.jl / tbl/weylg2.jl.
# Copyright (C) 1994-2001 The Chevie Team; Frank Luebeck and Jean Michel.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only; routine tests read committed exact coefficients.
d_hc_definitions_only=true
include(joinpath(@__DIR__,"harish-chandra-d.jl"))

function triality_hc_catalog(W,q;exceptional=false)
  u=UnipotentCharacters(W);generic=degrees(u,q);fake=fakedegrees(u,q)
  map(eachindex(generic)) do i
    if exceptional
      label,relative=only(u.charParams[i]);isempty(label) && (label="Id")
      parameter=Dict("kind"=>"harishChandra","cuspidalName"=>label,"relativeParameter"=>Int.(relative))
    else
      parameter=d_hc_parameter_tuple(u.charSymbols[i])
    end
    phase=eigen(u)[i];phase in [1,-1] || error("Unexpected character phase")
    Dict("name"=>charnames(u)[i],"parameter"=>parameter,
      "degree"=>fixture_polynomial(generic[i]),"fakeDegree"=>fixture_polynomial(fake[i]),
      "a"=>valuation(generic[i]),"A"=>degree(generic[i]),
      "frobeniusEigenvalue"=>Dict("order"=>phase==1 ? 1 : 2,"exponent"=>phase==1 ? 0 : 1))
  end
end
function triality_hc_cycles(action)
  seen=Set{Int}();cycles=Vector{Int}[]
  for first in eachindex(action)
    if first in seen continue end
    cycle=Int[];current=first
    while !(current in seen)
      push!(seen,current);push!(cycle,current);current=action[current]
    end
    current==first || error("Invalid block action")
    push!(cycles,cycle)
  end
  cycles
end
function triality_hc_record(family,orientation,kind;permutation=nothing)
  WF=rootdatum(family);G=Group(WF)
  if orientation==1 WF=spets(G,Int.(WF.F)^2) end
  if permutation!==nothing
    G=rootdatum(simpleroots(G)[permutation,:],simplecoroots(G)[permutation,:])
    WF=spets(G,Int.(WF.F))
  end
  C=cartan(G);center=only(findall(i->count(!iszero,C[i,:])==4,1:4))
  arms=setdiff(collect(1:4),[center])
  I=kind=="central" ? [center] : kind=="arms" ? arms : kind=="full" ? collect(1:4) : Int[]
  L=subspets(WF,I);q=Pol([big(0),big(1)])
  R=simpleroots(G);images=R*WF.F
  action=[only(findall(j->images[i,:]==R[j,:],1:4)) for i in 1:4]
  sizes=Int[];roots=Vector{Int}[];factors=Dict[];models=Union{CoxeterGroup,Spets}[];powers=Int[]
  if kind=="full"
    push!(models,WF);push!(powers,1)
  else
    supports=isempty(I) ? collect(1:4) : I
    blocksize=isempty(I) ? 1 : 2
    sizes=fill(blocksize,length(supports));roots=[isempty(I) ? Int[] : [i] for i in supports]
    blockaction=Int.(indexin(action[supports],supports))
    for cycle in triality_hc_cycles(blockaction)
      push!(factors,Dict("blocks"=>cycle.-1,"size"=>blocksize,"extensionDegree"=>length(cycle)))
      push!(models,rootdatum(:gl,blocksize));push!(powers,length(cycle))
    end
  end
  catalogs=[triality_hc_catalog(M,q^powers[i];exceptional=kind=="full") for (i,M) in enumerate(models)]
  target=triality_hc_catalog(WF,q;exceptional=true);uL=UnipotentCharacters(L);uG=UnipotentCharacters(WF)
  if kind=="full"
    parameters=[[c["parameter"]] for c in target]
  elseif kind=="borel"
    parameters=[[Dict("kind"=>"partition","parts"=>[1]) for _ in models]]
  else
    parameters=[[d_hc_parameter_tuple(uL.charSymbols[i])] for i in eachindex(charnames(uL))]
  end
  position(tuple,k)=only(findall(c->c["parameter"]==tuple[k],catalogs[k]))
  source=[prod(degrees(UnipotentCharacters(models[k]),q^powers[k])[position(tuple,k)] for k in eachindex(models)) for tuple in parameters]
  fake=[prod(fakedegrees(UnipotentCharacters(models[k]),q^powers[k])[position(tuple,k)] for k in eachindex(models)) for tuple in parameters]
  source==degrees(uL,q) || error("Whole-Levi degrees differ")
  fake==fakedegrees(uL,q) || error("Whole-Levi fake degrees differ")
  native=hc_induction_table(L,WF).scalar;induction=BigInt.(permutedims(native))
  all(>=(0),induction) || error("Negative HC coefficient")
  pg=generic_order(WF,q);pg*=q^(-valuation(pg));pl=generic_order(L,q);pl*=q^(-valuation(pl))
  index,remainder=divrem(pg,pl);iszero(remainder) || error("Nonpolynomial flag index")
  induced=[sum(induction[i,j]*degrees(uG,q)[j] for j in axes(induction,2)) for i in axes(induction,1)]
  induced==source.*index || error("Exact degree recomposition differs")
  for j in unique([1,size(induction,1)])
    hc_induce(WF,unichar(L,j)).v==native[:,j] || error("Native induction wrapper differs")
  end
  Dict("family"=>family,"orientation"=>orientation,"kind"=>kind,"permutation"=>permutation===nothing ? nothing : permutation.-1,
    "rank"=>rank(G),"simpleRoots"=>Int.(R),"simpleCoroots"=>Int.(simplecoroots(G)),"F"=>Int.(WF.F),
    "simplePermutation"=>action.-1,"centralRoot"=>center-1,"armRoots"=>arms.-1,"leviSimpleRoots"=>I.-1,
    "blockSizes"=>sizes,"blockRoots"=>[r.-1 for r in roots],"factors"=>factors,
    "leviRoots"=>Int.(R[I,:]),"leviCoroots"=>Int.(simplecoroots(G)[I,:]),"leviFrobenius"=>Int.(L.F),
    "factorCharacters"=>catalogs,"leviParameters"=>parameters,"nativeLeviNames"=>charnames(uL),"groupCharacters"=>target,
    "leviDegrees"=>fixture_polynomial.(source),"leviFakeDegrees"=>fixture_polynomial.(fake),"inducedDegrees"=>fixture_polynomial.(induced),
    "parabolicIndex"=>fixture_polynomial(index),"induction"=>fixture_polynomial.(induction),
    "restriction"=>fixture_polynomial.(BigInt.(native)),"nativePrincipalIndices"=>charnumbers(first(uG.harishChandra)).-1)
end
function triality_hc_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Reference pin differs")
  paths=["Lusztig.jl","Uch.jl","Cosets.jl","tbl/weyl3d4.jl","tbl/weylg2.jl"]
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in paths]
  println(io,"TSCHEVIE_HC_TRIALITY_SOURCE "*hc_a_json(Dict("revision"=>revision,"schema"=>"chevie-harish-chandra-triality-v1","sourceFiles"=>files)));flush(io)
  for family in ["3D4","3D4sc","3gpin8"], orientation in 0:1, permutation in [nothing,[4,2,1,3]], kind in ["borel","central","arms","full"]
    println(io,"TSCHEVIE_HC_TRIALITY "*hc_a_json(triality_hc_record(family,orientation,kind;permutation)));flush(io);GC.gc()
  end
end
if !isdefined(Main,:triality_hc_definitions_only) || !triality_hc_definitions_only triality_hc_export() end
