# Exact product Levi oracles from MIT Chevie.jl Lusztig.jl, Uch.jl and Cosets.jl.
# Jean Michel & Goetz Pfeiffer (C) 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only. Both whole-product maps and factor maps are exported.
hc_a_definitions_only=true
include(joinpath(@__DIR__,"harish-chandra-a.jl"))

product_levi_base(W)=W isa Spets ? Group(W) : W
product_levi_parameter(x::Integer)=Int(x)
product_levi_parameter(x::AbstractString)=x
product_levi_parameter(x::Symbol)=string(x)
product_levi_parameter(x::Pair)=Any[product_levi_parameter(first(x)),product_levi_parameter(last(x))]
product_levi_parameter(x::Tuple)=product_levi_parameter.(collect(x))
product_levi_parameter(x::AbstractVector)=product_levi_parameter.(x)
function product_levi_catalog(W,q)
  u=UnipotentCharacters(W);d=degrees(u,q);f=fakedegrees(u,q);phases=eigen(u)
  map(eachindex(d)) do i
    e=phases[i];e in [1,-1] || error("Unexpected ordinary Levi character phase")
    Dict("name"=>charnames(u)[i],"parameterTuple"=>isempty(refltype(W)) ? Any[] : product_levi_parameter(u.charParams[i]),"degree"=>fixture_polynomial(d[i]),
      "fakeDegree"=>fixture_polynomial(f[i]),"a"=>u.a[i],"A"=>u.A[i],
      "frobeniusEigenvalue"=>Dict("order"=>e==1 ? 1 : 2,"exponent"=>e==1 ? 0 : 1))
  end
end
function product_levi_map(W,I,word,kind)
  G=product_levi_base(W);I=sort(I);q=Pol([big(0),big(1)])
  L=subspets(W,I,G(word...));nativeF=Int.(L.F)
  # subspets takes its trivial-coset shortcut when the root permutation is
  # identity, dropping a nontrivial central action. Rebuild only that isolated
  # subcoset with its known full pullback; native records remain unchanged.
  if W isa Spets
    fullF=Int.(reflrep(W,L.phi))
    if fullF!=nativeF
      L=Chevie.Cosets.spets(L.phi,fullF,Group(L),Dict{Symbol,Any}(:parent=>W))
      refltype(L)
    end
  end
  if kind=="harishChandra"
    isempty(word) || error("A standard rational parabolic has no Weyl twist")
    native=hc_induction_table(L,W).scalar
  else
    native=lusztig_induction_table(L,W).scalar
  end
  all(isinteger,native) || error("Nonintegral product induction coefficient")
  native=BigInt.(native);scalar=permutedims(native)
  verified=copy(scalar);principalSource=Int[];principalTarget=Int[];weyl=nothing
  splitroots=!(W isa Spets) || all(i^W.phi==i for i in 1:semisimplerank(G))
  if kind=="harishChandra" && splitroots
    principalSource=Int.(charnumbers(first(UnipotentCharacters(L).harishChandra)))
    principalTarget=Int.(charnumbers(first(UnipotentCharacters(W).harishChandra)))
    # Principal induction is ordinary Weyl induction in the actual embedding.
    # This independently repairs the pinned HC helper's C2 source transport.
    weyl=BigInt.(permutedims(induction_table(Group(L),G).scalar))
    size(weyl)==(length(principalSource),length(principalTarget)) || error("Principal Weyl axes differ")
    verified[principalSource,principalTarget]=weyl
  end
  pg=generic_order(W,q);pg*=q^(-valuation(pg))
  pl=generic_order(L,q);pl*=q^(-valuation(pl))
  index,remainder=divrem(pg,pl);iszero(remainder) || error("Nonpolynomial product degree index: "*string(pg)*" / "*string(pl))
  if kind=="lusztig"
    ambient=W isa Spets ? W : spets(W)
    index*=Int(generic_sign(ambient)*generic_sign(L))
  end
  source=degrees(UnipotentCharacters(L),q);target=degrees(UnipotentCharacters(W),q)
  induced=[sum(scalar[i,j]*target[j] for j in axes(scalar,2)) for i in axes(scalar,1)]
  induced==source.*index || error("Whole product degree recomposition differs")
  if kind=="lusztig"
    for j in unique([1,size(native,1)])
      lusztig_restrict(L,unichar(W,j)).v==vec(native[j,:]) || error("Restriction wrapper differs")
    end
  end
  Dict("rank"=>rank(G),"simpleRoots"=>Int.(simpleroots(G)),"simpleCoroots"=>Int.(simplecoroots(G)),
    "F"=>W isa Spets ? Int.(W.F) : Matrix{Int}(LinearAlgebra.I,rank(G),rank(G)),
    "coset"=>W isa Spets,"leviSimpleRoots"=>I.-1,"twistWord"=>word.-1,
    "leviRoots"=>Int.(simpleroots(G)[I,:]),"leviCoroots"=>Int.(simplecoroots(G)[I,:]),
    "leviFrobenius"=>Int.(L.F),"nativeLeviFrobenius"=>nativeF,"sourceCharacters"=>product_levi_catalog(L,q),
    "targetCharacters"=>product_levi_catalog(W,q),"degreeIndex"=>fixture_polynomial(index),
    "inducedDegrees"=>fixture_polynomial.(induced),"induction"=>fixture_polynomial.(scalar),
    "verifiedInduction"=>fixture_polynomial.(verified),"principalSourceIndices"=>principalSource.-1,
    "principalTargetIndices"=>principalTarget.-1,"principalWeylInduction"=>weyl===nothing ? nothing : fixture_polynomial.(weyl),
    "restriction"=>fixture_polynomial.(native))
end
# Work in the literal direct-sum lattices, including every central direction.
# Coxeter/spets products can choose a different central realization.
function product_levi_blocks(matrices)
  result=zeros(Int,sum(size(m,1) for m in matrices),sum(size(m,2) for m in matrices))
  r=0;c=0
  for m in matrices
    result[r.+(1:size(m,1)),c.+(1:size(m,2))]=m
    r+=size(m,1);c+=size(m,2)
  end
  result
end
function product_levi_direct(inputs)
  groups=product_levi_base.(inputs)
  G=rootdatum(product_levi_blocks(simpleroots.(groups)),product_levi_blocks(simplecoroots.(groups)))
  if any(W->W isa Spets,inputs)
    F=product_levi_blocks([W isa Spets ? Int.(W.F) : Matrix{Int}(LinearAlgebra.I,rank(W),rank(W)) for W in inputs])
    return spets(G,F)
  end
  G
end
function product_levi_record(name,inputs,selections,words,kind;reordered=false,central=false,sheared=false)
  offsets=cumsum(vcat(0,[semisimplerank(product_levi_base(W)) for W in inputs]))
  factors=[product_levi_map(W,selections[i],words[i],kind) for (i,W) in enumerate(inputs)]
  hascoset=any(W->W isa Spets,inputs)
  W=product_levi_direct(inputs)
  G=product_levi_base(W);I=reduce(vcat,[selections[i].+offsets[i] for i in eachindex(inputs)])
  word=reduce(vcat,[words[i].+offsets[i] for i in eachindex(inputs)])
  F=hascoset ? Int.(W.F) : Matrix{Int}(LinearAlgebra.I,rank(G),rank(G))
  if central
    G=rootdatum(hcat(simpleroots(G),zeros(Int,semisimplerank(G),2)),hcat(simplecoroots(G),zeros(Int,semisimplerank(G),2)))
    F=cat(F,[0 1;-1 0];dims=(1,2));W=spets(G,F)
  end
  if sheared
    B=Matrix{Int}(LinearAlgebra.I,rank(G),rank(G));B[1,end]=1
    inverseB=Int.(inv(B//1))
    G=rootdatum(Int.(simpleroots(G)*inverseB),Int.(simplecoroots(G)*transpose(B)))
    F=B*F*inverseB;W=spets(G,F)
  end
  if reordered
    permutation=reverse(collect(1:semisimplerank(G)))
    G=rootdatum(simpleroots(G)[permutation,:],simplecoroots(G)[permutation,:])
    W=spets(G,F);I=invperm(permutation)[I];word=invperm(permutation)[word]
  end
  record=product_levi_map(W,I,word,kind)
  function tensor_order(key)
    tuples=[Int[]]
    for f in factors
      tuples=[vcat(a,[i]) for a in tuples for i in eachindex(f[key])]
    end
    parameters=[reduce(vcat,[factors[k][key][i]["parameterTuple"] for (k,i) in enumerate(a)]) for a in tuples]
    native=[c["parameterTuple"] for c in record[key]]
    order=[only(findall(==(p),native)) for p in parameters]
    length(unique(order))==length(native) || error("Nonbijective native product character axes")
    tuples,order
  end
  rows,roworder=tensor_order("sourceCharacters");columns,columnorder=tensor_order("targetCharacters")
  integer(p)=isempty(p) ? big(0) : parse(BigInt,only(p)[2])
  for (i,a) in enumerate(rows),(j,b) in enumerate(columns)
    expected=prod(integer(factors[k]["verifiedInduction"][a[k],b[k]]) for k in eachindex(factors))
    integer(record["verifiedInduction"][roworder[i],columnorder[j]])==expected || error("Whole native map differs from factor tensor")
  end
  merge(record,Dict("name"=>name,"kind"=>kind,"factorData"=>factors,
    "sourceTensorOrder"=>roworder.-1,"targetTensorOrder"=>columnorder.-1))
end
function product_levi_export(io=stdout;probe=false)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Reference pin differs")
  paths=["Lusztig.jl","Uch.jl","Cosets.jl","Chars.jl","tbl/weyla.jl","tbl/weylbc.jl","tbl/weyld.jl","tbl/weyl2a.jl","tbl/weyl2d.jl","tbl/weyl3d4.jl"]
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in paths]
  println(io,"TSCHEVIE_PRODUCT_LEVI_SOURCE "*hc_a_json(Dict("revision"=>revision,"schema"=>"chevie-product-levi-v1","sourceFiles"=>files)));flush(io)
  gl(n)=rootdatum(:gl,n);sl(n)=rootdatum(:sl,n);sp(n)=rootdatum(:sp,n)
  specs=[
    ("gl3-gl2-standard",[gl(3),gl(2)],[[1],[1]],[Int[],Int[]],"harishChandra"),
    ("sl2-sl2-borel",[sl(2),sl(2)],[Int[],Int[]],[Int[],Int[]],"harishChandra"),
    ("sl2-sl2-full",[sl(2),sl(2)],[[1],[1]],[Int[],Int[]],"harishChandra"),
    ("sp6-gl3-nonprincipal",[sp(6),gl(3)],[[1,2],[1]],[Int[],Int[]],"harishChandra"),
    ("spin7-sp4-standard",[rootdatum(:spin,7),sp(4)],[[1,2],[1]],[Int[],Int[]],"harishChandra"),
    ("so8-sl3-end",[rootdatum(:so,8),sl(3)],[[1,3,4],[1]],[Int[],Int[]],"harishChandra"),
    ("u3-gl2-standard",[rootdatum(:u,3),gl(2)],[Int[],[1]],[Int[],Int[]],"harishChandra"),
    ("so8minus-sp4-standard",[rootdatum("so-",8),sp(4)],[[1,2],[1]],[Int[],Int[]],"harishChandra"),
    ("sl2-sl2-anisotropic",[sl(2),sl(2)],[Int[],Int[]],[[1],[1]],"lusztig"),
    ("gl4-sp4-rational",[gl(4),sp(4)],[[1,3],Int[]],[[2,1,3,2],[1,2]],"lusztig"),
    ("sp6-gl4-nonprincipal",[sp(6),gl(4)],[[1,2],[1,3]],[[3,2,1,2,3],[2,1,3,2]],"lusztig"),
    ("so8-gl3-rational",[rootdatum(:so,8),gl(3)],[Int[],Int[]],[[1,3,4],[1,2]],"lusztig"),
    ("u3-gl2-rational",[rootdatum(:u,3),gl(2)],[Int[],Int[]],[[1,2,1],[1]],"lusztig"),
    ("so8minus-sp4-rational",[rootdatum("so-",8),sp(4)],[[1,2],Int[]],[[4,3,1,2,3,4],[1,2]],"lusztig")]
  push!(specs,("sl3-sl2-sp4-three-factors",[sl(3),sl(2),sp(4)],[[1],Int[],[1]],[Int[],Int[],Int[]],"harishChandra"))
  for orientation in 0:1
    WF=rootdatum("3D4");G=Group(WF)
    if orientation==1 WF=spets(G,Int.(WF.F)^2) end
    C=cartan(G);center=only(findall(i->count(!iszero,C[i,:])==4,1:4));arms=setdiff(collect(1:4),[center])
    roots=orientation==0 ? [center] : arms
    push!(specs,("triality-gl2-standard-"*string(orientation),[WF,gl(2)],[roots,[1]],[Int[],Int[]],"harishChandra"))
    twist=vcat(word(G,longest(G)),roots)
    push!(specs,("triality-gl2-rational-"*string(orientation),[WF,gl(2)],[roots,Int[]],[twist,[1]],"lusztig"))
  end
  append!(specs,[
    ("so4-sl2-standard",[rootdatum(:so,4),sl(2)],[[1],[1]],[Int[],Int[]],"harishChandra"),
    ("so4-sl2-full",[rootdatum(:so,4),sl(2)],[[1,2],[1]],[Int[],Int[]],"harishChandra"),
    ("so4-sl2-tori",[rootdatum(:so,4),sl(2)],[Int[],Int[]],[[2],[1]],"lusztig"),
    ("so4-sl2-rational",[rootdatum(:so,4),sl(2)],[[1],Int[]],[[2],[1]],"lusztig")])
  for family in ["pso-","spin-","so-"]
    tag=replace(family,"-"=>"")
    push!(specs,("d2-"*tag*"-sl2-standard",[rootdatum(family,4),sl(2)],[Int[],[1]],[Int[],Int[]],"harishChandra"))
    push!(specs,("d2-"*tag*"-sl2-full",[rootdatum(family,4),sl(2)],[[1,2],[1]],[Int[],Int[]],"harishChandra"))
    push!(specs,("d2-"*tag*"-sl2-tori",[rootdatum(family,4),sl(2)],[Int[],Int[]],[[1],[1]],"lusztig"))
    push!(specs,("d2-"*tag*"-sl2-rational",[rootdatum(family,4),sl(2)],[[1,2],Int[]],[Int[],[1]],"lusztig"))
  end
  if probe specs=specs[1:2] end
  for (name,inputs,I,words,kind) in specs
    record=product_levi_record(name,inputs,I,words,kind)
    if startswith(name,"d2-") record["mode"]="explicit" end
    println(io,"TSCHEVIE_PRODUCT_LEVI "*hc_a_json(record));flush(io);GC.gc()
  end
  if !probe
    for kind in ["harishChandra","lusztig"]
      words=kind=="harishChandra" ? [Int[],Int[]] : [[1],[1]]
      println(io,"TSCHEVIE_PRODUCT_LEVI "*hc_a_json(product_levi_record("sl2-sl2-sheared-"*kind,[sl(2),sl(2)],[Int[],Int[]],words,kind;sheared=true,reordered=true)));flush(io)
      println(io,"TSCHEVIE_PRODUCT_LEVI "*hc_a_json(product_levi_record("gl3-gl2-central-"*kind,[gl(3),gl(2)],[[1],[1]],[Int[],Int[]],kind;central=true)));flush(io)
    end
  end
end
if !isdefined(Main,:product_levi_definitions_only) || !product_levi_definitions_only product_levi_export() end
