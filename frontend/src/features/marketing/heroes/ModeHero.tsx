/**
 * The current marketing hero — static, editorial, mode-aware.
 *
 * Layout follows the approved design comp: generous headline on the start
 * side, a single tilted phone showing a real menu on the end side, two calm
 * floating cards. Every colour comes from the `.mk` CSS tokens, so the same
 * component renders in Noir / Light / Neon / Cream with no branching.
 *
 * Copy comes from the admin home content (`useHomeContent`), with i18n as the
 * fallback. `\n` makes a line break and `*text*` marks the accent span.
 */
import { motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Icon } from '../../../shared/ui/icons.tsx'
import { useI18n } from '../../../shared/i18n'
import { useHomeContentByLang } from '../../../shared/store/useHomeContent.ts'
import { getTemplate } from '../../../templates/data/templates.ts'
import MiniMenuScreen from './MiniMenuScreen.tsx'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

/** `"a *b* c"` → `["a ", "b", " c"]`-style fragments, accent = odd indexes. */
function accentParts(line: string) {
  return line.split(/\*([^*]+)\*/g)
}

function TitleLine({ line, className }: { line: string; className?: string }) {
  return (
    <span className={className}>
      {accentParts(line).map((part, index) =>
        index % 2 === 1 ? (
          <span key={index} style={{ color: 'var(--mk-accent)' }}>
            {part}
          </span>
        ) : (
          <span key={index}>{part}</span>
        )
      )}
    </span>
  )
}

export default function ModeHero() {
  const { t, lang } = useI18n()
  const reduce = useReducedMotion()
  const contentByLang = useHomeContentByLang()
  const hero = (contentByLang[lang]?.hero || contentByLang.en?.hero || {}) as Record<string, any>

  const rawTitle: string = hero.title || t('homeV2.titleA')
  const lines = rawTitle
    .replace(/\r/g, '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
  const titleLines = lines.length ? lines : [t('homeV2.titleA')]

  const sub: string = hero.sub || t('homeV2.heroSub')
  const cta: string = hero.cta || t('homeV2.primaryCta')

  const template = getTemplate('aurum-lounge')
  const featured = template?.sampleMenu?.[0]?.items?.[0]

  return (
    <section
      id="home"
      className="relative isolate overflow-hidden pb-14 pt-28 sm:pb-20 sm:pt-32 lg:pb-24 lg:pt-36"
      style={{ backgroundColor: 'var(--mk-bg)', color: 'var(--mk-text)' }}
    >
      {/* decorative layers */}
      <div aria-hidden className="mk-hero-grid pointer-events-none absolute inset-0 opacity-40" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(52% 55% at 76% 38%, var(--mk-glow), transparent 68%), radial-gradient(40% 45% at 12% 78%, var(--mk-glow), transparent 72%)',
        }}
      />

      <div className="page relative z-10 mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 md:grid-cols-[1.04fr_.96fr] md:gap-6">
          {/* ------------------------------ copy ------------------------------ */}
          <div className="mx-auto w-full max-w-[560px] text-center md:mx-0 md:text-start">
            <motion.h1
              initial={reduce ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease }}
              className="text-[clamp(2.35rem,5.6vw,4.15rem)] font-semibold leading-[1.08] tracking-[-.045em]"
            >
              {titleLines.map((line, index) => (
                <TitleLine key={index} line={line} className="block" />
              ))}
            </motion.h1>

            <motion.p
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.12, ease }}
              className="mx-auto mt-5 max-w-[430px] text-[15px] leading-7 sm:text-base md:mx-0"
              style={{ color: 'var(--mk-muted)' }}
            >
              {sub}
            </motion.p>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease }}
              className="mt-8 flex justify-center md:justify-start"
            >
              <Link
                to="/templates"
                className="mk-cta inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-7 text-sm font-semibold transition duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
                style={{ outlineColor: 'var(--mk-accent)' }}
              >
                {cta}
                <Icon name="arrowRight" size={16} className="rtl:rotate-180" />
              </Link>
            </motion.div>
          </div>

          {/* ---------------------------- visual ---------------------------- */}
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.94, y: 26 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.95, delay: 0.15, ease }}
            className="relative mx-auto w-full max-w-[380px] sm:max-w-[420px] md:mx-0 md:ms-auto"
          >
            {/* halo */}
            <div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-1/2 h-[86%] w-[86%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
              style={{ background: 'var(--mk-glow)' }}
            />
            {/* orbit ring with rotating units */}
            <div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-1/2 h-[92%] w-[92%] -translate-x-1/2 -translate-y-1/2"
            >
              <div className="absolute inset-0 rounded-full border" style={{ borderColor: 'var(--mk-border)' }} />
              <motion.div
                className="absolute inset-0"
                animate={reduce ? undefined : { rotate: 360 }}
                transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
              >
                {Array.from({ length: 24 }).map((_, i) => {
                  const angle = (i / 24) * 360
                  const big = i % 4 === 0
                  const size = big ? 8 : 3
                  return (
                    <span
                      key={i}
                      className="absolute left-1/2 top-0 h-full w-0"
                      style={{ transform: `rotate(${angle}deg)` }}
                    >
                      <span
                        className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full"
                        style={{
                          width: size,
                          height: size,
                          background: big ? 'var(--mk-accent)' : 'var(--mk-muted-2)',
                          opacity: big ? 0.95 : 0.45,
                          boxShadow: big ? '0 0 10px var(--mk-accent)' : undefined,
                        }}
                      />
                    </span>
                  )
                })}
              </motion.div>
              {/* inner counter ring */}
              <motion.div
                className="absolute inset-[8%]"
                animate={reduce ? undefined : { rotate: -360 }}
                transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
              >
                <div className="absolute inset-0 rounded-full border" style={{ borderColor: 'color-mix(in srgb, var(--mk-border) 55%, transparent)' }} />
                {Array.from({ length: 16 }).map((_, i) => {
                  const angle = (i / 16) * 360
                  const big = i % 4 === 0
                  return (
                    <span key={i} className="absolute left-1/2 top-0 h-full w-0" style={{ transform: `rotate(${angle}deg)` }}>
                      <span
                        className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full"
                        style={{
                          width: big ? 5 : 2,
                          height: big ? 5 : 2,
                          background: big ? 'var(--mk-accent-soft, var(--mk-accent))' : 'var(--mk-muted-2)',
                          opacity: big ? 0.7 : 0.3,
                        }}
                      />
                    </span>
                  )
                })}
              </motion.div>
            </div>

            <motion.div
              animate={reduce ? undefined : { y: [0, -6, 0] }}
              transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
              className="relative mx-auto w-[74%] rotate-[-5deg] sm:w-[72%]"
              style={{ filter: 'drop-shadow(0 45px 80px color-mix(in srgb, var(--mk-shadow) 70%, transparent))' }}
            >
              {/* iPhone frame */}
              <div
                className="relative rounded-[46px] border-[5px] p-[10px]"
                style={{
                  background: 'linear-gradient(180deg, #2a2a2e 0%, #141417 100%)',
                  borderColor: '#3a3a40',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,.14), inset 0 -1px 0 rgba(0,0,0,.4)',
                }}
              >
                {/* side button hint */}
                <span aria-hidden className="absolute -start-[7px] top-[22%] h-8 w-[3px] rounded-full bg-[#4a4a52]" />
                <span aria-hidden className="absolute -start-[7px] top-[32%] h-12 w-[3px] rounded-full bg-[#4a4a52]" />
                <span aria-hidden className="absolute -start-[7px] top-[40%] h-12 w-[3px] rounded-full bg-[#4a4a52]" />
                <span aria-hidden className="absolute -end-[7px] top-[30%] h-16 w-[3px] rounded-full bg-[#4a4a52]" />

                <div className="relative aspect-[9/19.5] overflow-hidden rounded-[36px] bg-black">
                  {/* Dynamic Island */}
                  <div
                    aria-hidden
                    className="absolute start-1/2 top-2.5 z-30 h-[28px] w-[92px] -translate-x-1/2 rounded-full bg-black sm:top-3 sm:h-[30px] sm:w-[100px]"
                  />
                  <MiniMenuScreen templateId="aurum-lounge" />
                  {/* screen gloss */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 z-20"
                    style={{ background: 'linear-gradient(135deg, rgba(255,255,255,.12) 0%, transparent 28%, transparent 100%)' }}
                  />
                </div>
              </div>
            </motion.div>

            {/* floating card — featured dish (start / bottom) */}
            {featured ? (
              <motion.div
                animate={reduce ? undefined : { y: [0, 7, 0] }}
                transition={{ duration: 9, delay: 0.6, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -start-1 bottom-[9%] z-20 flex w-[196px] items-center gap-3 rounded-2xl border p-2.5 shadow-xl backdrop-blur sm:w-[220px] sm:p-3"
                style={{
                  background: 'var(--mk-surface)',
                  borderColor: 'var(--mk-border)',
                  boxShadow: '0 26px 60px -28px var(--mk-shadow)',
                }}
              >
                <span className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-black/20 sm:h-12 sm:w-12">
                  {featured.image ? (
                    <img src={featured.image} alt="" className="h-full w-full object-cover" loading="lazy" />
                  ) : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12px] font-semibold sm:text-[13px]">
                    {featured.name}
                  </span>
                  <span
                    className="mt-0.5 block text-[11px] font-bold"
                    style={{ color: 'var(--mk-accent)' }}
                  >
                    ${Number(featured.price).toFixed(2)}
                  </span>
                </span>
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                  style={{ background: 'var(--mk-accent)', color: 'var(--mk-accent-text)' }}
                >
                  <Icon name="check" size={14} />
                </span>
              </motion.div>
            ) : null}

            {/* floating card — live editing (end / top) */}
            <motion.div
              animate={reduce ? undefined : { y: [0, -8, 0] }}
              transition={{ duration: 10, delay: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -end-1 top-[12%] z-20 flex items-center gap-2.5 rounded-2xl border px-3 py-2.5 shadow-xl backdrop-blur sm:px-3.5"
              style={{
                background: 'var(--mk-surface)',
                borderColor: 'var(--mk-border)',
                boxShadow: '0 26px 60px -28px var(--mk-shadow)',
              }}
            >
              <span className="relative flex h-2 w-2">
                <span
                  className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-70"
                  style={{ background: 'var(--mk-accent)' }}
                />
                <span
                  className="relative inline-flex h-2 w-2 rounded-full"
                  style={{ background: 'var(--mk-accent)' }}
                />
              </span>
              <span className="text-[11px] font-semibold sm:text-[12px]">{t('homeV2.live')}</span>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
