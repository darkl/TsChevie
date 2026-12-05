# Unitary type-A Levi oracles from MIT Chevie.jl Lusztig.jl, Uch.jl and Cosets.jl.
# Frank Luebeck & Jean Michel (C) 1992--2001; Jean Michel & Goetz Pfeiffer (C) 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only. Ordinary tests use committed canonical coefficients.
using Chevie, SHA
lusztig_a_definitions_only=true
include(joinpath(@__DIR__,"lusztig-a.jl"))

function unitary_levi_cycles(chain,sizes,word)
  p=collect(1:sum(sizes))
  for s in word
    k=only(findall(==(s),chain))
    p=map(x->x==k ? k+1 : x==k+1 ? k : x,p)
  end
  p=sum(sizes)+1 .- p
  offset=cumsum(vcat(0,sizes))
  blocks=[collect(offset[i]+1:offset[i+1]) for i in eachindex(sizes)]
  image=[only(findall(b->Set(b)==Set(p[a]),blocks)) for a in blocks]
  seen=Set{Int}();cycles=Vector{Int}[]
  for i in eachindex(blocks)
    if i in seen continue end
    c=Int[];j=i
    while !(j in seen) push!(seen,j);push!(c,j);j=image[j] end
    j==i || error("Invalid Frobenius block cycle")
    push!(cycles,c)
  end
  cycles
end
function unitary_levi_characters(G,q)
  records=hc_a_characters(G,q);fake=fakedegrees(UnipotentCharacters(G),q)
  for i in eachindex(records) records[i]["fakeDegree"]=fixture_polynomial(fake[i]) end
  records
end
function unitary_levi_record(kind,family,args,I,word;permutation=nothing)
  if family==:sumod
    H=rootdatum(:slmod,args...);G=spets(H,-reflrep(H,one(H)))
  else G=rootdatum(family,args...)
  end
  W=Group(G)
  if permutation!==nothing
    W=rootdatum(simpleroots(W)[permutation,:],simplecoroots(W)[permutation,:])
    G=spets(W,G.F);p=invperm(permutation);I=p[I];word=p[word]
  end
  I=sort(I);L=subspets(G,I,W(word...));q=Pol([big(0),big(1)])
  chain=hc_a_chain(W);sizes,roots=hc_a_blocks(chain,I)
  cycles=unitary_levi_cycles(chain,sizes,word)
  factors=map(cycles) do c
    f=Dict{String,Any}("blocks"=>c.-1,"size"=>sizes[first(c)],"extensionDegree"=>length(c))
    if isodd(length(c)) f["unitary"]=true end
    f
  end
  groups=[rootdatum(isodd(f["extensionDegree"]) ? :u : :gl,f["size"]) for f in factors]
  catalogs=[unitary_levi_characters(groups[i],q^f["extensionDegree"]) for (i,f) in enumerate(factors)]
  uL=UnipotentCharacters(L);types=refltype(L)
  supports=[reduce(vcat,[inclusion(Group(L),W,t.indices) for t in orbit.orbit]) for orbit in types]
  components=map(cycles) do c
    support=reduce(vcat,roots[c]);isempty(support) ? 0 : only(findall(s->Set(s)==Set(support),supports))
  end
  tuples=[[j==0 ? [1] : Int.(partβ(only(uL.charSymbols[i][j].S))) for j in components] for i in eachindex(charnames(uL))]
  native=lusztig_induction_table(L,G).scalar
  for j in unique([1,size(native,2)])
    lusztig_induce(G,unichar(L,j)).v==native[:,j] || error("Lusztig induction wrapper differs")
  end
  for j in unique([1,size(native,1)])
    lusztig_restrict(L,unichar(G,j)).v==vec(native[j,:]) || error("Lusztig restriction wrapper differs")
  end
  wrapper_error=nothing
  if kind=="hc"
    hc_induction_table(L,G).scalar==native || error("HC and rational-parabolic Lusztig tables differ")
    all(>=(0),native) || error("Negative rational-parabolic induction")
    try hc_restrict(L,unichar(G,1)) catch e wrapper_error=first(split(sprint(showerror,e),'\n')) end
  end
  target=unitary_levi_characters(G,q)
  position(tuple,b)=only(findall(c->c["parts"]==tuple[b],catalogs[b]))
  source_degrees=[prod(degrees(UnipotentCharacters(groups[b]),q^factors[b]["extensionDegree"])[position(tuple,b)] for b in eachindex(factors)) for tuple in tuples]
  source_fake=[prod(fakedegrees(UnipotentCharacters(groups[b]),q^factors[b]["extensionDegree"])[position(tuple,b)] for b in eachindex(factors)) for tuple in tuples]
  pg=generic_order(G,q);pg*=q^(-valuation(pg))
  pl=generic_order(L,q);pl*=q^(-valuation(pl))
  index,remainder=divrem(pg,pl);iszero(remainder) || error("Nonpolynomial degree index")
  epsilon=Int(generic_sign(G)*generic_sign(L));index*=epsilon
  induction=permutedims(native)
  induced=[sum(BigInt(induction[i,j])*degrees(UnipotentCharacters(G),q)[j] for j in axes(induction,2)) for i in axes(induction,1)]
  induced==source_degrees.*index || error("Exact induced-degree recomposition differs")
  Dict("kind"=>kind,"family"=>string(family),"parameters"=>args,"permutation"=>permutation===nothing ? nothing : permutation.-1,
    "simpleRoots"=>Int.(simpleroots(W)),"simpleCoroots"=>Int.(simplecoroots(W)),"rank"=>rank(W),"F"=>Int.(G.F),
    "leviSimpleRoots"=>I.-1,"twistWord"=>word.-1,"chain"=>chain.-1,"blockSizes"=>sizes,"blockRoots"=>[r.-1 for r in roots],
    "factors"=>factors,"leviRoots"=>Int.(simpleroots(W)[I,:]),"leviCoroots"=>Int.(simplecoroots(W)[I,:]),"leviFrobenius"=>Int.(L.F),
    "factorCharacters"=>catalogs,"groupCharacters"=>target,"nativeLeviNames"=>charnames(uL),"leviPartitions"=>tuples,
    "induction"=>fixture_polynomial.(BigInt.(induction)),"restriction"=>fixture_polynomial.(BigInt.(native)),
    "leviDegrees"=>fixture_polynomial.(source_degrees),"leviFakeDegrees"=>fixture_polynomial.(source_fake),
    "inducedDegrees"=>fixture_polynomial.(induced),"degreeIndex"=>fixture_polynomial(index),"epsilon"=>epsilon,"restrictionWrapperError"=>wrapper_error)
end
function unitary_levi_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Reference pin differs")
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in ["Lusztig.jl","Uch.jl","Cosets.jl","tbl/weyla.jl","tbl/weyl2a.jl"]]
  println(io,"TSCHEVIE_UNITARY_LEVI_SOURCE "*hc_a_json(Dict("revision"=>revision,"schema"=>"chevie-unitary-levi-v1","sourceFiles"=>files)));flush(io)
  specs=[("hc",:u,[3],Int[],Int[]),("hc",:u,[4],[1,3],Int[]),("hc",:u,[5],[2,3],Int[]),
    ("hc",:u,[5],[1,4],Int[]),("hc",:u,[6],[1,2,4,5],Int[]),("hc",:u,[8],[1,3,4,5,7],Int[]),
    ("hc",:u,[9],[1,2,4,5,7,8],Int[]),("hc",:su,[5],[2,3],Int[]),("hc",:psu,[6],[1,2,4,5],Int[]),
    ("hc",:sumod,[6,2],[1,2,4,5],Int[]),("hc",:u,[6],collect(1:5),Int[]),
    ("lusztig",:u,[3],Int[],[1]),("lusztig",:u,[3],Int[],[1,2,1]),("lusztig",:u,[4],[1,3],[2,1,3,2]),
    ("lusztig",:u,[5],[2,3],[1,2,3,4,3,2,1]),("lusztig",:u,[6],[1,2,4,5],[3,2,1,4,3,2,5,4,3]),
    ("lusztig",:u,[6],[1,3,5],[2,1,3,2]),("lusztig",:u,[8],[1,3,5,7],lusztig_a_word([5,6,3,4,1,2,7,8])),
    ("lusztig",:u,[8],[1,2,4,5,7],lusztig_a_word([6,7,8,3,4,5,1,2])),
    ("lusztig",:su,[6],[1,2,4,5],[3,2,1,4,3,2,5,4,3]),("lusztig",:psu,[6],[1,2,4,5],[3,2,1,4,3,2,5,4,3]),
    ("lusztig",:sumod,[6,3],[1,2,4,5],[3,2,1,4,3,2,5,4,3]),("lusztig",:sumod,[4,2],[1,3],[2,1,3,2]),
    ("lusztig",:psu,[8],[1,2,4,5,7],lusztig_a_word([6,7,8,3,4,5,1,2]))]
  for (kind,family,args,I,word) in specs
    println(io,"TSCHEVIE_UNITARY_LEVI "*hc_a_json(unitary_levi_record(kind,family,args,I,word)));flush(io)
  end
  for (kind,word) in [("hc",Int[]),("lusztig",[1,2,3,4,3,2,1])]
    println(io,"TSCHEVIE_UNITARY_LEVI "*hc_a_json(unitary_levi_record(kind,:u,[5],[2,3],word;permutation=[3,1,4,2])));flush(io)
  end
end
if !isdefined(Main,:unitary_levi_definitions_only) || !unitary_levi_definitions_only unitary_levi_export() end
