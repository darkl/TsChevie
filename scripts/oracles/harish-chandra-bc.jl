# Exact B/C Harish-Chandra oracles from MIT Chevie.jl Lusztig.jl, Uch.jl
# and tbl/weylbc.jl. Jean Michel & Goetz Pfeiffer (C) 1994-2012.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only; ordinary tests use committed canonical coefficients.
hc_a_definitions_only=true
include(joinpath(@__DIR__,"harish-chandra-a.jl"))

function bc_hc_parameter(S)
  if length(S.S)==1
    return Dict("kind"=>"partition","parts"=>Int.(partβ(only(S.S))))
  end
  rows=[Int.(r) for r in S.S]
  while !isempty(rows[1]) && !isempty(rows[2]) && rows[1][1]==0 && rows[2][1]==0
    rows=[r[2:end].-1 for r in rows]
  end
  if length(rows[1])<length(rows[2]) reverse!(rows) end
  Dict("kind"=>"symbol","symbol"=>rows)
end
function bc_hc_characters(W,q)
  u=UnipotentCharacters(W);d=degrees(u,q);f=fakedegrees(u,q)
  [Dict("name"=>charnames(u)[i],"parameter"=>bc_hc_parameter(only(u.charSymbols[i])),
    "degree"=>fixture_polynomial(d[i]),"fakeDegree"=>fixture_polynomial(f[i])) for i in eachindex(d)]
end
function bc_hc_frame(W,I)
  chain=Int.(only(refltype(W)).indices)
  b=0
  while b<length(chain) && chain[b+1] in I b+=1 end
  if b==length(chain) sizes=Int[];roots=Vector{Int}[]
  else sizes,roots=hc_a_blocks(chain[b+2:end],I)
  end
  chain,b,sizes,roots
end
function bc_hc_record(family,n,I;permutation=nothing)
  W=rootdatum(family,n)
  if permutation!==nothing
    W=rootdatum(simpleroots(W)[permutation,:],simplecoroots(W)[permutation,:])
    I=invperm(permutation)[I]
  end
  I=sort(I);L=reflection_subgroup(W,I);q=Pol([big(0),big(1)])
  chain,b,sizes,roots=bc_hc_frame(W,I)
  supports=copy(roots)
  models=CoxeterGroup[rootdatum(:gl,n) for n in sizes]
  if b>0
    pushfirst!(supports,chain[1:b]);pushfirst!(models,reflection_subgroup(W,chain[1:b]))
  end
  catalogs=[bc_hc_characters(M,q) for M in models]
  components=[inclusion(L,W,t.indices) for t in refltype(L)]
  positions=[isempty(r) ? 0 : only(findall(s->Set(s)==Set(r),components)) for r in supports]
  uL=UnipotentCharacters(L);uG=UnipotentCharacters(W)
  parameters=[[j==0 ? Dict("kind"=>"partition","parts"=>[1]) : bc_hc_parameter(uL.charSymbols[i][j]) for j in positions] for i in eachindex(charnames(uL))]
  # Native rows are ambient and columns Levi. Preserve every signed/integral
  # coefficient and transpose only for the public source-row convention.
  native=hc_induction_table(L,W).scalar
  all(>=(0),native) || error("Negative Harish-Chandra multiplicity")
  induction=permutedims(native)
  # Principal Harish-Chandra induction equals ordinary Weyl-group induction.
  # Use the actual subgroup embedding as an independent root-frame control;
  # the pinned HC helper loses a C2 source transport inside larger C groups.
  weyl=induction_table(L,W).scalar
  principal_source=charnumbers(first(uL.harishChandra))
  principal_target=charnumbers(first(uG.harishChandra))
  size(weyl)==(length(principal_target),length(principal_source)) || error("Principal Weyl axes differ")
  principal_agrees=native[principal_target,principal_source]==weyl
  for j in unique([1,size(native,2)])
    hc_induce(W,unichar(L,j)).v==native[:,j] || error("Induction wrapper differs")
  end
  pg=generic_order(W,q);pg*=q^(-valuation(pg))
  pl=generic_order(L,q);pl*=q^(-valuation(pl))
  index,remainder=divrem(pg,pl);iszero(remainder) || error("Nonpolynomial parabolic index")
  target=bc_hc_characters(W,q)
  induced=[sum(BigInt(induction[i,j])*degrees(uG,q)[j] for j in axes(induction,2)) for i in axes(induction,1)]
  induced==degrees(uL,q).*index || error("Exact degree recomposition differs")
  wrapper_error=nothing
  try hc_restrict(L,unichar(W,1)) catch e wrapper_error=first(split(sprint(showerror,e),'\n')) end
  Dict("family"=>string(family),"parameters"=>[n],"permutation"=>permutation===nothing ? nothing : permutation.-1,
    "simpleRoots"=>Int.(simpleroots(W)),"simpleCoroots"=>Int.(simplecoroots(W)),"rank"=>rank(W),
    "leviSimpleRoots"=>I.-1,"chain"=>chain.-1,"classicalRank"=>b,"classicalRoots"=>chain[1:b].-1,
    "blockSizes"=>sizes,"blockRoots"=>[r.-1 for r in roots],"factorCharacters"=>catalogs,
    "leviRoots"=>Int.(simpleroots(W)[I,:]),"leviCoroots"=>Int.(simplecoroots(W)[I,:]),
    "groupCharacters"=>target,"nativeLeviNames"=>charnames(uL),"leviParameters"=>parameters,
    "induction"=>fixture_polynomial.(BigInt.(induction)),"restriction"=>fixture_polynomial.(BigInt.(native)),
    "leviDegrees"=>fixture_polynomial.(degrees(uL,q)),"leviFakeDegrees"=>fixture_polynomial.(fakedegrees(uL,q)),
    "inducedDegrees"=>fixture_polynomial.(induced),"parabolicIndex"=>fixture_polynomial(index),
    "principalSourceIndices"=>principal_source.-1,"principalTargetIndices"=>principal_target.-1,
    "principalWeylInduction"=>fixture_polynomial.(BigInt.(permutedims(weyl))),
    "nativePrincipalAgrees"=>Int(principal_agrees),"restrictionWrapperError"=>wrapper_error)
end
function bc_hc_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Reference pin differs")
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in ["Lusztig.jl","Uch.jl","tbl/weylbc.jl","Symbols.jl","Chars.jl"]]
  println(io,"TSCHEVIE_HC_BC_SOURCE "*hc_a_json(Dict("revision"=>revision,"schema"=>"chevie-harish-chandra-bc-v1","sourceFiles"=>files)));flush(io)
  for (family,n) in [(:so,5),(:spin,5),(:sp,4),(:psp,4),(:csp,4)]
    for I in [[1],[2]]
      println(io,"TSCHEVIE_HC_BC "*hc_a_json(bc_hc_record(family,n,I)));flush(io)
    end
  end
  for family in [:pso,:so,:spin,:sp,:psp,:csp]
    n=family in [:pso,:so,:spin] ? 9 : 8
    println(io,"TSCHEVIE_HC_BC "*hc_a_json(bc_hc_record(family,n,[1,2,4])));flush(io)
  end
  for (family,n,I) in [(:so,11,[1,2,4]),(:csp,12,[1,2,3,4,6]),(:sp,14,collect(1:6)),
      (:spin,9,collect(1:4)),(:sp,6,Int[])]
    println(io,"TSCHEVIE_HC_BC "*hc_a_json(bc_hc_record(family,n,I)));flush(io)
  end
  for (family,n) in [(:spin,9),(:sp,8)]
    println(io,"TSCHEVIE_HC_BC "*hc_a_json(bc_hc_record(family,n,[1,2,4];permutation=[3,1,4,2])));flush(io)
  end
end
if !isdefined(Main,:bc_hc_definitions_only) || !bc_hc_definitions_only bc_hc_export() end
