/* Font handling.
   RN cannot map font-weight -> family the way CSS does; we must reference the
   explicit weighted family name (e.g. 'Sora_800ExtraBold'). */
// Import each weight from its subpath so only used weights are bundled
// (importing from the package root pulls every weight + italics).
import { Sora_400Regular } from '@expo-google-fonts/sora/400Regular';
import { Sora_500Medium } from '@expo-google-fonts/sora/500Medium';
import { Sora_600SemiBold } from '@expo-google-fonts/sora/600SemiBold';
import { Sora_700Bold } from '@expo-google-fonts/sora/700Bold';
import { Sora_800ExtraBold } from '@expo-google-fonts/sora/800ExtraBold';
import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { IBMPlexSansArabic_400Regular } from '@expo-google-fonts/ibm-plex-sans-arabic/400Regular';
import { IBMPlexSansArabic_500Medium } from '@expo-google-fonts/ibm-plex-sans-arabic/500Medium';
import { IBMPlexSansArabic_600SemiBold } from '@expo-google-fonts/ibm-plex-sans-arabic/600SemiBold';
import { IBMPlexSansArabic_700Bold } from '@expo-google-fonts/ibm-plex-sans-arabic/700Bold';

/* Passed to useFonts() in App.tsx */
export const fontMap = {
  Sora_400Regular, Sora_500Medium, Sora_600SemiBold, Sora_700Bold, Sora_800ExtraBold,
  PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold,
  IBMPlexSansArabic_400Regular, IBMPlexSansArabic_500Medium, IBMPlexSansArabic_600SemiBold, IBMPlexSansArabic_700Bold,
};

export type Weight = 400 | 500 | 600 | 700 | 800;
export type FontRole = 'display' | 'body' | 'num';

const SORA: Record<number, string> = {
  400: 'Sora_400Regular', 500: 'Sora_500Medium', 600: 'Sora_600SemiBold',
  700: 'Sora_700Bold', 800: 'Sora_800ExtraBold',
};
const PJS: Record<number, string> = {
  400: 'PlusJakartaSans_400Regular', 500: 'PlusJakartaSans_500Medium',
  600: 'PlusJakartaSans_600SemiBold', 700: 'PlusJakartaSans_700Bold',
};
// IBM Plex Sans Arabic has no 800; 800 falls back to 700.
const ARABIC: Record<number, string> = {
  400: 'IBMPlexSansArabic_400Regular', 500: 'IBMPlexSansArabic_500Medium',
  600: 'IBMPlexSansArabic_600SemiBold', 700: 'IBMPlexSansArabic_700Bold',
};

/* display & num use Sora (Latin) / IBM Plex Arabic; body uses Plus Jakarta Sans (Latin). */
export function fontFamily(role: FontRole, weight: number, isArabic: boolean): string {
  if (isArabic) {
    const w = weight >= 800 ? 700 : weight;
    return ARABIC[w] ?? ARABIC[400];
  }
  if (role === 'display' || role === 'num') return SORA[weight] ?? SORA[700];
  return PJS[weight] ?? PJS[400];
}
