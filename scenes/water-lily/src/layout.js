// The main planting grows from the left bank. Smaller, deeper crowns recede along
// the right, leaving a diagonal opening through the water and foreground soil.
export const CROWNS = [
  [-7.8, 1.0], [-4.8, -2.6], [-8.0, -6.5], [7.8, -7.8], [4.2, -11.5], [3.6, -3.1],
];

// crown, attachment x/y/z, length, half-width, tilt, roll, yaw, bronze, shape.
// The petiole meets the blade at its basal cleft. Mature leaves arch and twist;
// younger blades are narrower and still partly furled around their midrib.
export const LEAVES = [
  [0, -9.4, 4.9,  2.2, 3.25, 1.92, .73, -.44, -.38, false, { cup:.24, arch:.15, twist:.15, droop:.16 }],
  [0, -7.0, 3.1,  2.4, 3.05, 1.72, .67,  .28,  .27, false, { cup:.21, arch:.18, twist:-.20, droop:.13 }],
  [0, -10.0,2.3,   .6, 2.50, 1.37, .52, -.65,  .65, false, { cup:.17, arch:.12, twist:.24, droop:.23 }],
  [0, -7.8, 6.8, -.1, 2.75, 1.50, .61, -.22, -.62, false, { cup:.26, arch:.11, twist:-.13, droop:.18 }],
  [0, -5.3, 2.2,  1.2, 2.10, 1.07, .46,  .62,  .72, false, { cup:.31, arch:.15, twist:.24, droop:.10 }],
  [0, -8.2, 1.1,  1.8, 1.45,  .67, .83, -.52, -.80, false, { cup:.18, fold:1.40, twist:-.16, droop:.10 }],
  [0, -6.8, 1.6,  -.6, 1.85,  .77,1.16,  .26,  .38, true,  { cup:.20, fold:1.70, twist:.22, droop:.08 }],
  [1, -5.6, 4.5, -1.0, 3.15, 1.68, .92,  .21, -.46, false, { cup:.28, arch:.13, twist:.25, droop:.15 }],
  [1, -3.8, 3.3, -1.8, 2.95, 1.54, .48, -.49,  .52, false, { cup:.20, arch:.17, twist:-.25, droop:.20 }],
  [1, -6.4, 6.4, -3.3, 2.55, 1.33, .60, -.38,  .25, false, { cup:.19, arch:.16, twist:.15, droop:.19 }],
  [1, -3.7, 5.9, -4.5, 2.80, 1.38, .85,  .57, -.58, false, { cup:.32, arch:.14, twist:-.17, droop:.14 }],
  [1, -4.2, 1.5, -1.0, 1.55,  .70, .66, -.25,  .77, true,  { cup:.22, fold:1.15, twist:.19, droop:.12 }],
  [1, -2.8, 2.0, -2.5, 1.75,  .76, .96,  .39, -.32, false, { cup:.21, fold:1.50, twist:-.24, droop:.14 }],
  [2, -10.1,6.1, -6.2, 2.65, 1.26, .98, -.39, -.24, false, { cup:.23, arch:.12, twist:.20, droop:.12 }],
  [2, -6.8, 8.4, -7.1, 1.85,  .99, .52,  .27,  .42, false, { cup:.27, arch:.15, twist:-.23, droop:.16 }],
  [2, -6.5, 5.2, -7.7, 2.50, 1.23, .67, -.54, -.61, false, { cup:.18, arch:.19, twist:.15, droop:.19 }],
  [2, -9.0, 3.4, -5.7, 2.10, 1.07, .47,  .64,  .51, false, { cup:.23, arch:.14, twist:-.21, droop:.21 }],
  [2, -7.1, 2.2, -6.1, 1.55,  .61, .99, -.19, -.40, true,  { cup:.17, fold:1.35, twist:.17, droop:.08 }],
  [3,  9.1, 3.5, -7.0, 2.70, 1.29, .78, -.36, -.43, false, { cup:.29, arch:.14, twist:-.24, droop:.17 }],
  [3,  6.6, 2.5, -6.9, 2.25, 1.13, .42,  .54,  .58, false, { cup:.24, arch:.16, twist:.20, droop:.20 }],
  [3,  8.7, 7.0,-10.5, 1.90,  .88, .59,  .39, -.61, false, { cup:.18, arch:.19, twist:-.16, droop:.14 }],
  [3, 10.4, 1.8, -6.6, 2.10,  .95, .96, -.57,  .38, false, { cup:.22, arch:.12, twist:.26, droop:.18 }],
  [3,  7.3, 1.4, -7.6, 1.50,  .62, .86,  .31, -.26, true,  { cup:.20, fold:1.25, twist:.13, droop:.11 }],
  [4,  3.5, 3.0,-11.3, 2.15, 1.03, .76, -.34,  .35, false, { cup:.22, arch:.12, twist:.20, droop:.15 }],
  [4,  5.5, 4.2,-12.7, 1.90,  .87, .52,  .43, -.52, false, { cup:.27, arch:.16, twist:-.21, droop:.19 }],
  [4,  4.8, 1.9,-10.8, 1.75,  .82, .89, -.51,  .62, false, { cup:.19, arch:.18, twist:.23, droop:.11 }],
  // A few young leaves frame the opening without closing it with a broad fan.
  [5,  3.6, 1.5, -2.7, 1.65,  .54,1.08,  .18, -.52, false, { cup:.18, fold:1.65, twist:.18, droop:.08 }],
  [5,  4.4,  .9, -2.8, 1.35,  .56, .63, -.46,  .44, false, { cup:.22, fold:1.20, twist:-.21, droop:.13 }],
];

// Pads are irregularly grouped above the left bank, with a smaller, distant pad
// rooted in the right bank. Their petioles leave the middle water unobstructed.
export const SURFACE_LEAVES = [
  [0, -10.2,11.08, -1.6, 2.30, 1.46, .012, -.37, .22, false, { cup:.028, arch:.008, twist:.018, droop:0 }],
  [2,  -6.9,11.08, -5.5, 1.55,  .99, .016,  .21,-.44, false, { cup:.034, arch:.010, twist:-.023, droop:0 }],
  [4,   5.8,11.08, -9.5, 1.40,  .86, .013, -.24, .36, false, { cup:.025, arch:.008, twist:.022, droop:0 }],
];

export const floorHeight = (x, z) => {
  const leftBank = .47 * Math.exp(-((x + 6.8) ** 2 / 18 + (z + 2) ** 2 / 42));
  const rearBank = .38 * Math.exp(-((x - 7.3) ** 2 / 15 + (z + 9) ** 2 / 25));
  return .12 + leftBank + rearBank + .042 * Math.sin(x * .49 + z * .21)
    + .018 * Math.sin(x * 2.7 - z * 1.8) + .021 * Math.max(0, -z);
};
