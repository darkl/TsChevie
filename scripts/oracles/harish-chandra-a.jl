# Split type-A Harish-Chandra oracles from MIT Chevie.jl Lusztig.jl and Uch.jl.
# Jean Michel & Goetz Pfeiffer (C) 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit export only. No Green, ICC or value-table construction is required.
using Chevie, SHA
include(joinpath(@__DIR__,"canonical.jl"))

hc_a_escape(s)=replace(replace(replace(string(s),"\\"=>"\\\\"),"\""=>"\\\""),"\n"=>"\\n")
hc_a_json(x::AbstractString)="\""*hc_a_escape(x)*"\""
hc_a_json(x::Integer)=string(x)
hc_a_json(::Nothing)="null"
hc_a_json(x::AbstractVector)="["*join(hc_a_json.(x),",")*"]"
hc_a_json(x::AbstractMatrix)=hc_a_json([collect(row) for row in eachrow(x)])
hc_a_json(x::Dict)="{"*join([hc_a_json(string(k))*":"*hc_a_json(x[k]) for k in sort(collect(keys(x)))],",")*"}"

function hc_a_chain(W)
  C=cartan(W);n=size(C,1)
  if n<=1 return collect(1:n) end
  neighbors(i)=filter(j->i!=j && C[i,j]!=0,1:n)
  chain=[minimum(filter(i->length(neighbors(i))==1,1:n))]
  while length(chain)<n
    push!(chain,only(setdiff(neighbors(last(chain)),chain)))
  end
  chain
end
function hc_a_blocks(chain,I)
  sizes=Int[];roots=Vector{Int}[];b=1;r=Int[]
  for i in chain
    if i in I b+=1;push!(r,i)
    else push!(sizes,b);push!(roots,r);b=1;r=Int[]
    end
  end
  push!(sizes,b);push!(roots,r)
  sizes,roots
end
function hc_a_characters(W,q)
  u=UnipotentCharacters(W);d=degrees(u,q);types=refltype(W)
  map(eachindex(d)) do i
    parts=isempty(types) ? [1] : Int.(partβ(only(only(u.charSymbols[i]).S)))
    Dict("name"=>charnames(u)[i],"parts"=>parts,"degree"=>fixture_polynomial(d[i]))
  end
end
function hc_a_record(family,args,I;permutation=nothing)
  W=rootdatum(family,args...)
  if permutation!==nothing
    W=rootdatum(simpleroots(W)[permutation,:],simplecoroots(W)[permutation,:])
  end
  I=sort(I);L=reflection_subgroup(W,I);q=Pol([big(0),big(1)])
  chain=hc_a_chain(W);sizes,roots=hc_a_blocks(chain,I)
  blocks=[hc_a_characters(rootdatum(:gl,n),q) for n in sizes]
  uL=UnipotentCharacters(L);uG=UnipotentCharacters(W)
  supports=[inclusion(L,W,t.indices) for t in refltype(L)]
  block_components=[isempty(r) ? 0 : only(findall(s->Set(s)==Set(r),supports)) for r in roots]
  levi_parts=map(eachindex(charnames(uL))) do i
    [j==0 ? [1] : Int.(partβ(only(uL.charSymbols[i][j].S))) for j in block_components]
  end
  # Native rows are ambient and columns Levi. Export the public row-source
  # convention as its transpose; restriction is the exact adjoint matrix.
  native=hc_induction_table(L,W).scalar
  induction=permutedims(native)
  for j in unique([1,size(native,2)])
    hc_induce(W,unichar(L,j)).v==native[:,j] || error("Induction wrapper differs")
  end
  flag,remainder=divrem(prod(q^d-1 for d in degrees(W)),prod(q^d-1 for d in degrees(L)))
  iszero(remainder) || error("Nonpolynomial flag index")
  target=hc_a_characters(W,q)
  target_degrees=degrees(uG,q)
  factor_degrees=map(levi_parts) do tuple
    prod(begin
      position=only(findall(c->c["parts"]==parts,blocks[b]))
      degrees(UnipotentCharacters(rootdatum(:gl,sizes[b])),q)[position]
    end for (b,parts) in enumerate(tuple))
  end
  induced=[sum(BigInt(induction[i,j])*target_degrees[j] for j in axes(induction,2)) for i in axes(induction,1)]
  induced==factor_degrees.*flag || error("Symbolic induction degree recomposition differs")
  native_degrees=degrees(uL,q)
  wrapper_error=nothing
  try
    hc_restrict(L,unichar(W,1))
  catch e
    wrapper_error=first(split(sprint(showerror,e),'\n'))
  end
  Dict("family"=>string(family),"parameters"=>args,"permutation"=>permutation===nothing ? nothing : permutation.-1,
    "simpleRoots"=>Int.(simpleroots(W)),"simpleCoroots"=>Int.(simplecoroots(W)),"rank"=>rank(W),
    "leviSimpleRoots"=>I.-1,"chain"=>chain.-1,"blockSizes"=>sizes,"blockRoots"=>[r.-1 for r in roots],
    "leviRoots"=>Int.(simpleroots(W)[I,:]),"leviCoroots"=>Int.(simplecoroots(W)[I,:]),
    "blockCharacters"=>blocks,"groupCharacters"=>target,"nativeLeviNames"=>charnames(uL),
    "leviPartitions"=>levi_parts,"induction"=>fixture_polynomial.(BigInt.(induction)),
    "restriction"=>fixture_polynomial.(BigInt.(native)),"leviDegrees"=>fixture_polynomial.(factor_degrees),
    "nativeSubgroupDegrees"=>fixture_polynomial.(native_degrees),
    "inducedDegrees"=>fixture_polynomial.(induced),"parabolicIndex"=>fixture_polynomial(flag),
    "restrictionWrapperError"=>wrapper_error)
end
function hc_a_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Reference pin differs")
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in ["Lusztig.jl","Uch.jl","tbl/weyla.jl"]]
  println(io,"TSCHEVIE_HC_A_SOURCE "*hc_a_json(Dict("revision"=>revision,"schema"=>"chevie-harish-chandra-a-v1","sourceFiles"=>files)));flush(io)
  specs=[(:gl,[3],[1]),(:gl,[3],[2]),(:gl,[4],[1,3]),(:gl,[6],[1,2,4,5]),
    (:gl,[6],[1,3,5]),(:gl,[6],[1,2,3,5]),(:gl,[8],[1,2,4,5,6]),(:gl,[10],[1,2,3,4,6,7,8,9]),
    (:gl,[4],Int[]),(:gl,[4],[1,2,3]),(:sl,[4],[1,3]),(:pgl,[5],[1,3,4]),
    (:slmod,[6,2],[1,2,4,5]),(:tgl,[5,2],[1,2,4]),(:gl,[1],Int[])]
  for (family,args,I) in specs
    println(io,"TSCHEVIE_HC_A "*hc_a_json(hc_a_record(family,args,I)));flush(io)
  end
  println(io,"TSCHEVIE_HC_A "*hc_a_json(hc_a_record(:gl,[5],[1,2,3];permutation=[3,1,4,2])));flush(io)
end
if !isdefined(Main,:hc_a_definitions_only) || !hc_a_definitions_only hc_a_export() end
