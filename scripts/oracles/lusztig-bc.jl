# Exact split B/C rational-Levi oracles from MIT Chevie.jl Lusztig.jl,
# Uch.jl, Cosets.jl and tbl/weylbc.jl. Jean Michel & Goetz Pfeiffer (C) 1994-2012.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only. Ordinary tests read committed canonical coefficients.
bc_hc_definitions_only=true
include(joinpath(@__DIR__,"harish-chandra-bc.jl"))

# Reduce a signed coordinate image to the identity by right simple reflections,
# then reverse the reduction word. Positions already fixed at the right stay fixed.
function bc_lusztig_word(image)
  p=copy(image);word=Int[]
  function apply(s)
    push!(word,s)
    p=map(p) do x
      a=abs(x);epsilon=sign(x)
      if s==0 && a==1 return -x end
      if a==s return epsilon*(s+1) end
      if a==s+1 return epsilon*s end
      x
    end
  end
  for i in length(p):-1:1
    v=p[i]
    if v<0
      for s in abs(v)-1:-1:1 apply(s) end
      apply(0)
      for s in 1:i-1 apply(s) end
    else
      for s in v:i-1 apply(s) end
    end
  end
  p==collect(1:length(p)) || error("Signed word reduction differs")
  reverse(word)
end
function bc_lusztig_image(W,chain,word)
  C=cartan(W);R=simpleroots(W);n=length(chain)
  scale=-C[chain[2],chain[1]]
  natural=[R[chain[1],:].//scale]
  for i in 2:n push!(natural,last(natural)+R[chain[i],:]) end
  action=reflrep(W,W(word...))
  map(natural) do row
    image=vec(transpose(row)*action)
    only([epsilon*j for j in 1:n for epsilon in [-1,1] if image==epsilon*natural[j]])
  end
end
function bc_lusztig_factors(image,b,sizes)
  Set(abs.(image[1:b]))==Set(1:b) || error("Classical coordinate segment not preserved")
  offset=b .+ cumsum(vcat(0,sizes))
  blocks=[collect(offset[i]+1:offset[i+1]) for i in eachindex(sizes)]
  signs=[only(unique(sign.(image[a]))) for a in blocks]
  action=[only(findall(t->Set(t)==Set(abs.(image[a])),blocks)) for a in blocks]
  seen=Set{Int}();factors=Dict[]
  for i in eachindex(blocks)
    if i in seen continue end
    cycle=Int[];j=i
    while !(j in seen) push!(seen,j);push!(cycle,j);j=action[j] end
    j==i || error("Invalid rational block cycle")
    f=Dict{String,Any}("blocks"=>cycle.-1,"size"=>sizes[i],"extensionDegree"=>length(cycle))
    if prod(signs[cycle])<0 f["unitary"]=true end
    push!(factors,f)
  end
  factors
end
function bc_lusztig_metadata(u)
  phases=eigen(u)
  map(eachindex(phases)) do i
    phases[i] in [1,-1] || error("Unexpected B/C rational-Levi phase")
    phase=phases[i]==1 ? Dict("order"=>1,"exponent"=>0) : Dict("order"=>2,"exponent"=>1)
    Dict("a"=>u.a[i],"A"=>u.A[i],"frobeniusEigenvalue"=>phase)
  end
end
function bc_lusztig_record(family,n,selected,image;permutation=nothing,within=false)
  W=rootdatum(family,n);chain=Int.(only(refltype(W)).indices)
  I=chain[selected.+1];word=chain[bc_lusztig_word(image).+1]
  if within && !isempty(I) push!(word,first(I)) end
  if permutation!==nothing
    p=invperm(permutation)
    W=rootdatum(simpleroots(W)[permutation,:],simplecoroots(W)[permutation,:])
    I=p[I];word=p[word]
  end
  I=sort(I);chain,b,sizes,roots=bc_hc_frame(W,I)
  actual_image=bc_lusztig_image(W,chain,word)
  if !within actual_image==image || error("Paired reflection image differs") end
  factors=bc_lusztig_factors(actual_image,b,sizes)
  L=subspets(W,I,W(word...));q=Pol([big(0),big(1)])
  models=Union{CoxeterGroup,Spets}[];powers=Int[];supports=Vector{Int}[]
  if b>0
    push!(models,reflection_subgroup(W,chain[1:b]));push!(powers,1);push!(supports,chain[1:b])
  end
  for f in factors
    push!(models,rootdatum(get(f,"unitary",false) ? :u : :gl,f["size"]))
    push!(powers,f["extensionDegree"]);push!(supports,reduce(vcat,roots[f["blocks"].+1]))
  end
  catalogs=[bc_hc_characters(M,q^powers[i]) for (i,M) in enumerate(models)]
  types=refltype(L)
  components=[reduce(vcat,[inclusion(Group(L),W,t.indices) for t in orbit.orbit]) for orbit in types]
  positions=[isempty(r) ? 0 : only(findall(s->Set(s)==Set(r),components)) for r in supports]
  uL=UnipotentCharacters(L);uG=UnipotentCharacters(W)
  parameters=[[j==0 ? Dict("kind"=>"partition","parts"=>[1]) : bc_hc_parameter(uL.charSymbols[i][j]) for j in positions] for i in eachindex(charnames(uL))]
  table=lusztig_induction_table(L,W);native=table.scalar
  for j in unique([1,size(native,2)])
    lusztig_induce(W,unichar(L,j)).v==native[:,j] || error("Induction wrapper differs")
  end
  for j in unique([1,size(native,1)])
    lusztig_restrict(L,unichar(W,j)).v==vec(native[j,:]) || error("Restriction wrapper differs")
  end
  position(tuple,k)=only(findall(c->c["parameter"]==tuple[k],catalogs[k]))
  source_degrees=[prod(degrees(UnipotentCharacters(models[k]),q^powers[k])[position(tuple,k)] for k in eachindex(models)) for tuple in parameters]
  source_fake=[prod(fakedegrees(UnipotentCharacters(models[k]),q^powers[k])[position(tuple,k)] for k in eachindex(models)) for tuple in parameters]
  source_degrees==degrees(uL,q) || error("Rational-factor degree convention differs")
  source_fake==fakedegrees(uL,q) || error("Rational-factor fake-degree convention differs")
  pg=generic_order(W,q);pg*=q^(-valuation(pg))
  pl=generic_order(L,q);pl*=q^(-valuation(pl))
  index,remainder=divrem(pg,pl);iszero(remainder) || error("Nonpolynomial degree index")
  index*=Int(generic_sign(spets(W))*generic_sign(L))
  induction=permutedims(native)
  induced=[sum(BigInt(induction[i,j])*degrees(uG,q)[j] for j in axes(induction,2)) for i in axes(induction,1)]
  induced==source_degrees.*index || error("Exact induced-degree recomposition differs")
  Dict("family"=>string(family),"parameters"=>[n],"permutation"=>permutation===nothing ? nothing : permutation.-1,
    "simpleRoots"=>Int.(simpleroots(W)),"simpleCoroots"=>Int.(simplecoroots(W)),"rank"=>rank(W),
    "leviSimpleRoots"=>I.-1,"twistWord"=>word.-1,"chain"=>chain.-1,"signedImage"=>actual_image,
    "classicalRank"=>b,"classicalRoots"=>chain[1:b].-1,"blockSizes"=>sizes,"blockRoots"=>[r.-1 for r in roots],
    "factors"=>factors,"factorCharacters"=>catalogs,"leviParameters"=>parameters,
    "leviRoots"=>Int.(simpleroots(W)[I,:]),"leviCoroots"=>Int.(simplecoroots(W)[I,:]),"leviFrobenius"=>Int.(L.F),
    "groupCharacters"=>bc_hc_characters(W,q),"nativeLeviNames"=>charnames(uL),
    "leviMetadata"=>bc_lusztig_metadata(uL),"groupMetadata"=>bc_lusztig_metadata(uG),
    "induction"=>fixture_polynomial.(BigInt.(induction)),"restriction"=>fixture_polynomial.(BigInt.(native)),
    "leviDegrees"=>fixture_polynomial.(source_degrees),"leviFakeDegrees"=>fixture_polynomial.(source_fake),
    "inducedDegrees"=>fixture_polynomial.(induced),"degreeIndex"=>fixture_polynomial(index),
    "comparisonScalars"=>string.(BigInt.(get(table.prop,:scalars,ones(Int,length(table.pieces))))))
end
function bc_lusztig_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Reference pin differs")
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in ["Lusztig.jl","Uch.jl","Cosets.jl","Chars.jl","tbl/weylbc.jl","tbl/weyl2a.jl","Symbols.jl"]]
  println(io,"TSCHEVIE_LUSZTIG_BC_SOURCE "*hc_a_json(Dict("revision"=>revision,"schema"=>"chevie-lusztig-bc-v1","sourceFiles"=>files)));flush(io)
  specs=Tuple{Symbol,Int,Vector{Int},Vector{Int}}[]
  for (family,n) in [(:sp,4),(:so,5)]
    for image in [[1,2],[-1,2],[-1,-2],[2,1],[2,-1]] push!(specs,(family,n,Int[],image)) end
  end
  for (family,n) in [(:sp,6),(:so,7)]
    for image in [[2,3,1],[2,3,-1],[-1,3,2],[2,-1,-3]] push!(specs,(family,n,Int[],image)) end
    push!(specs,(family,n,[0,1],[1,2,-3]))
    push!(specs,(family,n,[0,1],[1,2,3]))
  end
  append!(specs,[(:spin,7,[0,1],[1,2,-3]),(:sp,6,[1],[-2,-1,3]),
    (:sp,6,[1],[1,2,-3]),(:so,7,[1],[-2,-1,-3]),
    (:sp,8,[1,3],[3,4,1,2]),(:sp,8,[1,3],[3,4,-2,-1]),
    (:so,9,[1,3],[3,4,-2,-1]),(:spin,9,[1,3],[3,4,-2,-1]),
    (:psp,8,[1,3],[3,4,-2,-1]),(:csp,8,[1,3],[3,4,-2,-1]),
    (:sp,12,[1,2,4,5],[4,5,6,1,2,3]),(:sp,12,[1,2,4,5],[4,5,6,-3,-2,-1]),
    (:so,13,[1,2,4,5],[4,5,6,-3,-2,-1]),
    (:sp,10,[0,1,3,4],[1,2,-5,-4,-3]),(:spin,11,[0,1,3,4],[1,2,-5,-4,-3]),
    (:sp,12,[0,1,2,3,5],[1,2,3,4,-6,-5]),(:sp,14,collect(0:5),[1,2,3,4,5,6,-7]),
    (:sp,4,[0,1],[2,-1]),
    (:sp,8,[0,1],[1,2,4,3]),(:sp,8,[0,1],[1,2,4,-3]),
    (:sp,8,[0,1,3],[1,2,-4,-3]),
    (:pso,9,[1,3],[3,4,-2,-1]),(:sp,4,[0],[1,-2]),(:so,5,[0],[1,-2])])
  for (family,n,I,image) in specs
    println(io,"TSCHEVIE_LUSZTIG_BC "*hc_a_json(bc_lusztig_record(family,n,I,image)));flush(io);GC.gc()
  end
  println(io,"TSCHEVIE_LUSZTIG_BC "*hc_a_json(bc_lusztig_record(:sp,10,[0,1,3,4],[1,2,-5,-4,-3];permutation=[3,1,5,2,4])));flush(io)
  println(io,"TSCHEVIE_LUSZTIG_BC "*hc_a_json(bc_lusztig_record(:sp,8,[1,3],[3,4,-2,-1];within=true)));flush(io)
end
if !isdefined(Main,:bc_lusztig_definitions_only) || !bc_lusztig_definitions_only bc_lusztig_export() end
