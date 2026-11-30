import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Marketing site "modes" (skins).
 *
 * One component tree, four token sets. The `.mk` wrapper in `Home.tsx` gets
 * `data-mk-theme="<mode>"` and every colour comes from CSS variables defined in
 * `index.css`. The choice is per visitor (localStorage) and never leaks into the
 * admin console or the restaurant templates.
 */
export type MarketingMode = 'noir' | 'light' | 'neon' | 'cream'

export interface MarketingModeMeta {
  id: MarketingMode
  /** [background, surface, accent] — used for the switcher preview */
  swatch: [string, string, string]
  label: { en: string; ar: string; ku: string }
  note: { en: string; ar: string; ku: string }
}

export const MARKETING_MODES: MarketingModeMeta[] = [
  {
    id: 'noir',
    swatch: ['#0a0a0b', '#1d1d22', '#d9b87c'],
    label: { en: 'Noir', ar: 'نوار', ku: 'نوار' },
    note: { en: 'Black & gold', ar: 'أسود وذهبي', ku: 'ڕەش و زێڕین' },
  },
  {
    id: 'light',
    swatch: ['#ffffff', '#ece8fd', '#6d28d9'],
    label: { en: 'Light', ar: 'فاتح', ku: 'ڕووناک' },
    note: { en: 'White & violet', ar: 'أبيض وبنفسجي', ku: 'سپی و مۆر' },
  },
  {
    id: 'neon',
    swatch: ['#12063a', '#29146e', '#a855f7'],
    label: { en: 'Neon', ar: 'نيون', ku: 'نیۆن' },
    note: { en: 'Deep violet glow', ar: 'بنفسجي متوهج', ku: 'مۆری درەوشاوە' },
  },
  {
    id: 'cream',
    swatch: ['#fdf7f0', '#f6e7d8', '#8b5a3c'],
    label: { en: 'Cream', ar: 'كريمي', ku: 'کرێمی' },
    note: { en: 'Warm & earthy', ar: 'دافئ وترابي', ku: 'گەرم و خاکی' },
  },
]

export const DEFAULT_MARKETING_MODE: MarketingMode = 'noir'

export function isMarketingMode(value: unknown): value is MarketingMode {
  return MARKETING_MODES.some((mode) => mode.id === value)
}

interface MarketingModeState {
  mode: MarketingMode
  setMode: (mode: MarketingMode) => void
}

export const useMarketingMode = create<MarketingModeState>()(
  persist(
    (set) => ({
      mode: DEFAULT_MARKETING_MODE,
      setMode: (mode) => set({ mode: isMarketingMode(mode) ? mode : DEFAULT_MARKETING_MODE }),
    }),
    { name: 'digital-menu.marketing-mode.v1' }
  )
)

/** Localised label for a mode, with English fallback. */
export function modeLabel(meta: MarketingModeMeta, lang: string) {
  const key = (lang === 'ar' || lang === 'ku' ? lang : 'en') as 'en' | 'ar' | 'ku'
  return meta.label[key]
}

export function modeNote(meta: MarketingModeMeta, lang: string) {
  const key = (lang === 'ar' || lang === 'ku' ? lang : 'en') as 'en' | 'ar' | 'ku'
  return meta.note[key]
}
