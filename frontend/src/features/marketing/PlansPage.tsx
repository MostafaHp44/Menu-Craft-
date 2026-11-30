import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../../shared/ui/icons.tsx'
import { MarketingFooter } from '../../shared/chrome/MarketingFooter.tsx'
import { MarketingHeader } from '../../shared/chrome/MarketingHeader.tsx'
import { useI18n } from '../../shared/i18n'
import { cx } from '../../shared/lib/utils.ts'
import { billingAPI } from '../../shared/lib/api.service.ts'
import { useMarketingMode } from './theme/marketingMode.ts'

type Mode = 'live' | 'static'

interface PublicPlan {
  id: string
  name: string
  price: number
  currency?: string
  interval_type: string
  mode?: Mode
  max_restaurants: number
  max_menu_items: number
  features: string[]
  is_active: boolean | number
}

function intervalText(t: (k: string, v?: Record<string, string | number>) => string, interval: string) {
  if (interval === 'month') return t('home.pricing.perMonth')
  if (interval === 'year') return t('common.perYear')
  return t('home.pricing.forever')
}

/**
 * صفحة الباقات المخصّصة: كل الباقات الست (3 Live + 3 Static) مقسّمة حسب المنتج.
 * نفس هوية صفحة الهوم — الوضع البصري بيتغيّر مع Noir / Light / Neon / Cream.
 */
export default function PlansPage() {
  const { t } = useI18n()
  const mode = useMarketingMode((s) => s.mode)
  const [plans, setPlans] = useState<PublicPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let alive = true
    billingAPI
      .listPlans()
      .then((res) => {
        if (!alive) return
        const rows = Array.isArray(res?.data) ? res.data : []
        setPlans(
          rows.filter((p: any) => String(p?.is_active) === '1' || p?.is_active === true) as PublicPlan[]
        )
      })
      .catch(() => {
        if (alive) setFailed(true)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  const live = plans.filter((p) => (p.mode || 'live') === 'live')
  const stat = plans.filter((p) => (p.mode || 'live') === 'static')

  const group = (list: PublicPlan[], kind: Mode) => (
    <div className="mt-8 grid gap-4 md:grid-cols-3 lg:gap-5">
      {list.map((plan) => {
        const highlight = kind === 'live' && plan.name.toLowerCase() === 'professional'
        return (
          <article
            key={plan.id}
            className="relative flex flex-col rounded-[22px] border p-6 transition duration-300 sm:p-7"
            style={
              highlight
                ? {
                    background:
                      'radial-gradient(120% 100% at 50% 0%, var(--mk-glow), transparent 62%), var(--mk-surface)',
                    borderColor: 'var(--mk-accent)',
                    boxShadow: '0 30px 80px -40px var(--mk-shadow)',
                  }
                : { background: 'var(--mk-surface)', borderColor: 'var(--mk-border)' }
            }
          >
            {highlight ? (
              <span
                className="absolute -top-3 end-6 rounded-full px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[.12em]"
                style={{ background: 'var(--mk-accent)', color: 'var(--mk-accent-text)' }}
              >
                {t('home.pricing.mostPopular')}
              </span>
            ) : null}

            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[15px] font-bold tracking-[-.01em]">{plan.name}</h3>
              <span
                className="rounded-full px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[.1em]"
                style={{
                  background: 'color-mix(in srgb, var(--mk-accent) 16%, transparent)',
                  color: 'var(--mk-accent)',
                }}
              >
                {t(kind === 'static' ? 'home.pricing.modeStatic' : 'home.pricing.modeLive')}
              </span>
            </div>

            <div className="mt-6 flex items-end gap-1.5">
              <span className="text-[42px] font-semibold leading-none tracking-[-.05em]">
                {plan.price === 0 ? t('home.pricing.free') : `£${plan.price}`}
              </span>
              <span className="pb-1 text-xs" style={{ color: 'var(--mk-muted)' }}>
                {intervalText(t, plan.interval_type)}
              </span>
            </div>

            <ul
              className="mt-6 flex-1 space-y-3.5 border-t pt-6"
              style={{ borderColor: 'var(--mk-border)' }}
            >
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5 text-[13px] leading-6">
                  <span
                    className="mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full"
                    style={{
                      background: 'color-mix(in srgb, var(--mk-accent) 18%, transparent)',
                      color: 'var(--mk-accent)',
                    }}
                  >
                    <Icon name="check" size={11} strokeWidth={3} />
                  </span>
                  <span style={{ color: 'var(--mk-muted)' }}>{feature}</span>
                </li>
              ))}
            </ul>

            <div
              className="mt-5 flex flex-wrap gap-x-4 gap-y-1 border-t pt-4 text-[12px]"
              style={{ borderColor: 'var(--mk-border)', color: 'var(--mk-muted-2)' }}
            >
              <span>
                {t('subscription.maxSites')}: {plan.max_restaurants === -1 ? '∞' : plan.max_restaurants}
              </span>
              <span>
                {t('subscription.maxItems')}: {plan.max_menu_items === -1 ? '∞' : plan.max_menu_items}
              </span>
            </div>

            <div className="mt-7">
              <Link
                to={`/signin?mode=signup&plan=${encodeURIComponent(plan.id)}`}
                className={cx(
                  'inline-flex min-h-11 w-full items-center justify-center rounded-full px-5 text-[13px] font-semibold transition hover:-translate-y-0.5',
                  highlight ? 'mk-cta' : 'border'
                )}
                style={highlight ? undefined : { borderColor: 'var(--mk-border-strong)', color: 'var(--mk-text)' }}
              >
                {plan.price === 0
                  ? t('web.plans.startFree')
                  : t('web.plans.choose', { name: plan.name })}
              </Link>
            </div>
          </article>
        )
      })}
    </div>
  )

  return (
    <div className="mk mc-home min-h-screen" data-mk-theme={mode}>
      <MarketingHeader themeEnabled />

      <main>
        {/* -------------------------------- head -------------------------------- */}
        <section className="relative overflow-hidden pb-14 pt-[124px] sm:pt-[136px]">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[520px]"
            style={{ background: 'radial-gradient(60% 60% at 50% 0%, var(--mk-glow), transparent 70%)' }}
          />
          <div className="page relative mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <span
                className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[.22em]"
                style={{ color: 'var(--mk-accent)' }}
              >
                <span className="h-px w-6" style={{ background: 'currentColor', opacity: 0.5 }} />
                {t('web.plans.eyebrow')}
              </span>
              <h1 className="mt-5 text-[clamp(2.1rem,5vw,3.6rem)] font-semibold leading-[1.04] tracking-[-.045em]">
                {t('web.plans.title')}
              </h1>
              <p
                className="mt-4 max-w-2xl text-[15px] leading-7 sm:text-[16px]"
                style={{ color: 'var(--mk-muted)' }}
              >
                {t('web.plans.sub')}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-medium"
                  style={{ borderColor: 'var(--mk-border)', color: 'var(--mk-muted)' }}
                >
                  <Icon name="info" size={13} className="shrink-0 text-[var(--mk-accent)]" />
                  {t('home.pricing.demoBadge')}
                </span>
                <Link
                  to="/"
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border px-4 text-[12.5px] font-semibold transition hover:-translate-y-0.5"
                  style={{ borderColor: 'var(--mk-border-strong)', color: 'var(--mk-text)' }}
                >
                  <Icon name="arrowLeft" size={13} className="rtl:rotate-180" />
                  {t('web.plans.backHome')}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------ the six plans ------------------------- */}
        <section className="pb-14 sm:pb-20">
          <div className="page mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8">
            {loading ? (
              <p className="py-10 text-center text-[14px]" style={{ color: 'var(--mk-muted)' }}>
                {t('branches.loading')}
              </p>
            ) : failed || plans.length === 0 ? (
              <p className="py-10 text-center text-[14px]" style={{ color: 'var(--mk-muted)' }}>
                {t('common.error')}
              </p>
            ) : (
              <>
                <div className="max-w-2xl">
                  <h2 className="text-[clamp(1.5rem,3vw,2rem)] font-semibold tracking-[-.03em]">
                    {t('web.plans.liveGroup')}
                  </h2>
                  <p className="mt-2 text-[14.5px] leading-7" style={{ color: 'var(--mk-muted)' }}>
                    {t('web.plans.liveGroupSub')}
                  </p>
                </div>
                {group(live, 'live')}

                <div className="mt-14 max-w-2xl">
                  <h2 className="text-[clamp(1.5rem,3vw,2rem)] font-semibold tracking-[-.03em]">
                    {t('web.plans.staticGroup')}
                  </h2>
                  <p className="mt-2 text-[14.5px] leading-7" style={{ color: 'var(--mk-muted)' }}>
                    {t('web.plans.staticGroupSub')}
                  </p>
                </div>
                {group(stat, 'static')}
              </>
            )}

            {/* -------------------------------- closing ------------------------------- */}
            <div
              className="relative mt-16 overflow-hidden rounded-[26px] border px-6 py-10 text-center sm:px-10"
              style={{ background: 'var(--mk-surface)', borderColor: 'var(--mk-border)' }}
            >
              <div
                aria-hidden
                className="pointer-events-none absolute -end-16 -top-24 h-72 w-72 rounded-full blur-3xl"
                style={{ background: 'var(--mk-glow)' }}
              />
              <div className="relative z-10">
                <h2 className="text-[clamp(1.4rem,3vw,1.9rem)] font-semibold tracking-[-.03em]">
                  {t('web.plans.createAccount')}
                </h2>
                <p
                  className="mx-auto mt-2 max-w-xl text-[14px] leading-7"
                  style={{ color: 'var(--mk-muted)' }}
                >
                  {t('flow.planStepSub')}
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    to="/signin?mode=signup"
                    className="mk-cta inline-flex min-h-11 items-center gap-2 rounded-full px-6 text-[13px] font-semibold transition hover:-translate-y-0.5"
                  >
                    {t('web.plans.createAccount')}
                    <Icon name="arrowRight" size={14} className="rtl:rotate-180" />
                  </Link>
                  <Link
                    to="/templates"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border px-6 text-[13px] font-semibold transition hover:-translate-y-0.5"
                    style={{ borderColor: 'var(--mk-border-strong)', color: 'var(--mk-text)' }}
                  >
                    <Icon name="layers" size={14} />
                    {t('flow.browseFirst')}
                  </Link>
                </div>
                <p className="mt-5 text-[12.5px]" style={{ color: 'var(--mk-muted-2)' }}>
                  {t('web.plans.footerNote')}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  )
}
