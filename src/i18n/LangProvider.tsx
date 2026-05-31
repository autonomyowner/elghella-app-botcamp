import React, { createContext, useContext, useMemo, useState } from 'react';
import { I18N, type I18nKey, type Lang } from './strings';
import { accent as accentColor } from '../theme/theme';

export type Dir = 'ltr' | 'rtl';

interface Ctx {
  lang: Lang;
  dir: Dir;
  accent: string;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  t: (k: I18nKey) => string;
}

const LangCtx = createContext<Ctx>({
  lang: 'fr',
  dir: 'ltr',
  accent: accentColor,
  setLang: () => {},
  toggleLang: () => {},
  t: (k) => (I18N[k] ? I18N[k].fr : (k as string)),
});

export const useL = () => useContext(LangCtx);

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>('fr');
  const dir: Dir = lang === 'ar' ? 'rtl' : 'ltr';

  const value = useMemo<Ctx>(
    () => ({
      lang,
      dir,
      accent: accentColor,
      setLang,
      toggleLang: () => setLang((l) => (l === 'fr' ? 'ar' : 'fr')),
      t: (k: I18nKey) => (I18N[k] ? I18N[k][lang] : (k as string)),
    }),
    [lang, dir],
  );

  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}
