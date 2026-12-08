import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Icon } from '../../shared/ui/icons.tsx'
import { MarketingHeader } from '../../shared/chrome/MarketingHeader.tsx'
import { RestaurantSite } from '../../templates/site/RestaurantSite.tsx'
import { useCustomize } from '../../shared/lib/hooks.ts'
import { buildTemplatePreviewRestaurant, getTemplate, hasTemplate } from '../../templates/data/templates.ts'
import { useTemplateList } from '../../templates/data/useTemplateList.ts'
import { usePlatformStore } from '../../shared/store/usePlatform.ts'
import { useI18n } from '../../shared/i18n'
import { MARKETING_MODES, useMarketingMode } from './theme/marketingMode.ts'

export default function TemplatePreview() {
  const { t } = useI18n()
  const mode = useMarketingMode((s) => s.mode)
  const { id = '' } = useParams()
  const exists = hasTemplate(id)
  const template = getTemplate(id)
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
      </div>
    )
  }

  const bg = MARKETING_MODES.find((m) => m.id === mode)?.swatch[0] ?? '#0a0a0b'

  return (
    <div className="min-h-screen" style={{ background: bg }}>
      <div className="mk" data-mk-theme={mode}>
        <MarketingHeader themeEnabled />
      </div>

      {/* live menu preview */}
      <main className="pt-[72px]">
        <RestaurantSite restaurant={preview} interactive mode="site" idPrefix="tp-" />

        {/* bottom details button - at the very end */}
        <div className="mk border-t px-4 py-10 sm:py-14" data-mk-theme={mode} style={{ borderColor: 'var(--mk-border)', background: 'var(--mk-bg)' }}>
          <div className="mx-auto flex max-w-[1320px] justify-center">
            <Link
              to={`/templates/${template.id}/details`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border px-6 text-[13px] font-semibold transition hover:-translate-y-0.5"
              style={{ borderColor: 'var(--mk-border-strong)', color: 'var(--mk-text)', background: 'var(--mk-surface)' }}
            >
              <Icon name="info" size={15} className="text-[var(--mk-accent)]" />
              {t('web.preview.viewDetails')}
              <Icon name="arrowRight" size={14} className="rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </main>

      {/* fixed customize button - always visible */}
      <div className="mk" data-mk-theme={mode}>
        <button
          type="button"
          onClick={() => customize(template.id)}
          className="mk-cta fixed bottom-5 end-4 z-[60] inline-flex min-h-12 items-center gap-2 rounded-full px-5 text-[13px] font-semibold shadow-lg transition hover:-translate-y-0.5 sm:bottom-6 sm:end-6 sm:px-6"
        >
          <Icon name="pencil" size={15} />
          {t('web.customize')}
        </button>
      </div>
    </div>
  )
}
