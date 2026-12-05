# Exact split D Harish-Chandra oracles from MIT Chevie.jl Lusztig.jl,
# Uch.jl, Symbols.jl and tbl/weyld.jl.
# (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only; ordinary tests use committed canonical coefficients.
hc_a_definitions_only=true
include(joinpath(@__DIR__,"harish-chandra-a.jl"))

function d_hc_parameter(S)
  if length(S.S)==1
    return Dict("kind"=>"partition","parts"=>Int.(partβ(only(S.S))))
  end
  rows=[Int.(r) for r in S.S]
  while !isempty(rows[1]) && !isempty(rows[2]) && rows[1][1]==0 && rows[2][1]==0
    rows=[r[2:end].-1 for r in rows]
  end
  if length(rows[1])<length(rows[2]) || length(rows[1])==length(rows[2]) && isless(partβ(rows[2]),partβ(rows[1]))
    reverse!(rows)
  end
  p=Dict{String,Any}("kind"=>"symbol","symbol"=>rows)
  if S.repeats>1 p["degeneracy"]=S.no end
  p
end
function d_hc_parameter_tuple(symbols)
  if isempty(symbols) return Dict("kind"=>"partition","parts"=>[1]) end
  if length(symbols)==1 return d_hc_parameter(only(symbols)) end
  Dict("kind"=>"product","factors"=>d_hc_parameter.(symbols))
end
function d_hc_catalog(W,q)
  u=UnipotentCharacters(W);d=degrees(u,q);f=fakedegrees(u,q)
  [Dict("name"=>charnames(u)[i],"parameter"=>d_hc_parameter_tuple(u.charSymbols[i]),
    "degree"=>fixture_polynomial(d[i]),"fakeDegree"=>fixture_polynomial(f[i]),
    "a"=>u.a[i],"A"=>u.A[i]) for i in eachindex(d)]
end
function d_hc_frame(W,indices)
  chain=Int.(only(refltype(W)).indices);b=0
  if all(i->i in indices,chain[1:2])
    b=2
    while b<length(chain) && chain[b+1] in indices b+=1 end
  end
  classical=sort(chain[1:b]);orientation=0
  if b==0
    first=chain[1]
    if chain[2] in indices first=chain[2];orientation=1 end
    path=vcat([first],chain[3:end]);sizes,roots=hc_a_blocks(path,indices)
  elseif b==length(chain)
    sizes=Int[];roots=Vector{Int}[]
  else
    sizes,roots=hc_a_blocks(chain[b+2:end],indices)
  end
  chain,b,classical,sizes,roots,orientation
end
function d_hc_record(family,n,selected;orientation=0,permutation=nothing)
  W=rootdatum(family,n);chain=Int.(only(refltype(W)).indices)
  indices=chain[selected.+1]
  if orientation==1
    p=vcat([2,1],3:semisimplerank(W))
    W=rootdatum(simpleroots(W)[p,:],simplecoroots(W)[p,:]);indices=invperm(p)[indices]
  end
  if permutation!==nothing
    W=rootdatum(simpleroots(W)[permutation,:],simplecoroots(W)[permutation,:]);indices=invperm(permutation)[indices]
  end
  indices=sort(indices);chain,b,classical,sizes,roots,fork=d_hc_frame(W,indices)
  models=CoxeterGroup[rootdatum(:gl,m) for m in sizes];supports=copy(roots)
  if b>0
    M=rootdatum(Matrix{Int}(I,b,b),cartan(W)[classical,classical])
    pushfirst!(models,M);pushfirst!(supports,classical)
  end
  q=Pol([big(0),big(1)]);catalogs=[d_hc_catalog(M,q) for M in models]
  L=reflection_subgroup(W,indices);uL=UnipotentCharacters(L);uG=UnipotentCharacters(W)
  components=[inclusion(L,W,t.indices) for t in refltype(L)]
  positions=[[j for (j,r) in enumerate(components) if issubset(Set(r),Set(s))] for s in supports]
  parameters=[[isempty(supports[k]) ? Dict("kind"=>"partition","parts"=>[1]) : d_hc_parameter_tuple(uL.charSymbols[i][positions[k]]) for k in eachindex(supports)] for i in eachindex(charnames(uL))]
  degree_for(tuple,field)=prod(begin
    j=only(findall(c->c["parameter"]==tuple[k],catalogs[k]))
    if field==:degree degrees(UnipotentCharacters(models[k]),q)[j]
    else fakedegrees(UnipotentCharacters(models[k]),q)[j] end
  end for k in eachindex(models))
  source=[degree_for(tuple,:degree) for tuple in parameters]
  fake=[degree_for(tuple,:fake) for tuple in parameters]
  source==degrees(uL,q) || error("Model and whole-Levi degrees differ")
  fake==fakedegrees(uL,q) || error("Model and whole-Levi fake degrees differ")
  native=hc_induction_table(L,W).scalar
  all(>=(0),native) || error("Negative HC coefficient")
  weyl=induction_table(L,W).scalar
  principal_source=charnumbers(first(uL.harishChandra));principal_target=charnumbers(first(uG.harishChandra))
  principal_agrees=native[principal_target,principal_source]==weyl
  for j in unique([1,size(native,2)])
    hc_induce(W,unichar(L,j)).v==native[:,j] || error("Induction wrapper differs")
  end
  flag,remainder=divrem(prod(q^d-1 for d in degrees(W)),prod(q^d-1 for d in degrees(L)))
  iszero(remainder) || error("Nonpolynomial flag index")
  induction=permutedims(native)
  induced=[sum(BigInt(induction[i,j])*degrees(uG,q)[j] for j in axes(induction,2)) for i in axes(induction,1)]
  induced==source.*flag || error("Symbolic degree recomposition differs")
  restriction_error=nothing
  try hc_restrict(L,unichar(W,1)) catch e restriction_error=first(split(sprint(showerror,e),'\n')) end
  Dict("family"=>string(family),"parameters"=>[n],"orientation"=>orientation,"permutation"=>permutation===nothing ? nothing : permutation.-1,
    "simpleRoots"=>Int.(simpleroots(W)),"simpleCoroots"=>Int.(simplecoroots(W)),"rank"=>rank(W),
    "leviSimpleRoots"=>indices.-1,"chain"=>chain.-1,"classicalRank"=>b,"classicalRoots"=>classical.-1,
    "forkOrientation"=>fork,"blockSizes"=>sizes,"blockRoots"=>[r.-1 for r in roots],
    "leviRoots"=>Int.(simpleroots(W)[indices,:]),"leviCoroots"=>Int.(simplecoroots(W)[indices,:]),
    "factorCharacters"=>catalogs,"leviParameters"=>parameters,"nativeLeviNames"=>charnames(uL),
    "groupCharacters"=>d_hc_catalog(W,q),"leviDegrees"=>fixture_polynomial.(source),"leviFakeDegrees"=>fixture_polynomial.(fake),
    "inducedDegrees"=>fixture_polynomial.(induced),"parabolicIndex"=>fixture_polynomial(flag),
    "induction"=>fixture_polynomial.(BigInt.(induction)),"restriction"=>fixture_polynomial.(BigInt.(native)),
    "principalSourceIndices"=>principal_source.-1,"principalTargetIndices"=>principal_target.-1,
    "principalWeylInduction"=>fixture_polynomial.(BigInt.(permutedims(weyl))),
    "nativePrincipalAgrees"=>Int(principal_agrees),"restrictionWrapperError"=>restriction_error)
end
function d_hc_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Reference pin differs")
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in ["Lusztig.jl","Uch.jl","Symbols.jl","tbl/weyld.jl","Chars.jl"]]
  println(io,"TSCHEVIE_HC_D_SOURCE "*hc_a_json(Dict("revision"=>revision,"schema"=>"chevie-harish-chandra-d-v1","sourceFiles"=>files)));flush(io)
  emit(args...;kwargs...)=begin println(io,"TSCHEVIE_HC_D "*hc_a_json(d_hc_record(args...;kwargs...)));flush(io);GC.gc() end
  for (family,o) in [(:so,0),(:spin,0),(:pso,0),(:halfspin,0),(:halfspin,1)]
    for selected in [[0,2,3],[1,2,3],[0,1],[0,1,2],[0,1,3]] emit(family,8,selected;orientation=o) end
  end
  emit(:so,8,Int[]);emit(:so,8,collect(0:3))
  for family in [:pso,:so,:spin,:cso,:gpin] emit(family,10,collect(0:3)) end
  for (family,o) in [(:so,0),(:spin,0),(:halfspin,0),(:halfspin,1)]
    for selected in [[0,1,2,3,5],[0,1,3,4,5],[0,2,3,4,5],[1,2,3,4,5]] emit(family,12,selected;orientation=o) end
  end
  for family in [:so,:spin] emit(family,14,[0,1,2,3,5,6]) end
  for (family,o) in [(:so,0),(:spin,0),(:halfspin,0),(:halfspin,1)] emit(family,16,[0,1,2,3,4,5,7];orientation=o) end
  emit(:so,8,[0,2,3];permutation=[4,2,1,3])
  emit(:spin,12,[0,1,2,3,5];permutation=[3,6,2,5,1,4])
end
if !isdefined(Main,:d_hc_definitions_only) || !d_hc_definitions_only d_hc_export() end
