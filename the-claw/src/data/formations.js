// Where each piece stands on the War Table. Every formation has one place for the colors: a drum or an eagle.
const at = (kind, x, z, turn = 0) => ({ kind, x, z, turn }), times = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const FORMATIONS = {
  line: [...times(4, i => at('infantry', -0.54 + i * 0.36, 0.2)), ...times(4, i => at('infantry', -0.54 + i * 0.36, -0.16)), at('color', 0, -0.52)],
  square: [...times(3, i => at('infantry', -0.36 + i * 0.36, 0.52)), ...times(3, i => at('infantry', 0.58, 0.32 - i * 0.32, Math.PI / 2)), ...times(3, i => at('infantry', 0.36 - i * 0.36, -0.52, Math.PI)), ...times(3, i => at('infantry', -0.58, -0.32 + i * 0.32, -Math.PI / 2)), at('color', 0, 0)],
  cavalry: [at('cavalry', 0, 0.46), at('cavalry', -0.27, 0.02), at('cavalry', 0.27, 0.02), at('cavalry', -0.54, -0.42), at('cavalry', 0, -0.42), at('cavalry', 0.54, -0.42), at('color', 0.68, 0.18)],
  battery: [...times(3, i => at('gun', -0.54 + i * 0.54, 0.24)), ...times(3, i => at('crew', -0.54 + i * 0.54, -0.26)), at('color', 0, -0.6)],
};
