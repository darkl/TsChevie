# Exact order-two D rational-Levi oracles from MIT Chevie.jl Lusztig.jl,
# Uch.jl, Cosets.jl, Symbols.jl and tbl/weyld.jl / tbl/weyl2d.jl.
# (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only; ordinary tests consume committed exact coefficients.
td_hc_definitions_only=true
include(joinpath(@__DIR__,"harish-chandra-twisted-d.jl"))
d_lusztig_definitions_only=true
include(joinpath(@__DIR__,"lusztig-d.jl"))

function td_lusztig_image(G,chain,action)
  R=simpleroots(G);n=length(chain)
  natural=[R[chain[1],:]-R[chain[2],:],R[chain[1],:]+R[chain[2],:]]
  for i in 3:n push!(natural,last(natural)+2R[chain[i],:]) end
  map(natural) do row
    result=vec(transpose(row)*action)
    only([epsilon*j for j in 1:n for epsilon in [-1,1] if result==epsilon*natural[j]])
  end
end

function td_lusztig_frame(G,WF,I)
  chain=td_hc_chain(G,WF);b=0;fork=0
  if all(i->i in I,chain[1:2])
    b=2
    while b<length(chain) && chain[b+1] in I b+=1 end
  end
  if b==0
    first=chain[1]
    if chain[2] in I first=chain[2];fork=1 end
    sizes,roots=hc_a_blocks(vcat([first],chain[3:end]),I)
  elseif b==length(chain)
    sizes=Int[];roots=Vector{Int}[]
  else
    sizes,roots=hc_a_blocks(chain[b+2:end],I)
  end
  chain,b,sort(chain[1:b]),sizes,roots,fork
end

function td_lusztig_record(family,n,selected,image;variant="standard",orientation=0,permutation=nothing,within=false,torusindex=0)
  WF=td_character_group(family,n,variant,orientation);G=Group(WF)
  all(isinteger,WF.F) || error("Frobenius does not preserve the integral input lattice")
  chain=td_hc_chain(G,WF);I=chain[selected.+1]
  word=chain[d_lusztig_word(image).+1]
  if torusindex>0 word=classinfo(WF).classwords[torusindex] end
  if within && !isempty(I) pushfirst!(word,first(I)) end
  if permutation!==nothing
    G=rootdatum(simpleroots(G)[permutation,:],simplecoroots(G)[permutation,:])
    WF=spets(G,Int.(WF.F));I=invperm(permutation)[I];word=invperm(permutation)[word]
  end
  I=sort(I);chain,b,classical,sizes,roots,fork=td_lusztig_frame(G,WF,I)
  L=subspets(WF,I,G(word...));q=Pol([big(0),big(1)])
  actualImage=td_lusztig_image(G,chain,L.F);factorImage=copy(actualImage)
  if b==0 && fork==0
    factorImage=[(i==1 ? -1 : 1)*sign(x)*(abs(x)==1 ? -1 : 1)*abs(x) for (i,x) in enumerate(actualImage)]
  end
  factors=bc_lusztig_factors(factorImage,b,sizes)
  models=Union{CoxeterGroup,Spets}[];powers=Int[];supports=Vector{Int}[]
  classicalTwisted=false
  if b>0
    M=rootdatum(Matrix{Int}(LinearAlgebra.I,b,b),cartan(G)[classical,classical])
    images=simpleroots(G)[classical,:]*L.F
    action=[only(findall(j->images[i,:]==simpleroots(G)[classical[j],:],1:b)) for i in 1:b]
    classicalTwisted=action!=collect(1:b)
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
  catalogs=[triality_hc_catalog(M,q^powers[i]) for (i,M) in enumerate(models)]
  components=[reduce(vcat,[inclusion(Group(L),G,t.indices) for t in orbit.orbit]) for orbit in refltype(L)]
  positions=[[j for (j,r) in enumerate(components) if issubset(Set(r),Set(s))] for s in supports]
  uL=UnipotentCharacters(L);uG=UnipotentCharacters(WF)
  parameters=[[isempty(supports[k]) ? Dict("kind"=>"partition","parts"=>[1]) : d_hc_parameter_tuple(uL.charSymbols[i][positions[k]]) for k in eachindex(supports)] for i in eachindex(charnames(uL))]
  # Split D4 sources can choose a different native fork. Transport symbols
  # before using the canonical model's character records, preserving both pairs.
  if b>=4 && !classicalTwisted
    M=Group(models[1]);j=only(positions[1]);nativeLocal=Int.(indexin(components[j],classical))
    sourceAction=d_hc_frame_action(M,nativeLocal,only(d_hc_public_frames(M)))
    inverseAction=invperm(sourceAction)
    for tuple in parameters
      index=only(findall(c->c["parameter"]==tuple[1],catalogs[1]))
      tuple[1]=catalogs[1][inverseAction[index]]["parameter"]
    end
  end
  position(tuple,k)=only(findall(c->c["parameter"]==tuple[k],catalogs[k]))
  source=[prod(degrees(UnipotentCharacters(models[k]),q^powers[k])[position(tuple,k)] for k in eachindex(models)) for tuple in parameters]
  fake=[prod(fakedegrees(UnipotentCharacters(models[k]),q^powers[k])[position(tuple,k)] for k in eachindex(models)) for tuple in parameters]
  source==degrees(uL,q) || error("Whole-Levi generic degrees differ")
  fake==fakedegrees(uL,q) || error("Whole-Levi fake degrees differ")
  table=lusztig_induction_table(L,WF);native=BigInt.(table.scalar);induction=permutedims(native)
  pg=generic_order(WF,q);pg*=q^(-valuation(pg));pl=generic_order(L,q);pl*=q^(-valuation(pl))
  index,remainder=divrem(pg,pl);iszero(remainder) || error("Nonpolynomial degree index")
  index*=Int(generic_sign(WF)*generic_sign(L))
  induced=[sum(induction[i,j]*degrees(uG,q)[j] for j in axes(induction,2)) for i in axes(induction,1)]
  induced==source.*index || error("Exact generic-degree recomposition differs")
  for j in unique([1,size(induction,1)])
    lusztig_induce(WF,unichar(L,j)).v==native[:,j] || error("Native induction wrapper differs")
  end
  Dict("family"=>family,"parameters"=>[n],"variant"=>variant,"orientation"=>orientation,"within"=>within,"torusIndex"=>torusindex-1,
    "permutation"=>permutation===nothing ? nothing : permutation.-1,"rank"=>rank(G),
    "simpleRoots"=>Int.(simpleroots(G)),"simpleCoroots"=>Int.(simplecoroots(G)),"F"=>Int.(WF.F),
    "leviSimpleRoots"=>I.-1,"twistWord"=>word.-1,"chain"=>chain.-1,"signedImage"=>actualImage,
    "classicalRank"=>b,"classicalRoots"=>classical.-1,"classicalTwisted"=>classicalTwisted,
    "blockSizes"=>sizes,"blockRoots"=>[r.-1 for r in roots],"factors"=>factors,"modelPowers"=>powers,
    "leviRoots"=>Int.(simpleroots(G)[I,:]),"leviCoroots"=>Int.(simplecoroots(G)[I,:]),"leviFrobenius"=>Int.(L.F),
    "factorCharacters"=>catalogs,"leviParameters"=>parameters,"nativeLeviNames"=>charnames(uL),
    "groupCharacters"=>triality_hc_catalog(WF,q),"groupHCSeries"=>unitary_character_series.(uG.harishChandra),
    "leviDegrees"=>fixture_polynomial.(source),"leviFakeDegrees"=>fixture_polynomial.(fake),
    "inducedDegrees"=>fixture_polynomial.(induced),"degreeIndex"=>fixture_polynomial(index),
    "induction"=>fixture_polynomial.(induction),"restriction"=>fixture_polynomial.(native),
    "comparisonScalars"=>string.(get(table.prop,:scalars,ones(Int,length(table.pieces)))))
end

function td_lusztig_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Reference pin differs")
  paths=["Lusztig.jl","Uch.jl","Cosets.jl","Chars.jl","Symbols.jl","tbl/weyld.jl","tbl/weyl2d.jl","tbl/weyl2a.jl"]
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in paths]
  println(io,"TSCHEVIE_LUSZTIG_TWISTED_D_SOURCE "*hc_a_json(Dict("revision"=>revision,"schema"=>"chevie-lusztig-twisted-d-v1","sourceFiles"=>files)));flush(io)
  emit(args...;kwargs...)=begin
    println(io,"TSCHEVIE_LUSZTIG_TWISTED_D "*hc_a_json(td_lusztig_record(args...;kwargs...)));flush(io);GC.gc()
  end
  for family in ["so-","spin-"]
    WF=td_character_group(family,8,"standard",0)
    for i in eachindex(classinfo(WF).classwords) emit(family,8,Int[],collect(1:4);torusindex=i) end
    emit(family,8,[0,1],[-1,2,-3,4])
    emit(family,8,[0,1,2],[-1,2,3,-4])
    emit(family,8,[2],[-1,-2,-3,-4])
    emit(family,8,[0,1,3],[1,2,-4,-3])
    emit(family,8,collect(0:3),collect(1:4))
    emit(family,12,[0,1,3,5],[1,2,5,6,3,4])
    emit(family,12,[0,1,3,5],[1,2,5,6,-3,-4])
    emit(family,12,collect(0:3),[-1,2,3,4,6,-5])
    emit(family,12,[0,1,2,3,5],[1,2,3,4,-6,-5])
    emit(family,10,[0,2,3,4],[1,-2,-3,-4,-5])
    emit(family,14,collect(0:4),[-1,2,3,4,5,7,-6])
    emit(family,16,[0,1,2,3,4,6,7],[-1,2,3,4,5,-8,-7,-6])
    for (selected,image) in [([0,1,3,5],[1,2,5,6,-3,-4]),(collect(0:3),[-1,2,3,4,6,-5])]
      emit(family,12,selected,image;permutation=[3,6,2,5,1,4])
    end
  end
  for family in ["pso-","cso-","gpin-","gspin-","spin-torus-"]
    for i in [1,9] emit(family,8,Int[],collect(1:4);torusindex=i) end
    emit(family,8,[0,1],[-1,2,-3,4])
    emit(family,8,[2],[-1,-2,-3,-4])
    emit(family,12,collect(0:3),[-1,2,3,4,6,-5])
  end
  emit("spin-",18,[0,1,2,3,5,6,7,8],[-1,2,3,4,-9,-8,-7,-6,-5])
  for family in ["pso-","spin-"], variant in ["swap03","swap13"]
    emit(family,8,[0,1],[-1,2,-3,4];variant)
    emit(family,8,[2],[-1,-2,-3,-4];variant)
    emit(family,8,Int[],collect(1:4);variant,torusindex=4)
  end
  for orientation in 0:1
    emit("halfspin-",8,[0,1],[-1,2,-3,4];variant="preserving",orientation)
    emit("halfspin-",8,[2],[-1,-2,-3,-4];variant="preserving",orientation)
    emit("halfspin-",8,Int[],collect(1:4);variant="preserving",orientation,torusindex=4)
  end
  for family in ["so-","spin-"]
    emit(family,12,collect(0:3),[-1,2,3,4,6,-5];within=true)
  end
end

if !isdefined(Main,:td_lusztig_definitions_only) || !td_lusztig_definitions_only
  td_lusztig_export()
end
