import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { cx } from '../lib/utils.ts'
import { Icon, Wordmark } from '../ui/icons.tsx'
import { Button } from '../ui/ui.tsx'
import { LanguageSwitcher } from '../ui/LanguageSwitcher.tsx'
import { MarketingThemeCustomizer } from './MarketingThemeCustomizer.tsx'

import { useAuthStore } from '../store/useAuth.ts'
import { useBackendAuth } from '../store/useBackendAuth.ts'
import { useI18n, type TKey } from '../i18n'
import {
  MARKETING_MODES,
  modeLabel,
  useMarketingMode,
} from '../../features/marketing/theme/marketingMode.ts'

interface NavItem {
  key: TKey
  to: string
}

const NAV: NavItem[] = [
  { key: 'nav.templates', to: '/templates' },
  { key: 'nav.plans', to: '/plans' },
]

/**
 * Marketing header — "Segmented Glass".
 *
 * Logo · navigation inside a soft capsule · language as a single dropdown ·
 * sign-in as a quiet link · one filled CTA. Colours come from the shared
 * palette tokens, so the same bar follows the Noir / Light / Neon / Cream mode
 * on the marketing pages.
 */
export function MarketingHeader({
  solid = false,
  themeEnabled = false,
}: {
  solid?: boolean
  themeEnabled?: boolean
}) {
  const { t, lang } = useI18n()
  const session = useAuthStore((s) => s.session)
  const backendUser = useBackendAuth((s) => s.user)
  const signedIn = Boolean(session || backendUser)
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { pathname, hash } = useLocation()
  const mode = useMarketingMode((s) => s.mode)
  const setMode = useMarketingMode((s) => s.setMode)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [pathname, hash])

  const elevated = scrolled || solid

  const isActive = (to: string) => {
    if (to.startsWith('/#')) return pathname === '/' && hash === to.slice(1)
    if (to === '/') return pathname === '/'
    return pathname === to || pathname.startsWith(`${to}/`)
  }

  const authHref = signedIn ? '/dashboard' : '/signin'
  const authLabel = signedIn ? t('nav.dashboard') : t('nav.signIn')

  return (
    <header
      className={cx(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
        elevated
          ? 'border-b border-sand/70 bg-ivory/85 backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent'
      )}
    >
      <div className="mx-auto flex h-[72px] w-full max-w-[1320px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* logo */}
        <Link to="/" aria-label={t('web.header.homeAria')} className="shrink-0">
          <Wordmark />
        </Link>

        {/* segmented navigation */}
        <nav
          className="hidden items-center gap-0.5 rounded-full border border-sand/80 bg-paper/55 p-1 backdrop-blur-md md:flex"
          aria-label={t('web.header.primaryNav')}
        >
          {NAV.map((item) => {
            const active = isActive(item.to)
            return (
              <Link
                key={item.key}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={cx(
                  'rounded-full px-4 py-1.5 text-[13.5px] font-medium transition duration-200',
                  active
                    ? 'bg-flame text-white shadow-sm'
                    : 'text-espresso hover:bg-cream hover:text-charcoal'
                )}
              >
                {t(item.key)}
              </Link>
            )
          })}
        </nav>

        {/* actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {themeEnabled ? <MarketingThemeCustomizer /> : null}

          <LanguageSwitcher variant="dropdown" className="hidden md:inline-flex" />

          <Link
            to={authHref}
            className="hidden whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-medium text-espresso transition hover:text-charcoal md:inline-flex"
          >
            {authLabel}
          </Link>

          <Button to="/templates" size="sm" icon="arrowRight" className="hidden md:inline-flex">
            {t('nav.getStarted')}
          </Button>

          <button
            type="button"
            aria-label={open ? t('web.header.closeMenu') : t('web.header.openMenu')}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-sand bg-paper text-charcoal transition hover:bg-cream md:hidden"
          >
            <Icon name={open ? 'x' : 'menu'} size={17} />
          </button>
        </div>
      </div>

      {/* ------------------------------ mobile drawer ------------------------------ */}
      {open ? (
        <div className="max-h-[calc(100vh_-_72px)] overflow-y-auto border-t border-sand bg-ivory px-5 pb-6 pt-4 md:hidden">
          <nav className="flex flex-col" aria-label={t('web.header.mobileNav')}>
            {NAV.map((item) => {
              const active = isActive(item.to)
              return (
                <Link
                  key={item.key}
                  to={item.to}
                  className={cx(
                    'border-b border-sand/70 py-3.5 text-[15px] font-medium',
                    active ? 'text-flame' : 'text-charcoal'
                  )}
                >
                  {item.key === 'nav.plans' ? t('nav.plans') : t(item.key)}
                </Link>
              )
            })}
            <Link
              to={authHref}
              className="border-b border-sand/70 py-3.5 text-[15px] font-medium text-charcoal"
            >
              {authLabel}
            </Link>
          </nav>

          <div className="mt-5 flex items-center justify-between gap-3">
            <span className="text-[12px] font-semibold uppercase tracking-[.16em] text-clay">
              {t('common.language')}
            </span>
            <LanguageSwitcher variant="dropdown" />
          </div>

          {themeEnabled ? (
            <div className="mt-5">
              <span className="text-[12px] font-semibold uppercase tracking-[.16em] text-clay">
                {t('web.header.theme')}
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {MARKETING_MODES.map((meta) => (
                  <button
                    key={meta.id}
                    type="button"
                    onClick={() => setMode(meta.id)}
                    aria-pressed={mode === meta.id}
                    className={cx(
                      'flex items-center gap-2 rounded-xl border px-2.5 py-2 text-[13px] font-medium transition',
                      mode === meta.id
                        ? 'border-flame bg-cream text-charcoal'
                        : 'border-sand bg-paper text-umber'
                    )}
                  >
                    <span
                      className="h-6 w-6 shrink-0 rounded-full ring-1 ring-inset ring-black/10"
                      style={{
                        background: `linear-gradient(135deg, ${meta.swatch[0]} 0 50%, ${meta.swatch[1]} 50% 100%)`,
                      }}
                    />
                    {modeLabel(meta, lang)}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <Button to="/templates" full size="lg" icon="arrowRight" className="mt-6">
            {t('nav.getStarted')}
          </Button>
        </div>
      ) : null}
    </header>
  )
}
