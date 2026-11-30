import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../../shared/ui/icons.tsx'
import { MarketingFooter } from '../../shared/chrome/MarketingFooter.tsx'
import { MarketingHeader } from '../../shared/chrome/MarketingHeader.tsx'
import { EmptyState } from '../../shared/ui/ui.tsx'
import { useCustomize } from '../../shared/lib/hooks.ts'
import { TEMPLATE_CATEGORIES } from '../../templates/data/templates.ts'
import { useTemplateList } from '../../templates/data/useTemplateList.ts'

import { useI18n } from '../../shared/i18n'
import type { TemplateCategory } from '../../shared/lib/types.ts'
import { useMarketingMode } from './theme/marketingMode.ts'

type SortId = 'featured' | 'az' | 'category'

export default function Templates() {
  const { t } = useI18n()
  const mode = useMarketingMode((s) => s.mode)
  const customize = useCustomize()
  const templates = useTemplateList()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<(typeof TEMPLATE_CATEGORIES)[number]>('All')
  const [sort, setSort] = useState<SortId>('featured')

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = templates.filter((template) => {
      const matchesCategory = category === 'All' || template.category === category
      if (!matchesCategory) return false
      if (!q) return true
      const haystack = [
        template.name,
        template.category,
        template.tagline,
        template.description,
        template.personality,
        ...template.tags,
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })

    if (sort === 'az') return [...filtered].sort((a, b) => a.name.localeCompare(b.name))
    if (sort === 'category') return [...filtered].sort((a, b) => a.category.localeCompare(b.category))
    return [...filtered].sort((a, b) => Number(b.featured) - Number(a.featured))
  }, [query, category, sort, templates])

  const reset = () => {
    setQuery('')
    setCategory('All')
    setSort('featured')
  }

  return (
    <div className="mk mc-home min-h-screen" data-mk-theme={mode}>
      <MarketingHeader themeEnabled />

      <main>
        {/* -------------------------------- head -------------------------------- */}
        <section className="relative overflow-hidden pb-12 pt-[124px] sm:pt-[136px]">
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
                {t('web.templates.eyebrow')}
              </span>
              <h1 className="mt-5 text-[clamp(2.1rem,5.2vw,3.8rem)] font-semibold leading-[1.04] tracking-[-.045em]">
                {t('web.templates.headlineCount', { count: templates.length })}
                <br />
                <span style={{ color: 'var(--mk-accent)' }}>{t('web.templates.headlineEditable')}</span>
              </h1>
              <p
                className="mt-4 max-w-xl text-[15px] leading-7 sm:text-[16px]"
                style={{ color: 'var(--mk-muted)' }}
              >
                {t('web.templates.sub')}
              </p>
            </div>

            {/* controls */}
            <div className="mt-9 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full max-w-md">
                <span
                  className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--mk-muted-2)' }}
                >
                  <Icon name="search" size={17} />
                </span>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('web.templates.searchPh')}
                  aria-label={t('web.templates.searchAria')}
                  className="h-12 w-full rounded-full border ps-11 pe-11 text-[14.5px] outline-none transition focus:ring-4"
                  style={{
                    background: 'var(--mk-surface)',
                    borderColor: 'var(--mk-border)',
                    color: 'var(--mk-text)',
                    // @ts-expect-error css var for ring
                    '--tw-ring-color': 'color-mix(in srgb, var(--mk-accent) 20%, transparent)',
                  }}
                />
                {query ? (
                  <button
                    type="button"
                    aria-label={t('web.templates.clearAria')}
                    onClick={() => setQuery('')}
                    className="absolute end-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full transition"
                    style={{ color: 'var(--mk-muted)' }}
                  >
                    <Icon name="x" size={15} />
                  </button>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="me-1 text-[12.5px]" style={{ color: 'var(--mk-muted-2)' }}>
                  {t('web.templates.resultsOf', { shown: results.length, total: templates.length })}
                </span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortId)}
                  aria-label={t('web.templates.sortAria')}
                  className="h-10 rounded-full border px-4 text-[13px] font-medium outline-none transition"
                  style={{
                    background: 'var(--mk-surface)',
                    borderColor: 'var(--mk-border)',
                    color: 'var(--mk-text)',
                  }}
                >
                  <option value="featured">{t('web.templates.sortFeatured')}</option>
                  <option value="az">{t('web.templates.sortAz')}</option>
                  <option value="category">{t('web.templates.sortCategory')}</option>
                </select>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {TEMPLATE_CATEGORIES.map((item) => {
                const active = category === item
                const count =
                  item === 'All'
                    ? templates.length
                    : templates.filter((tpl) => tpl.category === (item as TemplateCategory)).length
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(item)}
                    className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[13px] font-medium transition"
                    style={
                      active
                        ? { background: 'var(--mk-accent)', borderColor: 'var(--mk-accent)', color: 'var(--mk-accent-text)' }
                        : { background: 'var(--mk-surface)', borderColor: 'var(--mk-border)', color: 'var(--mk-muted)' }
                    }
                  >
                    {item}
                    <span className="text-[11px]" style={{ opacity: 0.72 }}>
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </section>

        {/* -------------------------------- grid -------------------------------- */}
        <section className="pb-14 sm:pb-20">
          <div className="page mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8">
            {results.length === 0 ? (
              <div className="rounded-2xl border p-6" style={{ borderColor: 'var(--mk-border)', background: 'var(--mk-surface)' }}>
                <EmptyState
                  icon="search"
                  title={t('web.templates.emptyTitle')}
                  message={
                    category !== 'All'
                      ? t('web.templates.emptyMsgCategory', { query, category })
                      : t('web.templates.emptyMsg', { query })
                  }
                  action={
                    <button
                      type="button"
                      onClick={reset}
                      className="mk-cta inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold"
                    >
                      <Icon name="refresh" size={14} />
                      {t('web.templates.clearFilters')}
                    </button>
                  }
                />
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {results.map((template) => (
                  <article
                    key={template.id}
                    className="group flex flex-col overflow-hidden rounded-[22px] border transition duration-300 hover:-translate-y-1"
                    style={{
                      background: 'var(--mk-surface)',
                      borderColor: 'var(--mk-border)',
                      boxShadow: '0 18px 50px -40px var(--mk-shadow)',
                    }}
                  >
                    <Link
                      to={`/templates/${template.id}`}
                      className="relative block aspect-[16/11] overflow-hidden"
                      style={{ background: 'var(--mk-surface-2)' }}
                      aria-label={t('web.templates.previewAria', { name: template.name })}
                    >
                      <img
                        src={template.previewImage}
                        alt={t('web.templates.previewAlt', { name: template.name })}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                      />
                      <img
                        src={template.gallery[0] ?? template.heroImage}
                        alt=""
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-700 group-hover:scale-[1.04] group-hover:opacity-100"
                      />
                      <span className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-black/15" />

                      <span className="absolute start-4 top-4 flex flex-wrap gap-2">
                        {template.custom ? (
                          <span
                            className="rounded-full px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[.08em]"
                            style={{ background: 'var(--mk-accent)', color: 'var(--mk-accent-text)' }}
                          >
                            {t('web.templates.badgeNew')}
                          </span>
                        ) : null}
                        {template.featured ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 text-[10.5px] font-semibold text-white backdrop-blur-sm">
                            <Icon name="star" size={11} />
                            {t('web.templates.badgeFeatured')}
                          </span>
                        ) : null}
                        <span className="rounded-full bg-black/35 px-2.5 py-1 text-[10.5px] font-medium text-white/90 backdrop-blur-sm">
                          {template.category}
                        </span>
                      </span>

                      <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                        <span className="min-w-0 text-white">
                          <span className="block truncate text-[18px] font-semibold leading-tight">
                            {template.name}
                          </span>
                          <span className="block truncate text-[12px] text-white/78">{template.personality}</span>
                        </span>
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition group-hover:scale-105"
                          style={{ background: 'var(--mk-accent)', color: 'var(--mk-accent-text)' }}
                        >
                          <Icon name="arrowUpRight" size={16} />
                        </span>
                      </span>

                      <span className="absolute end-4 top-4 flex gap-1.5">
                        {template.chips.map((chip, i) => (
                          <span
                            key={i}
                            className="h-5 w-5 rounded-full border border-white/45 shadow-sm"
                            style={{ backgroundColor: chip }}
                          />
                        ))}
                      </span>
                    </Link>

                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-[14px] leading-6" style={{ color: 'var(--mk-muted)' }}>
                        {template.tagline}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {template.tags.slice(0, 4).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border px-2.5 py-1 text-[11.5px]"
                            style={{ borderColor: 'var(--mk-border)', color: 'var(--mk-muted)' }}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div
                        className="mt-4 flex items-center gap-4 border-t pt-3.5 text-[12px]"
                        style={{ borderColor: 'var(--mk-border)', color: 'var(--mk-muted-2)' }}
                      >
                        <span className="flex items-center gap-1.5">
                          <Icon name="utensils" size={13} />
                          {t('web.templates.sectionsCount', { count: template.sampleMenu.length })}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Icon name="users" size={13} />
                          {template.custom
                            ? t('web.templates.justAdded')
                            : t('web.templates.usesCount', { count: template.usageCount.toLocaleString() })}
                        </span>
                      </div>

                      <div className="mt-4 flex gap-2">
                        <Link
                          to={`/templates/${template.id}`}
                          className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-full border px-3 text-[13px] font-semibold transition hover:-translate-y-0.5"
                          style={{ borderColor: 'var(--mk-border-strong)', color: 'var(--mk-text)' }}
                        >
                          <Icon name="eye" size={14} />
                          {t('common.preview')}
                        </Link>
                        <button
                          type="button"
                          onClick={() => customize(template.id)}
                          className="mk-cta inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-full px-3 text-[13px] font-semibold transition hover:-translate-y-0.5"
                        >
                          {t('web.customize')}
                          <Icon name="arrowRight" size={14} className="rtl:rotate-180" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* -------------------------------- CTA --------------------------------- */}
        <section className="pb-16 sm:pb-20">
          <div className="page mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8">
            <div
              className="relative overflow-hidden rounded-[26px] border px-6 py-12 text-center sm:px-10"
              style={{ background: 'var(--mk-surface)', borderColor: 'var(--mk-border)' }}
            >
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{ background: 'radial-gradient(55% 80% at 50% 0%, var(--mk-glow), transparent 72%)' }}
              />
              <div className="relative z-10">
                <span
                  className="text-[10.5px] font-bold uppercase tracking-[.22em]"
                  style={{ color: 'var(--mk-accent)' }}
                >
                  {t('web.templates.ctaEyebrow')}
                </span>
                <h2 className="mx-auto mt-4 max-w-2xl text-[clamp(1.7rem,4vw,2.8rem)] font-semibold leading-[1.08] tracking-[-.04em]">
                  {t('web.templates.ctaHeadline')}
                </h2>
                <p
                  className="mx-auto mt-4 max-w-xl text-[14.5px] leading-7"
                  style={{ color: 'var(--mk-muted)' }}
                >
                  {t('web.templates.ctaSub')}
                </p>
                <div className="mt-7 flex flex-wrap justify-center gap-3">
                  <Link
                    to="/dashboard/editor"
                    className="mk-cta inline-flex min-h-11 items-center gap-2 rounded-full px-6 text-[13px] font-semibold transition hover:-translate-y-0.5"
                  >
                    <Icon name="layout" size={15} />
                    {t('web.templates.ctaEditor')}
                  </Link>
                  <Link
                    to="/dashboard"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border px-6 text-[13px] font-semibold transition hover:-translate-y-0.5"
                    style={{ borderColor: 'var(--mk-border-strong)', color: 'var(--mk-text)' }}
                  >
                    <Icon name="home" size={15} />
                    {t('web.templates.ctaDashboard')}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  )
}
