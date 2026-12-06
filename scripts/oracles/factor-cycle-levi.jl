# Exact factor-orbit Levi oracles from MIT Chevie.jl Lusztig.jl, Uch.jl and Cosets.jl.
# Jean Michel & Goetz Pfeiffer (C) 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation: whole rational groups and return-factor maps are independent checks.
product_levi_definitions_only=true
include(joinpath(@__DIR__,"product-levi.jl"))

function cycle_levi_group(H,d;flip=false,inverse=false,extra=false)
  r=rank(H);groups=fill(H,d)
  if extra push!(groups,rootdatum(:sl,2)) end
  G=product_levi_direct(groups);F=zeros(Int,rank(G),rank(G))
  for k in 0:d-1
    action=Matrix{Int}(LinearAlgebra.I,r,r)
    if flip && k==d-1 action=reverse(action;dims=2) end
    F[k*r.+(1:r),mod(k+1,d)*r.+(1:r)]=action
  end
  if extra F[end,end]=1 end
  if inverse F=Int.(inv(F//1)) end
  spets(G,F)
end
function cycle_levi_forward(W)
  R=Int.(simpleroots(Group(W)));images=R*Int.(W.F)
  [only(findall(j->images[i,:]==R[j,:],axes(R,1))) for i in axes(R,1)]
end
function cycle_levi_power(p,d)
  [Any[d*t[1],t[2],t[3]] for t in p]
end
function cycle_levi_record(name,H,d,I,word,kind,q;flip=false,inverse=false,extra=false,frame="native")
  W=cycle_levi_group(H,d;flip,inverse,extra);G=Group(W);r=rank(H);s=semisimplerank(H)
  forward=cycle_levi_forward(W);backward=invperm(forward)
  returnword=Int[]
  for k in 0:d-1,j in word
    root=j
    for step in 1:k root=backward[root] end
    if root<=s push!(returnword,root) end
  end
  R=Int.(W.F)^d
  representative=spets(H,R[1:r,1:r])
  reference=product_levi_map(representative,filter(<=(s),I),returnword,kind)
  orbit=Dict("extensionDegree"=>d,"rootCycle"=>[collect(k*s:k*s+s-1) for k in 0:d-1],
    "returnWord"=>returnword.-1,"returnFrobenius"=>R[1:r,1:r],"reference"=>reference)
  orbits=[orbit]
  if extra
    fixed=product_levi_map(rootdatum(:sl,2),[i-d*s for i in I if i>d*s],[i-d*s for i in word if i>d*s],kind)
    push!(orbits,Dict("extensionDegree"=>1,"rootCycle"=>[[d*s]],"returnWord"=>[i-d*s-1 for i in word if i>d*s],
      "returnFrobenius"=>ones(Int,1,1),"reference"=>fixed))
  end
  if frame!="native"
    B=Matrix{Int}(LinearAlgebra.I,rank(G),rank(G));B[1,end]=1
    Binverse=Int.(inv(B//1));F=B*Int.(W.F)*Binverse
    permutation=reverse(collect(1:semisimplerank(G)));back=invperm(permutation)
    G=rootdatum(Int.(simpleroots(G)*Binverse)[permutation,:],Int.(simplecoroots(G)*transpose(B))[permutation,:])
    W=spets(G,F);I=back[I];word=back[word]
    for o in orbits o["rootCycle"]=[[back[i+1]-1 for i in roots] for roots in o["rootCycle"]] end
  end
  record=product_levi_map(W,I,word,kind)
  function tensor_order(key)
    tuples=[Int[]]
    for o in orbits tuples=[vcat(a,[i]) for a in tuples for i in eachindex(o["reference"][key])] end
    parameters=[reduce(vcat,[orbits[k]["reference"][key][i]["parameterTuple"] for (k,i) in enumerate(a)]) for a in tuples]
    native=[c["parameterTuple"] for c in record[key]]
    order=[only(findall(==(p),native)) for p in parameters]
    length(unique(order))==length(native) || error("Nonbijective orbit character axes")
    for (tuple,j) in zip(tuples,order)
      expected=orbits[1]["reference"][key][tuple[1]]
      if length(orbits)==1
        for field in ["degree","fakeDegree"]
          record[key][j][field]==cycle_levi_power(expected[field],d) || error("Return-factor polynomial differs")
        end
        record[key][j]["a"]==d*expected["a"] && record[key][j]["A"]==d*expected["A"] || error("Return-factor a/A differ")
        record[key][j]["frobeniusEigenvalue"]==expected["frobeniusEigenvalue"] || error("Return-factor phase differs")
      end
    end
    tuples,order
  end
  rows,roworder=tensor_order("sourceCharacters");columns,columnorder=tensor_order("targetCharacters")
  integer(p)=isempty(p) ? big(0) : parse(BigInt,only(p)[2])
  for (i,a) in enumerate(rows),(j,b) in enumerate(columns)
    expected=prod(integer(orbits[k]["reference"]["verifiedInduction"][a[k],b[k]]) for k in eachindex(orbits))
    integer(record["verifiedInduction"][roworder[i],columnorder[j]])==expected || error("Native whole map differs from orbit reduction")
  end
  u=UnipotentCharacters(W)
  merge(record,Dict("name"=>name,"kind"=>kind,"fieldSize"=>q,"frame"=>frame,"orbitData"=>orbits,
    "sourceOrbitOrder"=>roworder.-1,"targetOrbitOrder"=>columnorder.-1,
    "targetDegreesAtField"=>fixture_fraction.(degrees(u,big(q)))))
end
function cycle_levi_specs()
  specs=[]
  function add(prefix,H,d,q;flip=false,inverse=false,extra=false)
    s=semisimplerank(H);allroots=collect(1:d*s+Int(extra));r=rank(H)
    push!(specs,(name=prefix*"-borel",H,d,I=Int[],word=Int[],kind="harishChandra",q,flip,inverse,extra,frame="native"))
    push!(specs,(name=prefix*"-full",H,d,I=allroots,word=Int[],kind="harishChandra",q,flip,inverse,extra,frame="native"))
    push!(specs,(name=prefix*"-torus",H,d,I=Int[],word=[1],kind="lusztig",q,flip,inverse,extra,frame="native"))
    if s==2 && !flip && !extra
      push!(specs,(name=prefix*"-line",H,d,I=[1,s+1],word=Int[],kind="harishChandra",q,flip,inverse,extra,frame="native"))
      push!(specs,(name=prefix*"-coxeter",H,d,I=Int[],word=[1,s+2],kind="lusztig",q,flip,inverse,extra,frame="native"))
    end
    if s==2 && flip
      selected=inverse ? [1,4] : [1,3]
      push!(specs,(name=prefix*"-rational-line",H,d,I=selected,word=[3,4,3],kind="lusztig",q,flip,inverse,extra,frame="native"))
      push!(specs,(name=prefix*"-transported-torus",H,d,I=Int[],word=[1,3],kind="lusztig",q,flip,inverse,extra,frame="native"))
    end
  end
  add("sl2-pair",rootdatum(:sl,2),2,3)
  add("sl3-pair",rootdatum(:sl,3),2,2)
  add("sl3-return-flip",rootdatum(:sl,3),2,2;flip=true)
  add("sl3-inverse-flip",rootdatum(:sl,3),2,2;flip=true,inverse=true)
  add("sl2-pair-sl2",rootdatum(:sl,2),2,3;extra=true)
  add("sl2-triple",rootdatum(:sl,2),3,3)
  add("sp4-pair",rootdatum(:sp,4),2,3)
  add("so4-pair",rootdatum(:so,4),2,3)
  add("sl3-pair-sl2",rootdatum(:sl,3),2,2;extra=true)
  for key in ["sl3-pair-line","sl3-return-flip-rational-line"]
    spec=only(filter(x->x.name==key,specs));push!(specs,merge(spec,(name=key*"-transported",frame="transported")))
  end
  specs
end
function cycle_levi_export(io=stdout;probe=false)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Reference pin differs")
  paths=["Lusztig.jl","Uch.jl","Cosets.jl","Chars.jl","tbl/weyla.jl","tbl/weyl2a.jl","tbl/weylbc.jl","tbl/weyld.jl"]
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in paths]
  println(io,"TSCHEVIE_FACTOR_CYCLE_LEVI_SOURCE "*hc_a_json(Dict("revision"=>revision,"schema"=>"chevie-factor-cycle-levi-v1","sourceFiles"=>files)));flush(io)
  specs=cycle_levi_specs()
  if probe specs=specs[1:3] end
  for spec in specs
    record=cycle_levi_record(spec.name,spec.H,spec.d,spec.I,spec.word,spec.kind,spec.q;flip=spec.flip,inverse=spec.inverse,extra=spec.extra,frame=spec.frame)
    # Keep the numeric order index supplemental to the exact generic polynomial.
    Q=Pol([big(0),big(1)]);p=sum(parse(Rational{BigInt},t[2])*Q^t[1] for t in record["degreeIndex"])
    record["degreeIndexAtField"]=fixture_fraction(p(spec.q))
    println(io,"TSCHEVIE_FACTOR_CYCLE_LEVI "*hc_a_json(record));flush(io);GC.gc()
  end
end
if !isdefined(Main,:cycle_levi_definitions_only) || !cycle_levi_definitions_only cycle_levi_export() end
