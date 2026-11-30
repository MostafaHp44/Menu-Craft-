import { useEffect, useRef, useState } from 'react'
import { LANGS, useI18n } from '../i18n'
import { cx } from '../lib/utils'
import { Icon } from './icons.tsx'

const SHORT: Record<string, string> = { en: 'EN', ar: 'ع', ku: 'ک' }

/**
 * Language control, two shapes:
 *
 * - `segmented` (default): the compact EN | ع | ک pill used by the admin,
 *   dashboard and live panels.
 * - `dropdown`: a single `EN ▾` button that opens a list — used by the
 *   marketing header so the bar stays wide and uncluttered.
 */
export function LanguageSwitcher({
  tone = 'light',
  className,
  variant = 'segmented',
}: {
  tone?: 'light' | 'dark'
  className?: string
  variant?: 'segmented' | 'dropdown'
}) {
  const { lang, setLang, t } = useI18n()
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

  /* ------------------------------- dropdown ------------------------------- */
  if (variant === 'dropdown') {
    return (
      <div ref={wrapRef} className={cx('relative', className)}>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-label={t('common.language')}
          className={cx(
            'inline-flex h-9 items-center gap-1 rounded-full border px-2.5 text-[12.5px] font-semibold transition',
            tone === 'dark'
              ? 'border-white/15 bg-white/5 text-ivory/80 hover:bg-white/10'
              : 'border-sand bg-paper text-charcoal hover:bg-cream'
          )}
        >
          <Icon name="globe" size={14} className="opacity-60" />
          {SHORT[lang]}
          <Icon
            name="chevronDown"
            size={13}
            className={cx('opacity-60 transition', open && 'rotate-180')}
          />
        </button>

        {open ? (
          <div
            role="listbox"
            aria-label={t('common.language')}
            className={cx(
              'absolute end-0 top-11 z-[70] w-[168px] overflow-hidden rounded-xl border p-1 shadow-xl',
              tone === 'dark' ? 'border-white/15 bg-[#15151a]' : 'border-sand bg-paper'
            )}
          >
            {LANGS.map((l) => {
              const active = l.id === lang
              return (
                <button
                  key={l.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    setLang(l.id)
                    setOpen(false)
                  }}
                  className={cx(
                    'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-start text-[13px] transition',
                    tone === 'dark'
                      ? active
                        ? 'bg-white/10 text-ivory'
                        : 'text-ivory/70 hover:bg-white/5'
                      : active
                        ? 'bg-cream text-charcoal'
                        : 'text-umber hover:bg-cream/70'
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span className="w-6 text-[11px] font-bold opacity-60">{SHORT[l.id]}</span>
                    {l.native}
                  </span>
                  {active ? <Icon name="check" size={13} className="text-flame" /> : null}
                </button>
              )
            })}
          </div>
        ) : null}
      </div>
    )
  }

  /* ------------------------------- segmented ------------------------------ */
  return (
    <div
      role="group"
      aria-label={t('common.language')}
      className={cx(
        /* same rule the design system uses: a `hidden` className must win */
        !className?.includes('hidden') && 'inline-flex',
        'items-center gap-0.5 rounded-full border p-0.5',
        tone === 'dark'
          ? 'border-white/12 bg-white/8 text-ivory/70'
          : 'border-sand bg-cream/70 text-umber',
        className
      )}
    >
      {LANGS.map((l) => {
        const active = l.id === lang
        return (
          <button
            key={l.id}
            type="button"
            title={l.native}
            aria-label={l.native}
            aria-pressed={active}
            onClick={() => setLang(l.id)}
            className={cx(
              'h-7 min-w-8 rounded-full px-2 text-[12px] font-semibold transition-all duration-200',
              active
                ? 'bg-charcoal text-ivory shadow-sm'
                : 'hover:text-charcoal hover:bg-white/70'
            )}
          >
            {SHORT[l.id]}
          </button>
        )
      })}
    </div>
  )
}
