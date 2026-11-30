import { useEffect, useRef, useState } from 'react'
import { Icon } from '../ui/icons.tsx'
import { useI18n } from '../i18n'
import {
  MARKETING_MODES,
  modeLabel,
  modeNote,
  useMarketingMode,
} from '../../features/marketing/theme/marketingMode.ts'

/**
 * Marketing mode switcher (Noir / Light / Neon / Cream).
 *
 * Purely visual: writes the visitor's choice to the persisted store, and the
 * `.mk` wrapper on the marketing page re-skins itself from CSS tokens.
 */
export function MarketingThemeCustomizer() {
  const { t, lang } = useI18n()
  const mode = useMarketingMode((s) => s.mode)
  const setMode = useMarketingMode((s) => s.setMode)
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="relative" ref={wrapRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={t('web.header.theme')}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-sand bg-paper text-charcoal transition hover:bg-cream"
      >
        <Icon name="palette" size={18} />
      </button>

      {open ? (
        <div
          role="menu"
          className="fixed inset-x-3 top-[76px] z-[80] max-h-[calc(100dvh-96px)] overflow-y-auto rounded-2xl border border-sand bg-paper p-2 shadow-2xl md:absolute md:inset-x-auto md:end-0 md:top-12 md:max-h-none md:w-[270px] md:overflow-visible"
        >
          <p className="px-2 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[.16em] text-clay">
            {t('web.header.theme')}
          </p>

          {MARKETING_MODES.map((meta) => {
            const active = meta.id === mode
            return (
              <button
                key={meta.id}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => setMode(meta.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-2 py-2 text-start transition ${
                  active ? 'bg-cream' : 'hover:bg-cream/60'
                }`}
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full ring-1 ring-inset ring-black/10"
                  style={{
                    background: `linear-gradient(135deg, ${meta.swatch[0]} 0 50%, ${meta.swatch[1]} 50% 100%)`,
                  }}
                  aria-hidden
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full"
                    style={{ background: meta.swatch[2] }}
                  />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-charcoal">
                    {modeLabel(meta, lang)}
                  </span>
                  <span className="block truncate text-[11px] text-umber">
                    {modeNote(meta, lang)}
                  </span>
                </span>

                {active ? (
                  <Icon name="check" size={15} className="shrink-0 text-flame" />
                ) : null}
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
