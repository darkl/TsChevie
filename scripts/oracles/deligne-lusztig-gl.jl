# Exact full-class R_T^GL_n(1) descent oracles from MIT Chevie.jl.
# Jean Michel & Goetz Pfeiffer (C) 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Character formula: Deligne--Lusztig (1976), Theorem 4.2.
# Independent construction: Lusztig restriction to a rational semisimple
# centralizer, followed by its unipotent character values. No torus-allocation
# formula is used by this exporter. Routine tests read the committed output.
lusztig_a_definitions_only=true
include(joinpath(@__DIR__,"lusztig-a.jl"))

function dl_gl_poly(x)
  p=x isa Pol ? x : Pol(x)
  [Any[2*(i-1+valuation(p)),[fixture_fraction(c)]] for (i,c) in enumerate(coefficients(p)) if !iszero(c)]
end
function dl_gl_word(parts)
  word=Int[];offset=0
  for n in parts
    append!(word,offset.+collect(1:n-1));offset+=n
  end
  word
end
function dl_gl_types(n)
  entries=[(d,Int.(p)) for d in 1:n for m in 1:div(n,d) for p in reverse(partitions(m))]
  result=Vector{Tuple{Int,Vector{Int}}}[]
  function visit(left,start,prefix)
    if left==0 push!(result,copy(prefix));return end
    for i in start:length(entries)
      d,p=entries[i];weight=d*sum(p)
      if weight<=left visit(left-weight,i,vcat(prefix,[(d,p)])) end
    end
  end
  visit(n,1,Tuple{Int,Vector{Int}}[]);result
end
function dl_gl_mobius(n)
  result=1;p=2
  while p*p<=n
    if n%p==0
      n=div(n,p);result=-result
      if n%p==0 return 0 end
    end
    p+=1
  end
  n>1 ? -result : result
end
function dl_gl_multiplicity(parameter,q)
  answer=Pol(big(1))
  for d in unique(first.(parameter))
    N=sum(big(dl_gl_mobius(k))*q^div(d,k) for k in divisors(d))//d
    if d==1 N-=1 end
    parts=[p for (e,p) in parameter if e==d];r=length(parts)
    numerator=prod(N-j for j in 0:r-1)
    denominator=prod(factorial(big(count(==(p),parts))) for p in unique(parts))
    answer*=numerator//denominator
  end
  answer
end
const DL_GL_FACTORS=Dict{Tuple{Int,Int},Any}()
function dl_gl_factor(m,d,q)
  get!(DL_GL_FACTORS,(m,d)) do
    H=rootdatum(:gl,m);u=UnipotentCharacters(H);params=hc_a_characters(H,q)[1:end]
    if m==1 return (params=[[1]],classes=[[1]],values=reshape([Pol(big(1))],1,1),centralizers=[q^d-1]) end
    uc=UnipotentClasses(H);table=UnipotentValues(uc;q=Mvp(:q)^d,classes=true)
    classes=[Int.(c.parameter) for c in uc.classes]
    order=generic_order(H,q^d)
    centralizers=[begin v,r=divrem(order,Pol(c));iszero(r)||error("Centralizer division");v end for c in table.cardClass]
    (params=[c["parts"] for c in params],classes,values=Pol.(table.scalar),centralizers)
  end
end
function dl_gl_class(W,parameter,dl,q)
  n=rank(W);I=Int[];image=collect(1:n);supports=Vector{Int}[];offset=0
  for (d,mu) in parameter
    m=sum(mu);roots=Int[]
    for k in 0:d-1
      block=offset+k*m
      append!(roots,block.+collect(1:m-1))
      for j in 1:m image[block+j]=offset+mod(k+1,d)*m+j end
    end
    append!(I,roots);push!(supports,roots);offset+=d*m
  end
  word=lusztig_a_word(image);L=subspets(W,I,W(word...));uL=UnipotentCharacters(L)
  orbitSupports=[reduce(vcat,[inclusion(Group(L),W,t.indices) for t in orbit.orbit]) for orbit in refltype(L)]
  positions=[isempty(roots) ? 0 : only(findall(s->Set(s)==Set(roots),orbitSupports)) for roots in supports]
  factors=[dl_gl_factor(sum(mu),d,q) for (d,mu) in parameter]
  values=map(eachindex(charnames(uL))) do i
    prod(begin
      parts=positions[b]==0 ? [1] : Int.(partβ(only(uL.charSymbols[i][positions[b]].S)))
      r=only(findall(==(parts),factors[b].params));c=only(findall(==(parameter[b][2]),factors[b].classes))
      factors[b].values[r,c]
    end for b in eachindex(parameter))
  end
  restriction=dl*lusztig_induction_table(L,W).scalar
  result=restriction*values
  centralizer=prod(factors[b].centralizers[only(findall(==(parameter[b][2]),factors[b].classes))] for b in eachindex(parameter))
  size,remainder=divrem(generic_order(W,q),centralizer);iszero(remainder)||error("Class-size division")
  Dict("parameter"=>[Dict("degree"=>d,"partition"=>p) for (d,p) in parameter],
    "leviSimpleRoots"=>I.-1,"twistWord"=>word.-1,"leviFrobenius"=>Int.(L.F),
    "restriction"=>BigInt.(restriction),"centralizerValues"=>dl_gl_poly.(values),
    "values"=>dl_gl_poly.(result),"centralizer"=>dl_gl_poly(centralizer),"classSize"=>dl_gl_poly(size),
    "multiplicity"=>dl_gl_poly(dl_gl_multiplicity(parameter,q)))
end
function dl_gl_export(io=stdout;probe=false)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10"||error("Reference pin differs")
  paths=["Lusztig.jl","Uch.jl","Ucl.jl","Cosets.jl","tbl/weyla.jl"]
  println(io,"TSCHEVIE_DL_GL_SOURCE "*hc_a_json(Dict("revision"=>revision,"sourceFiles"=>[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in paths])));flush(io)
  for n in (probe ? [2,3] : [1,2,3,4,5,6,8])
    W=rootdatum(:gl,n);q=Pol([big(0),big(1)]);parts=[c["parts"] for c in hc_a_characters(W,q)]
    words=dl_gl_word.(parts);dl=reduce(vcat,[permutedims(BigInt.(dlchar(W,w).v)) for w in words])
    parameters=dl_gl_types(n)
    if n==6 parameters=[[(2,[2,1])],[(1,[2,1]),(3,[1])],[(1,[2]),(2,[1,1])],[(2,[1]),(2,[1]),(2,[1])]] end
    if n==8 parameters=[[(2,[2,1]),(1,[1,1])],[(4,[2])],[(1,[2,1]),(1,[2]),(3,[1])]] end
    record=Dict("dimension"=>n,"completeTypes"=>n<=5,"torusPartitions"=>parts,"torusWords"=>[w.-1 for w in words],
      "decomposition"=>dl,"characterPartitions"=>parts,"characterNames"=>charnames(UnipotentCharacters(W)),"degrees"=>dl_gl_poly.(dl*degrees(UnipotentCharacters(W),q)),
      "groupOrder"=>dl_gl_poly(generic_order(W,q)),"classes"=>[dl_gl_class(W,p,dl,q) for p in parameters])
    println(io,"TSCHEVIE_DL_GL "*hc_a_json(record));flush(io);GC.gc()
  end
end
if !isdefined(Main,:dl_gl_definitions_only)||!dl_gl_definitions_only dl_gl_export() end
