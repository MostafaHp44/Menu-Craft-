import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { MarketingHeader } from '../../shared/chrome/MarketingHeader.tsx'
import { MarketingFooter } from '../../shared/chrome/MarketingFooter.tsx'
import { Icon } from '../../shared/ui/icons.tsx'
import { PLANS } from '../../shared/lib/demoData.ts'
import { useCustomize } from '../../shared/lib/hooks.ts'
import { TEMPLATES, getTemplate } from '../../templates/data/templates.ts'
import { useI18n } from '../../shared/i18n'
import { useHomeContentByLang } from '../../shared/store/useHomeContent.ts'
import { cx } from '../../shared/lib/utils.ts'
import ModeHero from './heroes/ModeHero.tsx'
import ScrollHero from './heroes/ScrollHero.tsx'
import CinematicStageHero from './heroes/CinematicStageHero.tsx'
import LivingPhonesHero from './heroes/LivingPhonesHero.tsx'
import SingleFocusHero from './heroes/SingleFocusHero.tsx'
import StoryboardHero from './heroes/StoryboardHero.tsx'
import TemplateSpotlightHero from './heroes/TemplateSpotlightHero.tsx'
import { useMarketingMode } from './theme/marketingMode.ts'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 26 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.72, delay, ease }}
    >
      {children}
    </motion.div>
  )
}

/** Section heading used by every block below the hero. */
function SectionHeading({ title, accent, sub }: { title: string; accent: string; sub: string }) {
  return (
    <div className="text-center">
      <h2 className="text-[clamp(1.9rem,4.2vw,3.4rem)] font-semibold leading-[1.08] tracking-[-.045em]">
        {title}{' '}
        {accent ? <span style={{ color: 'var(--mk-accent)' }}>{accent}</span> : null}
      </h2>
      <p
        className="mx-auto mt-4 max-w-lg text-sm leading-7 sm:text-[15px]"
        style={{ color: 'var(--mk-muted)' }}
      >
        {sub}
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Pick your perfect template — four cards, auto-highlight every 5s   */
/* ------------------------------------------------------------------ */
function Templates({ onCustomize }: { onCustomize: (id: string) => void }) {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const templates = useMemo(() => TEMPLATES.slice(0, 4), [])
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (reduce || paused || templates.length < 2) return
    const id = window.setInterval(() => setActive((i) => (i + 1) % templates.length), 5000)
    return () => window.clearInterval(id)
  }, [reduce, paused, templates.length, active])

  return (
    <section
      id="templates"
      className="py-16 sm:py-20 lg:py-24"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false)
      }}
    >
      <div className="page mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            title={t('homeV2.templatesTitle')}
            accent={t('homeV2.templatesAccent')}
            sub={t('homeV2.templatesDescription')}
          />
        </Reveal>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:mt-12 md:grid-cols-4 lg:gap-5">
          {templates.map((template, index) => {
            const selected = index === active
            return (
              <Reveal key={template.id} delay={index * 0.06}>
                <button
                  type="button"
                  onClick={() => {
                    setActive(index)
                    onCustomize(template.id)
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                      event.preventDefault()
                      setActive((index + 1) % templates.length)
                    }
                    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                      event.preventDefault()
                      setActive((index - 1 + templates.length) % templates.length)
                    }
                  }}
                  aria-pressed={selected}
                  className={cx(
                    'group block w-full overflow-hidden rounded-2xl border text-start transition duration-500',
                    selected ? '-translate-y-1.5 shadow-xl' : 'hover:-translate-y-1'
                  )}
                  style={{
                    background: 'var(--mk-surface)',
                    borderColor: selected ? 'var(--mk-accent)' : 'var(--mk-border)',
                    boxShadow: selected ? '0 28px 60px -32px var(--mk-shadow)' : undefined,
                  }}
                >
                  <span className="block aspect-[3/4] overflow-hidden">
                    <img
                      src={template.previewImage}
                      alt={template.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                    />
                  </span>
                  <span className="flex items-center justify-between gap-2 px-3 py-3">
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-semibold sm:text-sm">
                        {template.name}
                      </span>
                      <span
                        className="mt-0.5 block truncate text-[11px]"
                        style={{ color: selected ? 'var(--mk-accent)' : 'var(--mk-muted)' }}
                      >
                        {t(`homeV2.templateDetails.${template.id}.category`)}
                      </span>
                    </span>
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition"
                      style={
                        selected
                          ? { background: 'var(--mk-accent)', borderColor: 'var(--mk-accent)', color: 'var(--mk-accent-text)' }
                          : { borderColor: 'var(--mk-border)', color: 'var(--mk-muted)' }
                      }
                    >
                      <Icon name="arrowUpRight" size={13} />
                    </span>
                  </span>
                </button>
              </Reveal>
            )
          })}
        </div>

        <div className="mt-9 flex justify-center">
          <Link
            to="/templates"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border px-6 text-[13px] font-semibold transition hover:-translate-y-0.5"
            style={{ borderColor: 'var(--mk-border-strong)', color: 'var(--mk-text)' }}
          >
            {t('homeV2.browseAll')}
            <Icon name="arrowRight" size={14} className="rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/*  Pricing — three plans, middle one highlighted                      */
/* ------------------------------------------------------------------ */
function Pricing({ onCustomize }: { onCustomize: (id: string) => void }) {
  const { t } = useI18n()
  const reduce = useReducedMotion()

  return (
    <section id="pricing" className="py-16 sm:py-20 lg:py-24">
      <div className="page mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            title={t('homeV2.pricingTitle')}
            accent={t('homeV2.pricingAccent')}
            sub={t('homeV2.pricingDescription')}
          />
        </Reveal>

        <div className="mt-10 grid gap-4 sm:mt-12 md:grid-cols-3 md:items-stretch lg:gap-5">
          {PLANS.map((plan, index) => (
            <Reveal key={plan.id} delay={index * 0.08} className="h-full">
              <motion.article
                whileHover={reduce ? undefined : { y: -6 }}
                transition={{ duration: 0.25 }}
                className="relative flex h-full flex-col rounded-[22px] border p-6 sm:p-7"
                style={
                  plan.highlight
                    ? {
                        background: `radial-gradient(120% 100% at 50% 0%, var(--mk-glow), transparent 62%), var(--mk-surface)`,
                        borderColor: 'var(--mk-accent)',
                        boxShadow: '0 30px 80px -40px var(--mk-shadow)',
                      }
                    : { background: 'var(--mk-surface)', borderColor: 'var(--mk-border)' }
                }
              >
                {plan.highlight ? (
                  <span
                    className="absolute -top-3 end-6 rounded-full px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[.12em]"
                    style={{ background: 'var(--mk-accent)', color: 'var(--mk-accent-text)' }}
                  >
                    {t('homeV2.mostLoved')}
                  </span>
                ) : null}

                <h3 className="text-[15px] font-bold tracking-[-.01em]">{plan.name}</h3>
                <p className="mt-2 min-h-[42px] text-[13px] leading-6" style={{ color: 'var(--mk-muted)' }}>
                  {t(`homeV2.plans.${plan.id}.description`)}
                </p>

                <div className="mt-6 flex items-end gap-1.5">
                  <span className="text-[42px] font-semibold leading-none tracking-[-.05em]">
                    {plan.price === 0 ? t('home.pricing.free') : `£${plan.price}`}
                  </span>
                  <span className="pb-1 text-xs" style={{ color: 'var(--mk-muted)' }}>
                    {plan.period === 'forever' ? t('homeV2.forever') : t('homeV2.perMonth')}
                  </span>
                </div>

                <ul
                  className="mt-6 flex-1 space-y-3.5 border-t pt-6"
                  style={{ borderColor: 'var(--mk-border)' }}
                >
                  {plan.features.slice(0, 5).map((feature, featureIndex) => (
                    <li key={feature} className="flex items-start gap-2.5 text-[13px] leading-6">
                      <span
                        className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full"
                        style={{ background: 'color-mix(in srgb, var(--mk-accent) 18%, transparent)', color: 'var(--mk-accent)' }}
                      >
                        <Icon name="check" size={11} />
                      </span>
                      <span style={{ color: 'var(--mk-muted)' }}>
                        {t(`homeV2.plans.${plan.id}.features.${featureIndex}`)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7">
                  <button
                    type="button"
                    onClick={() => onCustomize('bella-italia')}
                    className={cx(
                      'inline-flex min-h-11 w-full items-center justify-center rounded-full px-5 text-[13px] font-semibold transition hover:-translate-y-0.5',
                      plan.highlight ? '' : 'border'
                    )}
                    style={
                      plan.highlight
                        ? { background: 'var(--mk-accent)', color: 'var(--mk-accent-text)', boxShadow: '0 14px 34px -18px var(--mk-accent)' }
                        : { borderColor: 'var(--mk-border-strong)', color: 'var(--mk-text)' }
                    }
                  >
                    {plan.price === 0 ? t('homeV2.startFree') : t('homeV2.choosePlan')}
                  </button>
                </div>
              </motion.article>
            </Reveal>
          ))}
        </div>

        <div className="mt-9 flex justify-center">
          <Link
            to="/plans"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border px-6 text-[13px] font-semibold transition hover:-translate-y-0.5"
            style={{ borderColor: 'var(--mk-border-strong)', color: 'var(--mk-text)' }}
          >
            {t('home.pricing.viewAllPlans')}
            <Icon name="arrowRight" size={14} className="rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/*  Closing band — "Ready to Get Started?"                            */
/* ------------------------------------------------------------------ */
function FinalCta({ onCustomize }: { onCustomize: (id: string) => void }) {
  const { t } = useI18n()
  const image = getTemplate('basta')?.previewImage || '/images/food/food-04.jpg'

  return (
    <section className="pb-16 sm:pb-20 lg:pb-24">
      <div className="page mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div
            className="relative isolate overflow-hidden rounded-[26px] border px-6 py-10 sm:px-10 sm:py-12 lg:px-14"
            style={{ background: 'var(--mk-surface)', borderColor: 'var(--mk-border)' }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -end-16 -top-24 h-72 w-72 rounded-full blur-3xl"
              style={{ background: 'var(--mk-glow)' }}
            />

            <div className="relative z-10 flex flex-col items-center gap-8 text-center sm:flex-row sm:justify-between sm:text-start">
              <div className="max-w-md">
                <h2 className="text-[clamp(1.7rem,3.6vw,2.6rem)] font-semibold leading-[1.1] tracking-[-.04em]">
                  {t('homeV2.finalCtaTitle')}
                </h2>
                <p className="mt-3 text-sm leading-7" style={{ color: 'var(--mk-muted)' }}>
                  {t('homeV2.finalCtaSub')}
                </p>
                <button
                  type="button"
                  onClick={() => onCustomize('bella-italia')}
                  className="mk-cta mt-6 inline-flex min-h-11 items-center gap-2 rounded-full px-6 text-[13px] font-semibold transition hover:-translate-y-0.5"
                >
                  {t('homeV2.finalCtaButton')}
                  <Icon name="arrowRight" size={14} className="rtl:rotate-180" />
                </button>
              </div>

              <div className="relative h-36 w-36 shrink-0 overflow-hidden rounded-full border sm:h-44 sm:w-44" style={{ borderColor: 'var(--mk-border)' }}>
                <img src={image} alt="" loading="lazy" className="h-full w-full object-cover" />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default function Home() {
  const customize = useCustomize()
  const { lang } = useI18n()
  const contentByLang = useHomeContentByLang()
  const mode = useMarketingMode((state) => state.mode)
  const heroVariantId = (contentByLang[lang]?.hero as any)?.variant
  const previewHero = new URLSearchParams(window.location.search).get('hero')
  const heroPreview = previewHero || heroVariantId

  const hero =
    heroPreview === 'scroll-hero' ? (
      <ScrollHero />
    ) : heroPreview === 'cinematic-stage' ? (
      <CinematicStageHero />
    ) : heroPreview === 'living-phones' ? (
      <LivingPhonesHero />
    ) : heroPreview === 'single-focus' ? (
      <SingleFocusHero />
    ) : heroPreview === 'storyboard' ? (
      <StoryboardHero />
    ) : heroPreview === 'template-spotlight' ? (
      <TemplateSpotlightHero />
    ) : (
      <ModeHero />
    )

  return (
    <div className="mk mc-home min-h-screen" data-mk-theme={mode}>
      <MarketingHeader themeEnabled />
      <main>
        {hero}
        <Templates onCustomize={customize} />
        <Pricing onCustomize={customize} />
        <FinalCta onCustomize={customize} />
      </main>
      <MarketingFooter />
    </div>
  )
}
