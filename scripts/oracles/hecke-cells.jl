# Exact C-prime generator actions and cell preorders from MIT Chevie.jl.
# Original basis work: Andrew Mathas; unequal parameters: F. Digne and J. Michel.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only. Ordinary tests use committed exact coefficients.
hecke_standard_definitions_only=true
include(joinpath(@__DIR__,"hecke-standard-basis.jl"))

function cells_preorder(actions,n)
  relation=[i==j for i in 1:n,j in 1:n]
  # A coefficient of C'_x in C'_s C'_y gives x <=_L y.
  # Rows are lower elements, columns upper elements; retain exact nonzero support.
  for y in 1:n, action in actions[y], (x,coefficient) in action
    isempty(coefficient)&&error("Zero action coefficient must be omitted")
    relation[x+1,y]=true
  end
  for k in 1:n, j in 1:n, i in 1:n
    relation[i,j]|=relation[i,k]&&relation[k,j]
  end
  [collect(row) for row in eachrow(relation)]
end

function cells_partition(relation)
  remaining=Set(1:length(relation));result=Vector{Int}[]
  while !isempty(remaining)
    x=minimum(remaining)
    cell=sort!([y-1 for y in remaining if relation[x][y]&&relation[y][x]])
    setdiff!(remaining,cell.+1);push!(result,cell)
  end
  result
end

function cells_record(name,family,rank,weights)
  W=coxgroup(family,rank);v=Mvp(:v)*big(1)
  H=hecke(W,[[v^(2*a),-one(v)] for a in weights];rootpara=[v^a for a in weights])
  T=Tbasis(H);Cp=Cpbasis(H)
  elm=collect(elements(W));positions=Dict(w=>i-1 for (i,w) in enumerate(elm));n=length(elm)
  encode(h)=sort!([Any[positions[w],hecke_poly(c,["v"])] for (w,c) in h];by=first)
  cp=[T(Cp(w)) for w in elm];simple=[T(Cp(W(s))) for s in 1:rank]
  left=[[encode(Cp(simple[s]*cp[y])) for s in 1:rank] for y in 1:n]
  right=[[encode(Cp(cp[y]*simple[s])) for s in 1:rank] for y in 1:n]
  lp=cells_preorder(left,n);rp=cells_preorder(right,n)
  tp=cells_preorder([vcat(left[y],right[y]) for y in 1:n],n)
  lc=cells_partition(lp);rc=cells_partition(rp);tc=cells_partition(tp)
  native=Vector{Int}[]
  if all(==(first(weights)),weights)
    native=sort!([sort!([positions[w] for w in elements(c)]) for c in left_cells(W)];by=first)
    native==lc||error("Equal-parameter multiplication differs from native left_cells")
  end
  inverses=[positions[inv(w)] for w in elm]
  for i in 1:n,j in 1:n
    lp[i][j]==rp[inverses[i]+1][inverses[j]+1]||error("Native inversion symmetry differs")
  end
  Dict("name"=>name,"family"=>string(family),"rank"=>rank,"weights"=>weights,"variable"=>"v","mode"=>"standard",
    "cartan"=>[Int.(collect(row)) for row in eachrow(cartan(W))],"parameters"=>[hecke_poly.(p,Ref(["v"])) for p in H.para],
    "basisWords"=>[word(W,w).-1 for w in elm],"inverseIndices"=>inverses,"leftActions"=>left,"rightActions"=>right,
    "leftCells"=>lc,"rightCells"=>rc,"twoSidedCells"=>tc,"leftPreorder"=>lp,"rightPreorder"=>rp,"twoSidedPreorder"=>tp,
    "nativeLeftCells"=>native)
end

function cells_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10"||error("Reference pin differs")
  files=["KL.jl","HeckeAlgebras.jl","tbl/weyla.jl","tbl/weylg2.jl"]
  println(io,"TSCHEVIE_CELLS_SOURCE "*hecke_json(Dict("revision"=>revision,
    "sourceFiles"=>[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in files],
    "coefficientDependency"=>Dict("project"=>"PuiseuxPolynomials","version"=>string(Base.pkgversion(parentmodule(Mvp))),"sha256"=>bytes2hex(sha256(read(pathof(parentmodule(Mvp)))))))));flush(io)
  specs=[("A1-equal",:A,1,[1]),("A2-equal",:A,2,[1,1]),("A3-equal",:A,3,[1,1,1]),
    ("B2-equal",:B,2,[1,1]),("B2-one-two",:B,2,[1,2]),("B2-two-one",:B,2,[2,1]),("B2-one-three",:B,2,[1,3]),
    ("G2-equal",:G,2,[1,1]),("G2-one-two",:G,2,[1,2]),("G2-two-one",:G,2,[2,1]),("G2-one-three",:G,2,[1,3]),("G2-three-one",:G,2,[3,1]),
    ("B3-equal",:B,3,[1,1,1]),("B3-one-two",:B,3,[1,2,2]),("B3-two-one",:B,3,[2,1,1])]
  for spec in specs
    println(io,"TSCHEVIE_CELLS "*hecke_json(cells_record(spec...)));flush(io);GC.gc()
  end
end
if !isdefined(Main,:hecke_cells_definitions_only)||!hecke_cells_definitions_only cells_export() end
