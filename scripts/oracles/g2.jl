# Fixed split G2 oracle; generated results remain temporary comparison artifacts.
using Chevie

g2_escape(s)=replace(replace(replace(s,"\\"=>"\\\\"),"\""=>"\\\""),"\n"=>"\\n")
g2_json(x::AbstractString)="\""*g2_escape(x)*"\""
g2_json(x::Integer)=string(x)
g2_json(x::AbstractVector)="["*join(g2_json.(x),",")*"]"
g2_json(x::AbstractMatrix)=g2_json([collect(row) for row in eachrow(x)])
g2_json(x::Dict)="{"*join([g2_json(string(k))*":"*g2_json(v) for (k,v) in x],",")*"}"
function g2_fraction(x)
  r=convert(Rational{BigInt},x)
  denominator(r)==1 ? string(numerator(r)) : string(numerator(r))*"/"*string(denominator(r))
end
g2_poly(x::Number)=Dict("coefficients"=>iszero(x) ? String[] : [g2_fraction(x)],"valuation"=>0)
g2_poly(x::Mvp)=g2_poly(Pol(x))
g2_poly(x::Pol)=iszero(x) ? g2_poly(0) : Dict("coefficients"=>g2_fraction.(coefficients(x)),"valuation"=>valuation(x))
g2_value(x::Mvp,q)=BigInt(scalar(x(q=BigInt(q))))
g2_value(x::Number,q)=BigInt(x)

# Ucl.jl documents the negative Frobenius trace on the cuspidal local
# system for q == -1 mod 3. Normalize that row before the upstream Fourier
# transform; raw UnipotentValues is only the generic q == 1 mod 3 table.
function g2_tables(uc,residue)
  g=GreenTable(uc;q=Mvp(:q),classes=true)
  u=UnipotentValues(uc;q=Mvp(:q),classes=true)
  if residue==2
    x=XTable(uc;q=Mvp(:q),classes=true)
    @assert length(uc.springerseries)==2 && length(uc.springerseries[2][:locsys])==1
    row=only(g.indices[2])
    f=fourier(UnipotentCharacters(uc.spets))
    hc=uc.springerseries[2][:hc]
    character=only(charnumbers(UnipotentCharacters(uc.spets).harishChandra[hc]))
    for j in axes(g.scalar,2)
      g.scalar[row,j]=-g.scalar[row,j]
      for i in axes(u.scalar,1)
        u.scalar[i,j]-=2*f[character,i]*x.scalar[row,j]
      end
    end
  end
  g,u
end

function g2_classnames(uc,classes)
  map(classes) do (i,j)
    c=uc.classes[i]
    j==position_class(c.Au,one(c.Au)) ? c.name : c.name*"_("*conjugacy_classes(c.Au)[j].name*")"
  end
end

function g2_cases()
  W=rootdatum(:G2)
  positive=[(0,BigInt[7,13,19,25,31,49,121,7^16]),(5,BigInt[25]),(7,BigInt[7,49]),(11,BigInt[121])]
  negative=[(0,BigInt[5,11,17,23,125,1331,5^21]),(5,BigInt[5,125]),(11,BigInt[11,1331]),(17,BigInt[17])]
  for (residue,fields) in [(1,positive),(2,negative)], (p,qs) in fields
    uc=UnipotentClasses(W,p)
    g,u=g2_tables(uc,residue)
    common=Dict("characteristic"=>p,"qMod3"=>residue,
      "normalization"=>residue==1 ? "generic" : "documented cuspidal Frobenius sign before Fourier transform",
      "geometricClasses"=>[Dict("name"=>c.name,"dimension"=>2*(nref(W)-c.dimBu),"dimBu"=>c.dimBu,"componentGroupOrder"=>length(c.Au)) for c in uc.classes],
      "classes"=>[c.-1 for c in g.classes],
      "columnNames"=>g2_classnames(uc,g.classes),
      "weylClassNames"=>classinfo(W).classnames)
    row=copy(common);row["fieldSize"]="symbolic"
    row["green"]=g2_poly.(g.scalar)
    row["unipotent"]=g2_poly.(u.scalar)
    row["classSizes"]=g2_poly.(g.cardClass)
    println("TSCHEVIE_G2 "*g2_json(row));flush(stdout)
    for q in qs
      @assert mod(q,3)==residue
      row=copy(common);row["fieldSize"]=string(q)
      row["green"]=string.(g2_value.(g.scalar,Ref(q)))
      row["unipotent"]=string.(g2_value.(u.scalar,Ref(q)))
      row["classSizes"]=string.(g2_value.(g.cardClass,Ref(q)))
      println("TSCHEVIE_G2 "*g2_json(row));flush(stdout)
    end
  end
end

if !isdefined(Main,:fixture_definitions_only) || !fixture_definitions_only
  g2_cases()
end