// Conjugacy representatives, orbit lengths and (degree,b) labels from
// Chevie.jl tbl/weyle7.jl, Meinolf Geck and Jean Michel.
// © 1994–2001 The Chevie Team, © 2025 Jean Michel and contributors.
// See LICENSES/Chevie.jl.txt. The trace and Green matrices are computed.
export const degrees = [
  1, 1, 7, 7, 15, 15, 21, 21, 21, 21, 27, 27, 35, 35, 35, 35, 56, 56, 70, 70, 84, 84, 105, 105, 105,
  105, 105, 105, 120, 120, 168, 168, 189, 189, 189, 189, 189, 189, 210, 210, 210, 210, 216, 216,
  280, 280, 280, 280, 315, 315, 336, 336, 378, 378, 405, 405, 420, 420, 512, 512,
] as const;
export const firstDegrees = [
  0, 63, 46, 1, 28, 7, 6, 33, 36, 3, 2, 37, 22, 13, 4, 31, 30, 3, 18, 9, 12, 15, 26, 5, 6, 21, 12,
  15, 4, 25, 6, 21, 10, 17, 22, 5, 20, 7, 6, 21, 10, 13, 16, 9, 18, 9, 8, 17, 16, 7, 14, 11, 14, 9,
  8, 15, 10, 13, 12, 11,
] as const;
