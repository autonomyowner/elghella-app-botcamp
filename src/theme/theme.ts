/* Elghella design tokens — light teal "paper" theme (sampled plate redesign). */

export const colors = {
  // base
  bg: '#EEF3F0', // phone screen / page surface (mist)
  bg2: '#D7E0DC', // deeper mist
  surface: '#FFFFFF', // cards
  surface2: '#EEF3F0', // inset / track
  glass: '#FFFFFF', // formerly translucent — now solid card
  glass2: '#F4F8F6',
  line: '#E4ECE8', // hairline border
  line2: '#D7E0DC', // border strong

  // brand teals (from the sampled plate / hero gradient)
  emerald900: '#2E4B49',
  emerald700: '#446D6B',
  emerald500: '#5D8A84',
  lime: '#4E7975', // PRIMARY ACCENT (teal)
  limeSoft: '#5D8A84',
  glow: 'rgba(33,58,55,0.18)', // shadow tint

  // text
  tx: '#213A37', // deep-teal ink
  txDim: '#5F736F',
  txMut: '#8A9C97',

  // misc
  gold: '#E0A23B', // star rating
  onAcc: '#FFFFFF', // text/icon color sitting on the accent gradient
  white: '#ffffff',

  // destructive
  danger: '#C8746E',
  dangerLine: '#F0DADA',
};

// the single user-facing accent (default teal)
export const accent = colors.lime;

export const radii = { lg: 24, md: 18, sm: 14 };

/* gradient stop arrays for expo-linear-gradient.
   CSS angles are converted to start/end vectors at the call site. */
export const gradients = {
  // accent pill/button gradient: Pine -> Mist
  acc: ['#446D6B', '#5D8A84', '#6A938D'] as [string, string, string],
  accLocations: [0, 0.55, 1] as [number, number, number],
  // hero deep teal (150deg, #2E4B49 -> #446D6B -> #5D8A84)
  hero: ['#2E4B49', '#446D6B', '#5D8A84'] as [string, string, string],
  // deep teal pair (used by hero sections / detail headers)
  deep: ['#2E4B49', '#446D6B'] as [string, string],
  // formerly glass-strong overlay — now a flat white card
  glassStrong: ['#FFFFFF', '#FFFFFF'] as [string, string],
};

/* 135deg gradient direction (top-left -> bottom-right). Flip x for RTL. */
export const gradDir = (rtl = false) =>
  rtl
    ? { start: { x: 1, y: 0 }, end: { x: 0, y: 1 } }
    : { start: { x: 0, y: 0 }, end: { x: 1, y: 1 } };
