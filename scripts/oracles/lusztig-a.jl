# Rational type-A Levi oracles from MIT Chevie.jl Lusztig.jl, Uch.jl and Cosets.jl.
# Jean Michel & Goetz Pfeiffer (C) 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit export only; ordinary tests never start Julia.
using Chevie, SHA
hc_a_definitions_only=true
include(joinpath(@__DIR__,"harish-chandra-a.jl"))

function lusztig_a_cycles(chain,sizes,word)
  p=collect(1:sum(sizes))
  for s in word
    k=only(findall(==(s),chain))
    p=map(x->x==k ? k+1 : x==k+1 ? k : x,p)
  end
  offset=cumsum(vcat(0,sizes))
  blocks=[collect(offset[i]+1:offset[i+1]) for i in eachindex(sizes)]
  image=[only(findall(b->Set(b)==Set(p[a]),blocks)) for a in blocks]
  seen=Set{Int}();cycles=Vector{Int}[]
  for i in eachindex(blocks)
    if i in seen continue end
    cycle=Int[];j=i
    while !(j in seen) push!(seen,j);push!(cycle,j);j=image[j] end
    j==i || error("Invalid block permutation")
    push!(cycles,cycle)
  end
  cycles
end
function lusztig_a_word(image)
  current=collect(eachindex(image));word=Int[]
  for i in eachindex(image)
    j=only(findall(==(image[i]),current))
    while j>i
      push!(word,j-1);current[j-1],current[j]=current[j],current[j-1];j-=1
    end
  end
  # Swapping positions constructs the inverse right action. Both have the
  # same block cycles; reverse for the specified character-row image.
  reverse(word)
end
function lusztig_a_record(family,args,I,word;permutation=nothing)
  W=rootdatum(family,args...)
  if permutation!==nothing
    W=rootdatum(simpleroots(W)[permutation,:],simplecoroots(W)[permutation,:])
  end
  I=sort(I);L=subspets(W,I,W(word...));q=Pol([big(0),big(1)])
  chain=hc_a_chain(W);sizes,roots=hc_a_blocks(chain,I)
  cycles=lusztig_a_cycles(chain,sizes,word)
  factors=[Dict("blocks"=>c.-1,"size"=>sizes[first(c)],"extensionDegree"=>length(c)) for c in cycles]
  catalogs=[hc_a_characters(rootdatum(:gl,f["size"]),q^f["extensionDegree"]) for f in factors]
  uL=UnipotentCharacters(L);types=refltype(L)
  supports=[reduce(vcat,[inclusion(Group(L),W,t.indices) for t in orbit.orbit]) for orbit in types]
  components=map(cycles) do c
    support=reduce(vcat,roots[c])
    isempty(support) ? 0 : only(findall(s->Set(s)==Set(support),supports))
  end
  tuples=map(eachindex(charnames(uL))) do i
    [j==0 ? [1] : Int.(partβ(only(uL.charSymbols[i][j].S))) for j in components]
  end
  native=lusztig_induction_table(L,W).scalar
  for j in unique([1,size(native,2)])
    lusztig_induce(W,unichar(L,j)).v==native[:,j] || error("Induction wrapper differs")
  end
  for j in unique([1,size(native,1)])
    lusztig_restrict(L,unichar(W,j)).v==vec(native[j,:]) || error("Restriction wrapper differs")
  end
  target=hc_a_characters(W,q)
  levi_degrees=map(tuples) do tuple
    prod(begin
      position=only(findall(c->c["parts"]==parts,catalogs[b]))
      degrees(UnipotentCharacters(rootdatum(:gl,factors[b]["size"])),q^factors[b]["extensionDegree"])[position]
    end for (b,parts) in enumerate(tuple))
  end
  denominator=prod(prod(q^(f["extensionDegree"]*i)-1 for i in 1:f["size"]) for f in factors)
  index,remainder=divrem(prod(q^i-1 for i in 1:sum(sizes)),denominator)
  iszero(remainder) || error("Nonpolynomial signed degree index")
  index*=(-1)^(sum(sizes)-sum(f["size"] for f in factors))
  induction=permutedims(native)
  induced=[sum(BigInt(induction[i,j])*degrees(UnipotentCharacters(W),q)[j] for j in axes(induction,2)) for i in axes(induction,1)]
  induced==levi_degrees.*index || error("Symbolic induced degrees differ")
  Dict("family"=>string(family),"parameters"=>args,"permutation"=>permutation===nothing ? nothing : permutation.-1,
    "simpleRoots"=>Int.(simpleroots(W)),"simpleCoroots"=>Int.(simplecoroots(W)),"rank"=>rank(W),
    "leviSimpleRoots"=>I.-1,"twistWord"=>word.-1,"chain"=>chain.-1,"blockSizes"=>sizes,"blockRoots"=>[r.-1 for r in roots],
    "factors"=>factors,"leviRoots"=>Int.(simpleroots(W)[I,:]),"leviCoroots"=>Int.(simplecoroots(W)[I,:]),"leviFrobenius"=>Int.(L.F),
    "factorCharacters"=>catalogs,"groupCharacters"=>target,"nativeLeviNames"=>charnames(uL),"leviPartitions"=>tuples,
    "induction"=>fixture_polynomial.(BigInt.(induction)),"restriction"=>fixture_polynomial.(BigInt.(native)),
    "leviDegrees"=>fixture_polynomial.(levi_degrees),"inducedDegrees"=>fixture_polynomial.(induced),"degreeIndex"=>fixture_polynomial(index))
end
function lusztig_a_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Reference pin differs")
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in ["Lusztig.jl","Uch.jl","Cosets.jl","tbl/weyla.jl"]]
  println(io,"TSCHEVIE_LUSZTIG_A_SOURCE "*hc_a_json(Dict("revision"=>revision,"schema"=>"chevie-lusztig-a-v1","sourceFiles"=>files)));flush(io)
  swap2=[2,1,3,2];swap3=[3,2,1,4,3,2,5,4,3]
  specs=[(:gl,[3],Int[],[1]),(:gl,[3],Int[],[1,2]),(:gl,[4],Int[],[1,3]),(:gl,[5],Int[],[1,2,4]),
    (:gl,[4],[1,3],swap2),(:gl,[5],[1,3],swap2),(:gl,[6],[1,2,4,5],swap3),
    (:gl,[6],[1,3,5],lusztig_a_word([3,4,5,6,1,2])),(:gl,[8],[1,2,4,5,7],swap3),
    (:gl,[8],[1,3,5,7],vcat(swap2,swap2.+4)),(:gl,[10],[1,2,3,5,6,7,9],lusztig_a_word([5,6,7,8,1,2,3,4,9,10])),
    (:gl,[3],[1],Int[]),(:gl,[4],[1,3],Int[]),(:gl,[6],[1,2,4,5],Int[]),(:gl,[4],[1,2,3],[1]),
    (:gl,[1],Int[],Int[]),(:sl,[4],[1,3],swap2),(:pgl,[6],[1,2,4,5],swap3),
    (:slmod,[6,2],[1,2,4,5],swap3),(:tgl,[6,5],[1,2,4,5],swap3)]
  for (family,args,I,word) in specs
    println(io,"TSCHEVIE_LUSZTIG_A "*hc_a_json(lusztig_a_record(family,args,I,word)));flush(io)
  end
  println(io,"TSCHEVIE_LUSZTIG_A "*hc_a_json(lusztig_a_record(:gl,[5],[1,2],[4,2,1,4];permutation=[3,1,4,2])));flush(io)
end
if !isdefined(Main,:lusztig_a_definitions_only) || !lusztig_a_definitions_only lusztig_a_export() end
