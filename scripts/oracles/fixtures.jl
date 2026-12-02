# Explicit fixture generation only. Ordinary tests never run Julia.
include(joinpath(@__DIR__, "canonical.jl"))
fixture_revision=readchomp(`git -C $(dirname(dirname(pathof(Chevie)))) rev-parse HEAD`)
if fixture_revision!="00aacd4d90da277a3ea1567802c254d94c052cc9" error("Unexpected Chevie.jl revision") end
println("TSCHEVIE_FIXTURE_SOURCE {\"revision\":\""*fixture_revision*"\",\"schema\":\"chevie-exact-laurent-v1\"}");flush(stdout)
fixture_definitions_only=true
try
  for (file,poly,cases) in [
    ("green.jl",:green_poly,:green_cases),
    ("type-a-family.jl",:af_poly,:af_cases),
    ("classical-bc.jl",:bc_poly,:bc_cases),
    ("classical-d.jl",:d_poly,:d_cases),
    ("g2.jl",:g2_poly,:g2_cases),
    ("g2-characteristic2.jl",:g2p2_poly,:g2p2_cases),
    ("g2-characteristic3.jl",:g2p3_poly,:g2p3_cases)]
    include(joinpath(@__DIR__,file))
    @eval $poly(x::Number)=fixture_polynomial(x)
    @eval $poly(x::Mvp)=fixture_polynomial(x)
    @eval $poly(x::Pol)=fixture_polynomial(x)
    getfield(Main,cases)()
  end
finally
  global fixture_definitions_only=false
end
