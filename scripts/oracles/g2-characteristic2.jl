# Exact split characteristic-2 G2 oracle; generated output is not bundled.
using Chevie

g2p2_escape(s)=replace(replace(replace(s,"\\"=>"\\\\"),"\""=>"\\\""),"\n"=>"\\n")
g2p2_json(x::AbstractString)="\""*g2p2_escape(x)*"\""
g2p2_json(x::Integer)=string(x)
g2p2_json(x::AbstractVector)="["*join(g2p2_json.(x),",")*"]"
g2p2_json(x::AbstractMatrix)=g2p2_json([collect(row) for row in eachrow(x)])
g2p2_json(x::Dict)="{"*join([g2p2_json(string(k))*":"*g2p2_json(v) for (k,v) in x],",")*"}"
function g2p2_fraction(x)
  r=convert(Rational{BigInt},x)
  denominator(r)==1 ? string(numerator(r)) : string(numerator(r))*"/"*string(denominator(r))
end
g2p2_poly(x::Number)=Dict("coefficients"=>iszero(x) ? String[] : [g2p2_fraction(x)],"valuation"=>0)
g2p2_poly(x::Mvp)=g2p2_poly(Pol(x))
g2p2_poly(x::Pol)=iszero(x) ? g2p2_poly(0) : Dict("coefficients"=>g2p2_fraction.(coefficients(x)),"valuation"=>valuation(x))
g2p2_value(x::Mvp,q)=g2p2_fraction(scalar(x(q=BigInt(q))))
g2p2_value(x::Number,q)=g2p2_fraction(x)

# Apply the q == -1 mod 3 trace documented in MIT Chevie.jl src/Ucl.jl
# to the subregular S3 cuspidal row and its upstream Fourier contribution.
# The additional regular C2 row retains its generic normalization.
function g2p2_tables(uc,residue)
  g=GreenTable(uc;q=Mvp(:q),classes=true)
  u=UnipotentValues(uc;q=Mvp(:q),classes=true)
  x=XTable(uc;q=Mvp(:q),classes=true)
  if residue==2
    @assert length(uc.springerseries)==3
    @assert only(uc.springerseries[2][:locsys])==[4,1]
    row=only(g.indices[2])
    uw=UnipotentCharacters(uc.spets)
    character=only(charnumbers(uw.harishChandra[uc.springerseries[2][:hc]]))
    f=fourier(uw)
    for j in axes(g.scalar,2)
      g.scalar[row,j]=-g.scalar[row,j]
      for i in axes(u.scalar,1)
        u.scalar[i,j]-=2*f[character,i]*x.scalar[row,j]
      end
    end
  end
  g,u
end

function g2p2_cases()
  W=rootdatum(:G2)
  uc=UnipotentClasses(W,2)
  uw=UnipotentCharacters(W)
  fourierRows=map(enumerate(uc.springerseries)) do (i,ss)
    hc=i==1 ? 1 : ss[:hc]
    collect(charnumbers(uw.harishChandra[hc])).-1
  end
  for (residue,qs) in [(1,BigInt[4,16,64,256,1024,2^40]),(2,BigInt[2,8,32,128,512,2^41])]
    g,u=g2p2_tables(uc,residue)
    labels=map(g.classes) do (i,j)
      c=uc.classes[i]
      j==position_class(c.Au,one(c.Au)) ? c.name : c.name*"_("*conjugacy_classes(c.Au)[j].name*")"
    end
    common=Dict("characteristic"=>2,"qMod3"=>residue,
      "normalization"=>residue==1 ? "generic" : "documented negative subregular cuspidal Frobenius trace before Fourier transform",
      "geometricClasses"=>[Dict("name"=>c.name,"dimension"=>2*(nref(W)-c.dimBu),"dimBu"=>c.dimBu,"componentGroupOrder"=>length(c.Au)) for c in uc.classes],
      "classes"=>[c.-1 for c in g.classes],"columnNames"=>labels,
      "weylClassNames"=>CharTable(W).classnames,
      "springerSeries"=>[Dict("localSystems"=>[p.-1 for p in ss[:locsys]],"relativeRank"=>semisimplerank(ss[:relgroup])) for ss in uc.springerseries],
      "fourierRows"=>fourierRows)
    row=copy(common);row["fieldSize"]="symbolic"
    row["green"]=g2p2_poly.(g.scalar);row["unipotent"]=g2p2_poly.(u.scalar);row["classSizes"]=g2p2_poly.(g.cardClass)
    println("TSCHEVIE_G2_P2 "*g2p2_json(row));flush(stdout)
    for q in qs
      @assert mod(q,3)==residue
      row=copy(common);row["fieldSize"]=string(q)
      row["green"]=g2p2_value.(g.scalar,Ref(q));row["unipotent"]=g2p2_value.(u.scalar,Ref(q));row["classSizes"]=g2p2_value.(g.cardClass,Ref(q))
      @assert all(x->!occursin("/",x),vcat(vec(row["green"]),vec(row["unipotent"]),row["classSizes"]))
      println("TSCHEVIE_G2_P2 "*g2p2_json(row));flush(stdout)
    end
  end
end

if !isdefined(Main,:fixture_definitions_only) || !fixture_definitions_only
  g2p2_cases()
end