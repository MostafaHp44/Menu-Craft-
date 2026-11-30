import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Icon } from '../../shared/ui/icons.tsx'
import { MarketingFooter } from '../../shared/chrome/MarketingFooter.tsx'
import { MarketingHeader } from '../../shared/chrome/MarketingHeader.tsx'
import { RestaurantSite } from '../../templates/site/RestaurantSite.tsx'
import { ScaledFrame } from '../../shared/ui/ScaledFrame.tsx'
import { useCustomize } from '../../shared/lib/hooks.ts'
import { FONTS } from '../../templates/data/fonts.ts'
import { buildTemplatePreviewRestaurant, getTemplate, hasTemplate } from '../../templates/data/templates.ts'
import { useTemplateList } from '../../templates/data/useTemplateList.ts'
import { usePlatformStore } from '../../shared/store/usePlatform.ts'
import { money } from '../../shared/lib/utils.ts'
import { useActiveRestaurant } from '../../shared/store/useStore.ts'
import { useI18n } from '../../shared/i18n'
import { useMarketingMode } from './theme/marketingMode.ts'

export default function TemplateDetails() {
  const { t } = useI18n()
  const mode = useMarketingMode((s) => s.mode)
  const { id = '' } = useParams()
  const exists = hasTemplate(id)
  const template = getTemplate(id)
  const active = useActiveRestaurant()
  const customize = useCustomize()
  const templates = useTemplateList()
  const templateOverrides = usePlatformStore((s) => s.templateOverrides)

  const preview = useMemo(() => buildTemplatePreviewRestaurant(id), [id, templateOverrides])

  if (!exists) {
    return (
      <div className="mk mc-home min-h-screen" data-mk-theme={mode}>
        <MarketingHeader themeEnabled />
        <main className="page flex min-h-[70vh] flex-col items-center justify-center px-4 py-24 text-center">
          <span className="text-[10.5px] font-bold uppercase tracking-[.22em]" style={{ color: 'var(--mk-accent)' }}>
            {t('web.preview.unknownEyebrow')}
          </span>
          <h1 className="mt-4 text-[clamp(34px,5vw,56px)] font-semibold leading-none tracking-[-.04em]">
            {t('web.preview.unknownTitle')}
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-7" style={{ color: 'var(--mk-muted)' }}>
            {t('web.preview.unknownSub', { count: templates.length })}
          </p>
          <Link
            to="/templates"
            className="mk-cta mt-7 inline-flex min-h-11 items-center gap-2 rounded-full px-6 text-[13px] font-semibold"
          >
            <Icon name="arrowLeft" size={15} className="rtl:rotate-180" />
            {t('web.preview.backToGallery')}
          </Link>
        </main>
        <MarketingFooter />
      </div>
    )
  }

  const alreadyApplied = active.templateId === template.id
  const heading = FONTS.find((f) => f.id === template.defaultDesign.typography.heading)
  const body = FONTS.find((f) => f.id === template.defaultDesign.typography.body)

  return (
    <div className="mk mc-home min-h-screen" data-mk-theme={mode}>
      <MarketingHeader themeEnabled />

      <main className="pb-14 pt-[96px] sm:pt-[104px]">
        <div className="page mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8">
          {/* back / title */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <Link
                to={`/templates/${template.id}`}
                className="inline-flex items-center gap-1.5 text-[13px] font-medium transition hover:opacity-80"
                style={{ color: 'var(--mk-muted)' }}
              >
                <Icon name="arrowLeft" size={14} className="rtl:rotate-180" />
                {t('web.preview.backToGallery')}
              </Link>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <h1 className="text-[clamp(1.9rem,4vw,3rem)] font-semibold leading-[1.05] tracking-[-.04em]">
                  {template.name}
                </h1>
                <span
                  className="rounded-full border px-2.5 py-1 text-[11px] font-medium"
                  style={{ borderColor: 'var(--mk-border)', color: 'var(--mk-muted)' }}
                >
                  {template.category}
                </span>
                {alreadyApplied ? (
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium"
                    style={{ background: 'color-mix(in srgb, var(--mk-accent) 14%, transparent)', color: 'var(--mk-accent)' }}
                  >
                    <Icon name="check" size={12} />
                    {t('web.preview.inUse')}
                  </span>
                ) : null}
              </div>
              <p className="mt-2 text-[15px] leading-7" style={{ color: 'var(--mk-muted)' }}>
                {template.tagline}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <Link
                to={`/menu-demo?template=${encodeURIComponent(template.id)}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border px-5 text-[13px] font-semibold transition hover:-translate-y-0.5"
                style={{ borderColor: 'var(--mk-border-strong)', color: 'var(--mk-text)' }}
              >
                <Icon name="external" size={14} />
                {t('web.preview.liveMenu')}
              </Link>
              <button
                type="button"
                onClick={() => customize(template.id)}
                className="mk-cta inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[13px] font-semibold transition hover:-translate-y-0.5"
              >
                {t('web.customize')}
                <Icon name="arrowRight" size={14} className="rtl:rotate-180" />
              </button>
            </div>
          </div>

          {/* details */}
          <section className="mt-8 grid gap-6 lg:grid-cols-[1.35fr_1fr]">
            <article
              className="rounded-[22px] border p-6 sm:p-7"
              style={{ background: 'var(--mk-surface)', borderColor: 'var(--mk-border)' }}
            >
              <span
                className="text-[10.5px] font-bold uppercase tracking-[.22em]"
                style={{ color: 'var(--mk-accent)' }}
              >
                {t('web.preview.aboutEyebrow')}
              </span>
              <h2 className="mt-3 text-[clamp(1.5rem,3vw,2.2rem)] font-semibold leading-tight tracking-[-.03em]">
                {template.name} — {template.tagline}
              </h2>
              <p className="mt-4 text-[15px] leading-7" style={{ color: 'var(--mk-muted)' }}>
                {template.description}
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border p-4" style={{ borderColor: 'var(--mk-border)', background: 'var(--mk-surface-2)' }}>
                  <div className="text-[11px] font-bold uppercase tracking-[.14em]" style={{ color: 'var(--mk-muted-2)' }}>
                    {t('web.preview.palette')}
                  </div>
                  <div className="mt-2.5 flex gap-1.5">
                    {template.chips.map((chip, i) => (
                      <span key={i} className="h-8 w-8 rounded-lg border border-black/10" style={{ backgroundColor: chip }} title={chip} />
                    ))}
                  </div>
                  <div className="mt-2 font-mono text-[10.5px] uppercase" style={{ color: 'var(--mk-muted-2)' }}>
                    {template.chips.join(' · ')}
                  </div>
                </div>

                <div className="rounded-2xl border p-4" style={{ borderColor: 'var(--mk-border)', background: 'var(--mk-surface-2)' }}>
                  <div className="text-[11px] font-bold uppercase tracking-[.14em]" style={{ color: 'var(--mk-muted-2)' }}>
                    {t('web.preview.typography')}
                  </div>
                  <div className="mt-2 space-y-1.5">
                    <div className="text-[15px]" style={{ fontFamily: heading?.stack }}>{t('web.preview.fontHeadings', { name: heading?.name ?? '' })}</div>
                    <div className="text-[13px]" style={{ fontFamily: body?.stack, color: 'var(--mk-muted)' }}>{t('web.preview.fontBody', { name: body?.name ?? '' })}</div>
                  </div>
                </div>

                <div className="rounded-2xl border p-4" style={{ borderColor: 'var(--mk-border)', background: 'var(--mk-surface-2)' }}>
                  <div className="text-[11px] font-bold uppercase tracking-[.14em]" style={{ color: 'var(--mk-muted-2)' }}>
                    {t('web.preview.sections')}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {template.defaultDesign.sections.filter((s) => s.enabled).map((s) => (
                      <span key={s.id} className="rounded-full border px-2.5 py-1 text-[11px] capitalize" style={{ borderColor: 'var(--mk-border)', color: 'var(--mk-muted)' }}>
                        {s.id}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => customize(template.id)}
                  className="mk-cta inline-flex min-h-11 items-center gap-2 rounded-full px-6 text-[13px] font-semibold transition hover:-translate-y-0.5"
                >
                  {t('web.preview.useTemplate')}
                  <Icon name="arrowRight" size={14} className="rtl:rotate-180" />
                </button>
                <Link
                  to="/templates"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border px-6 text-[13px] font-semibold transition hover:-translate-y-0.5"
                  style={{ borderColor: 'var(--mk-border-strong)', color: 'var(--mk-text)' }}
                >
                  <Icon name="arrowLeft" size={14} className="rtl:rotate-180" />
                  {t('web.preview.compareOthers')}
                </Link>
              </div>
            </article>

            <div className="space-y-5">
              <article className="overflow-hidden rounded-[22px] border" style={{ background: 'var(--mk-surface)', borderColor: 'var(--mk-border)' }}>
                <div className="border-b px-5 py-4" style={{ borderColor: 'var(--mk-border)' }}>
                  <h3 className="text-[14.5px] font-semibold">{t('web.preview.sampleTitle')}</h3>
                  <p className="mt-0.5 text-[12.5px]" style={{ color: 'var(--mk-muted)' }}>
                    {t('web.preview.sampleCounts', {
                      categories: template.sampleMenu.length,
                      dishes: template.sampleMenu.reduce((sum, c) => sum + c.items.length, 0),
                    })}
                  </p>
                </div>
                <ul className="max-h-[300px] divide-y overflow-y-auto thin-scroll" style={{ borderColor: 'var(--mk-border)' }}>
                  {template.sampleMenu.map((category) => (
                    <li key={category.id} className="px-5 py-3" style={{ borderColor: 'var(--mk-border)' }}>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[13.5px] font-semibold">{category.name}</span>
                        <span className="text-[11.5px]" style={{ color: 'var(--mk-muted-2)' }}>
                          {t('web.preview.itemsCount', { count: category.items.length })}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug" style={{ color: 'var(--mk-muted)' }}>
                        {category.items.slice(0, 3).map((i) => `${i.name} ${money(i.price)}`).join(' · ')}
                        {category.items.length > 3 ? ' …' : ''}
                      </p>
                    </li>
                  ))}
                </ul>
              </article>

              <article className="rounded-[22px] border p-5" style={{ background: 'var(--mk-surface)', borderColor: 'var(--mk-border)' }}>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-[14.5px] font-semibold">{t('web.preview.photoTitle')}</h3>
                  <span className="rounded-full border px-2.5 py-1 text-[11px]" style={{ borderColor: 'var(--mk-border)', color: 'var(--mk-muted)' }}>
                    {t('web.preview.bundled')}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {template.gallery.slice(0, 6).map((photo, i) => (
                    <img
                      key={i}
                      src={photo}
                      alt={t('web.preview.photoAlt', { name: template.name, index: i + 1 })}
                      loading="lazy"
                      className="aspect-square w-full rounded-lg border object-cover"
                      style={{ borderColor: 'var(--mk-border)' }}
                    />
                  ))}
                </div>
                <p className="mt-3 text-[12px] leading-relaxed" style={{ color: 'var(--mk-muted-2)' }}>
                  {t('web.preview.photoNote')}
                </p>
              </article>
            </div>
          </section>

          {/* small live preview peek */}
          <section className="mt-8">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-[15px] font-semibold">{t('common.preview')}</h2>
              <Link
                to={`/templates/${template.id}`}
                className="text-[13px] font-medium transition hover:opacity-80"
                style={{ color: 'var(--mk-accent)' }}
              >
                {t('web.preview.liveMenu')}
              </Link>
            </div>
            <div className="h-[420px] overflow-hidden rounded-[22px] border p-3" style={{ borderColor: 'var(--mk-border)', background: 'var(--mk-surface-2)' }}>
              <div className="h-full overflow-y-auto rounded-xl border thin-scroll" style={{ borderColor: 'var(--mk-border)', background: 'white' }}>
                <ScaledFrame width={1440}>
                  <RestaurantSite restaurant={preview} interactive={false} mode="preview" idPrefix="td-" />
                </ScaledFrame>
              </div>
            </div>
          </section>
        </div>
      </main>

      <MarketingFooter />
    </div>
  )
}
