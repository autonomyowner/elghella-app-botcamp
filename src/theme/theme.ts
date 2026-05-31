/* Elghella design tokens — ported from the prototype's styles.css :root */

export const colors = {
  // base
  bg: '#04100B',
  bg2: '#07160F',
  surface: '#0C1D15',
  surface2: '#102619',
  glass: 'rgba(255,255,255,0.045)',
  glass2: 'rgba(255,255,255,0.07)',
  line: 'rgba(141,222,180,0.12)',
  line2: 'rgba(141,222,180,0.18)',

  // brand greens (from the emerald gradient)
  emerald900: '#062619',
  emerald700: '#0C5538',
  emerald500: '#15A567',
  lime: '#43E08C',
  limeSoft: '#6FE7A8',
  glow: 'rgba(67,224,140,0.35)',

  // text
  tx: '#EAF5ED',
  txDim: '#9FB7A9',
  txMut: '#6C8377',

  // misc
  gold: '#FFD66B', // star rating
  onAcc: '#06140C', // text/icon color sitting on the accent gradient
  white: '#ffffff',
};

// the single user-facing accent (the prototype's tweakable --acc, default lime)
export const accent = colors.lime;

export const radii = { lg: 28, md: 20, sm: 14 };

/* gradient stop arrays for expo-linear-gradient.
   CSS angles are converted to start/end vectors at the call site. */
export const gradients = {
  // --grad: linear-gradient(135deg,#2DC078 0%,#54E59B 55%,#8BF0BE 100%)
  acc: ['#2DC078', '#54E59B', '#8BF0BE'] as [string, string, string],
  accLocations: [0, 0.55, 1] as [number, number, number],
  // --grad-deep: linear-gradient(160deg,#0E5538 0%,#06281B 100%)
  deep: ['#0E5538', '#06281B'] as [string, string],
  // .glass-strong background: linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03))
  glassStrong: ['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.03)'] as [string, string],
};

/* 135deg gradient direction (top-left -> bottom-right). Flip x for RTL. */
export const gradDir = (rtl = false) =>
  rtl
    ? { start: { x: 1, y: 0 }, end: { x: 0, y: 1 } }
    : { start: { x: 0, y: 0 }, end: { x: 1, y: 1 } };
