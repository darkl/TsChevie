# Exact rational-Levi D oracles from MIT Chevie.jl Lusztig.jl, Uch.jl,
# Symbols.jl and tbl/weyld.jl / tbl/weyl2d.jl.
# (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only; ordinary tests use committed exact coefficients.
d_hc_definitions_only=true
include(joinpath(@__DIR__,"harish-chandra-d.jl"))
bc_lusztig_definitions_only=true
include(joinpath(@__DIR__,"lusztig-bc.jl"))

# Move the B sign generator to the right. An even signed permutation has
# no residual sign generator; conjugating the adjacent transposition gives
# the other D fork generator.
function d_lusztig_word(image)
  iseven(count(<(0),image)) || error("Not an even signed permutation")
  pending=false;word=Int[]
  for s in bc_lusztig_word(image)
    if s==0 pending=!pending
    elseif s==1 push!(word,pending ? 0 : 1)
    else push!(word,s)
    end
  end
  !pending || error("Residual outer automorphism")
  word
end
function d_lusztig_image(W,chain,word)
  R=simpleroots(W);n=length(chain)
  natural=[(R[chain[1],:]-R[chain[2],:]).//2,(R[chain[1],:]+R[chain[2],:]).//2]
  for i in 3:n push!(natural,last(natural)+R[chain[i],:]) end
  matrix=reflrep(W,W(word...))
  map(natural) do row
    result=vec(transpose(row)*matrix)
    only([epsilon*j for j in 1:n for epsilon in [-1,1] if result==epsilon*natural[j]])
  end
end
function d_lusztig_record(family,n,selected,image;orientation=0,permutation=nothing,within=false)
  W=rootdatum(family,n);nativeChain=Int.(only(refltype(W)).indices)
  I=nativeChain[selected.+1];word=nativeChain[d_lusztig_word(image).+1]
  if within && !isempty(I) pushfirst!(word,first(I)) end
  if orientation==1
    p=vcat([2,1],3:semisimplerank(W))
    W=rootdatum(simpleroots(W)[p,:],simplecoroots(W)[p,:]);I=invperm(p)[I];word=invperm(p)[word]
  end
  if permutation!==nothing
    W=rootdatum(simpleroots(W)[permutation,:],simplecoroots(W)[permutation,:])
    I=invperm(permutation)[I];word=invperm(permutation)[word]
  end
  I=sort(I);chain,b,classical,sizes,roots,fork=d_hc_frame(W,I)
  actualImage=d_lusztig_image(W,chain,word);factorImage=copy(actualImage)
  if b==0 && fork==0
    factorImage=[(i==1 ? -1 : 1)*sign(x)*(abs(x)==1 ? -1 : 1)*abs(x) for (i,x) in enumerate(actualImage)]
  end
  factors=bc_lusztig_factors(factorImage,b,sizes)
  L=subspets(W,I,W(word...));q=Pol([big(0),big(1)])
  models=Union{CoxeterGroup,Spets}[];powers=Int[];supports=Vector{Int}[]
  classicalTwisted=false;classicalAction=Int[]
  if b>0
    M=rootdatum(Matrix{Int}(LinearAlgebra.I,b,b),cartan(W)[classical,classical])
    images=simpleroots(W)[classical,:]*L.F
    action=[only(findall(j->images[i,:]==simpleroots(W)[classical[j],:],1:b)) for i in 1:b]
    classicalAction=action;classicalTwisted=action!=collect(1:b)
    if b==2 && classicalTwisted
      push!(models,rootdatum(:gl,2));push!(powers,2)
    else
      push!(models,spets(M,Perm(action)));push!(powers,1)
    end
    push!(supports,classical)
  end
  for f in factors
    push!(models,rootdatum(get(f,"unitary",false) ? :u : :gl,f["size"]))
    push!(powers,f["extensionDegree"]);push!(supports,reduce(vcat,roots[f["blocks"].+1]))
  end
  catalogs=[d_hc_catalog(M,q^powers[i]) for (i,M) in enumerate(models)]
  types=refltype(L)
  components=[reduce(vcat,[inclusion(Group(L),W,t.indices) for t in orbit.orbit]) for orbit in types]
  positions=[[j for (j,r) in enumerate(components) if issubset(Set(r),Set(s))] for s in supports]
  uL=UnipotentCharacters(L);uG=UnipotentCharacters(W)
  parameters=[[isempty(supports[k]) ? Dict("kind"=>"partition","parts"=>[1]) : d_hc_parameter_tuple(uL.charSymbols[i][positions[k]]) for k in eachindex(supports)] for i in eachindex(charnames(uL))]
  nativeParameters=deepcopy(parameters)
  sourceAction=Int[]
  if b>=4 && !classicalTwisted
    M=Group(models[1]);j=only(positions[1]);nativeFrame=components[j]
    nativeLocal=Int.(indexin(nativeFrame,classical));publicLocal=only(d_hc_public_frames(M))
    sourceAction=d_hc_frame_action(M,nativeLocal,publicLocal);inverseAction=invperm(sourceAction)
    for tuple in parameters
      index=only(findall(c->c["parameter"]==tuple[1],catalogs[1]))
      tuple[1]=catalogs[1][inverseAction[index]]["parameter"]
    end
  end
  targetAction=d_hc_frame_action(W,Int.(only(refltype(W)).indices),chain)
  position(tuple,k)=only(findall(c->c["parameter"]==tuple[k],catalogs[k]))
  source=[prod(degrees(UnipotentCharacters(models[k]),q^powers[k])[position(tuple,k)] for k in eachindex(models)) for tuple in parameters]
  fake=[prod(fakedegrees(UnipotentCharacters(models[k]),q^powers[k])[position(tuple,k)] for k in eachindex(models)) for tuple in parameters]
  source==degrees(uL,q) || error("Whole-Levi generic degrees differ")
  fake==fakedegrees(uL,q) || error("Whole-Levi fake degrees differ")
  table=lusztig_induction_table(L,W);native=permutedims(table.scalar);induction=native[:,targetAction]
  pg=generic_order(W,q);pg*=q^(-valuation(pg));pl=generic_order(L,q);pl*=q^(-valuation(pl))
  index,remainder=divrem(pg,pl);iszero(remainder) || error("Nonpolynomial degree index")
  index*=Int(generic_sign(spets(W))*generic_sign(L))
  induced=[sum(BigInt(induction[i,j])*degrees(uG,q)[j] for j in axes(induction,2)) for i in axes(induction,1)]
  induced==source.*index || error("Symbolic degree recomposition differs")
  for j in unique([1,size(native,1)])
    lusztig_induce(W,unichar(L,j)).v==vec(native[j,:]) || error("Induction wrapper differs")
  end
  Dict("family"=>string(family),"parameters"=>[n],"orientation"=>orientation,"permutation"=>permutation===nothing ? nothing : permutation.-1,
    "simpleRoots"=>Int.(simpleroots(W)),"simpleCoroots"=>Int.(simplecoroots(W)),"rank"=>rank(W),
    "leviSimpleRoots"=>I.-1,"twistWord"=>word.-1,"chain"=>chain.-1,"signedImage"=>actualImage,
    "classicalRank"=>b,"classicalRoots"=>classical.-1,"classicalTwisted"=>classicalTwisted,"classicalAction"=>classicalAction.-1,
    "forkOrientation"=>fork,"blockSizes"=>sizes,"blockRoots"=>[r.-1 for r in roots],
    "factors"=>factors,"factorCharacters"=>catalogs,"leviParameters"=>parameters,"nativeLeviParameters"=>nativeParameters,
    "leviRoots"=>Int.(simpleroots(W)[I,:]),"leviCoroots"=>Int.(simplecoroots(W)[I,:]),"leviFrobenius"=>Int.(L.F),
    "groupCharacters"=>d_hc_catalog(W,q),"nativeLeviNames"=>charnames(uL),
    "leviMetadata"=>bc_lusztig_metadata(uL),"groupMetadata"=>bc_lusztig_metadata(uG),
    "induction"=>fixture_polynomial.(BigInt.(induction)),"restriction"=>fixture_polynomial.(BigInt.(permutedims(induction))),
    "nativeInduction"=>fixture_polynomial.(BigInt.(native)),"nativeTargetCharacterOrder"=>targetAction.-1,"nativeSourceCharacterAction"=>sourceAction.-1,
    "leviDegrees"=>fixture_polynomial.(source),"leviFakeDegrees"=>fixture_polynomial.(fake),
    "inducedDegrees"=>fixture_polynomial.(induced),"degreeIndex"=>fixture_polynomial(index),
    "comparisonScalars"=>string.(BigInt.(get(table.prop,:scalars,ones(Int,length(table.pieces))))))
end
function d_lusztig_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Reference pin differs")
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in ["Lusztig.jl","Uch.jl","Cosets.jl","Chars.jl","tbl/weyld.jl","tbl/weyl2d.jl","tbl/weyl2a.jl","Symbols.jl"]]
  println(io,"TSCHEVIE_LUSZTIG_D_SOURCE "*hc_a_json(Dict("revision"=>revision,"schema"=>"chevie-lusztig-d-v1","sourceFiles"=>files)));flush(io)
  emit(args...;kwargs...)=begin println(io,"TSCHEVIE_LUSZTIG_D "*hc_a_json(d_lusztig_record(args...;kwargs...)));flush(io);GC.gc() end
  for (family,o) in [(:so,0),(:spin,0),(:halfspin,0),(:halfspin,1)]
    for image in [[2,3,4,1],[-2,3,4,-1],[2,1,4,3],[-2,-1,4,3],[-1,-2,3,4]] emit(family,8,Int[],image;orientation=o) end
    emit(family,8,[0,2,3],[4,-3,-2,1];orientation=o)
    emit(family,8,[1,2,3],[-4,-3,-2,-1];orientation=o)
    emit(family,8,[0,1],[1,-2,-3,4];orientation=o)
    emit(family,8,[0,1,2],[1,2,-3,-4];orientation=o)
  end
  for family in [:so,:spin,:pso,:cso,:gpin]
    emit(family,12,[0,1,2,3],[-1,2,3,4,6,-5])
    emit(family,12,[0,1,2,3,5],[1,2,3,4,-6,-5])
  end
  emit(:so,12,[1,3,5],[3,4,5,6,1,2])
  emit(:spin,12,[1,3,5],[3,4,5,6,-2,-1])
  emit(:spin,14,[0,1,2,3,4],[-1,2,3,4,5,7,-6])
  emit(:so,16,[0,1,2,3,4,6,7],[-1,2,3,4,5,-8,-7,-6])
  emit(:spin,12,[0,1,2,3],[-1,2,3,4,6,-5];permutation=[3,6,2,5,1,4])
  emit(:so,8,Int[],[2,3,4,1];permutation=[4,2,1,3])
  emit(:spin,12,[0,1,2,3],[-1,2,3,4,6,-5];within=true)
end
if !isdefined(Main,:d_lusztig_definitions_only) || !d_lusztig_definitions_only d_lusztig_export() end
