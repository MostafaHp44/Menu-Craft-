/**
 * Navbar lab — a standalone preview page for the navbar redesign.
 *
 * Nothing here is used by the live site yet. Every concept is rendered inside a
 * real `.mk` frame so it reacts to the marketing mode tokens exactly like the
 * production header will once one of them is promoted.
 *
 * Route: /navbar-lab
 */
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../../shared/ui/icons.tsx'
import { Wordmark } from '../../shared/ui/icons.tsx'
import { TEMPLATES } from '../../templates/data/templates.ts'
import {
  MARKETING_MODES,
  type MarketingMode,
  modeLabel,
} from './theme/marketingMode.ts'

/* ------------------------------------------------------------------ */
/*  shared bits                                                       */
/* ------------------------------------------------------------------ */

const LINKS = ['Templates', 'Plans'] as const

function NavLinks({ className = '', active = 'Templates' }: { className?: string; active?: string }) {
  return (
    <nav className={className} aria-label="Preview navigation">
      {LINKS.map((label) => (
        <span
          key={label}
          className="cursor-pointer rounded-full px-3 py-1.5 text-[13px] font-medium transition hover:opacity-100"
          style={{ color: label === active ? 'var(--mk-text)' : 'var(--mk-muted)' }}
        >
          {label}
        </span>
      ))}
    </nav>
  )
}

function Cta({ small = false }: { small?: boolean }) {
  return (
    <span
      className={`mk-cta inline-flex cursor-pointer items-center gap-1.5 rounded-full font-semibold ${
        small ? 'px-3.5 py-1.5 text-[12px]' : 'px-4 py-2 text-[13px]'
      }`}
    >
      Get started
      <Icon name="arrowRight" size={13} />
    </span>
  )
}

function LangPill() {
  return (
    <span
      className="inline-flex items-center gap-0.5 rounded-full border px-1 py-0.5 text-[11px] font-semibold"
      style={{ borderColor: 'var(--mk-border)', color: 'var(--mk-muted)' }}
    >
      <span className="rounded-full px-1.5 py-0.5" style={{ background: 'var(--mk-surface-2)', color: 'var(--mk-text)' }}>
        EN
      </span>
      <span className="px-1">ع</span>
      <span className="px-1">ک</span>
    </span>
  )
}

function ThemeIcon() {
  return (
    <span
      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition"
      style={{ borderColor: 'var(--mk-border)', color: 'var(--mk-text)' }}
      title="Theme"
    >
      <Icon name="palette" size={15} />
    </span>
  )
}

function Burger() {
  return (
    <span
      className="inline-flex h-8 w-8 items-center justify-center rounded-full border md:hidden"
      style={{ borderColor: 'var(--mk-border)', color: 'var(--mk-text)' }}
    >
      <Icon name="menu" size={15} />
    </span>
  )
}

/* ------------------------------------------------------------------ */
/*  the five concepts                                                 */
/* ------------------------------------------------------------------ */

function FloatingPill() {
  return (
    <div className="absolute inset-x-0 top-0 z-20 px-4 pt-4">
      <div
        className="mx-auto flex max-w-[780px] items-center justify-between gap-3 rounded-full border px-3 py-2 backdrop-blur-xl"
        style={{
          background: 'color-mix(in srgb, var(--mk-bg) 74%, transparent)',
          borderColor: 'var(--mk-border)',
          boxShadow: '0 18px 40px -26px var(--mk-shadow)',
        }}
      >
        <Wordmark />
        <NavLinks className="hidden items-center gap-0.5 md:flex" />
        <div className="flex items-center gap-1.5">
          <ThemeIcon />
          <span className="hidden sm:inline"><LangPill /></span>
          <Cta small />
          <Burger />
        </div>
      </div>
    </div>
  )
}

function SplitEditorial() {
  return (
    <div
      className="absolute inset-x-0 top-0 z-20 border-b px-4 py-3.5"
      style={{ borderColor: 'var(--mk-border)', background: 'color-mix(in srgb, var(--mk-bg) 82%, transparent)' }}
    >
      <div className="mx-auto grid max-w-[820px] grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div className="flex items-center gap-1">
          <NavLinks className="hidden items-center gap-0.5 md:flex" active="Templates" />
        </div>
        <Wordmark />
        <div className="flex items-center justify-end gap-2">
          <ThemeIcon />
          <span className="hidden md:inline"><LangPill /></span>
          <span className="hidden md:inline"><Cta small /></span>
          <Burger />
        </div>
      </div>
    </div>
  )
}

function SegmentedGlass() {
  return (
    <div className="absolute inset-x-0 top-0 z-20 px-4 pt-4">
      <div
        className="mx-auto flex max-w-[800px] items-center justify-between gap-3 rounded-full border px-2.5 py-1.5 backdrop-blur-xl"
        style={{
          background: 'color-mix(in srgb, var(--mk-surface) 80%, transparent)',
          borderColor: 'var(--mk-border)',
          boxShadow: '0 18px 40px -26px var(--mk-shadow)',
        }}
      >
        <Wordmark />
        <div
          className="hidden items-center gap-1 rounded-full border p-1 md:flex"
          style={{ borderColor: 'var(--mk-border)' }}
        >
          {LINKS.map((label, index) => (
            <span
              key={label}
              className="cursor-pointer rounded-full px-3 py-1.5 text-[12.5px] font-medium transition"
              style={
                index === 0
                  ? { background: 'var(--mk-accent)', color: 'var(--mk-accent-text)' }
                  : { color: 'var(--mk-muted)' }
              }
            >
              {label}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <ThemeIcon />
          <LangPill />
          <Burger />
        </div>
      </div>
    </div>
  )
}

function MegaNav() {
  return (
    <div
      className="group/mega absolute inset-x-0 top-0 z-20 border-b px-4 py-3"
      style={{ borderColor: 'var(--mk-border)', background: 'color-mix(in srgb, var(--mk-bg) 88%, transparent)' }}
    >
      <div className="mx-auto flex max-w-[820px] items-center justify-between gap-4">
        <Wordmark />

        <nav className="hidden items-center gap-1 md:flex">
          <span
            className="flex cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-[13px] font-semibold"
            style={{ color: 'var(--mk-text)' }}
          >
            Templates
            <Icon name="arrowRight" size={11} className="rotate-90" />
          </span>
          {LINKS.slice(1).map((label) => (
            <span key={label} className="cursor-pointer px-3 py-1.5 text-[13px] font-medium" style={{ color: 'var(--mk-muted)' }}>
              {label}
            </span>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <ThemeIcon />
          <Cta small />
          <Burger />
        </div>
      </div>

      {/* mega panel — opens on hover */}
      <div
        className="pointer-events-none absolute inset-x-0 top-full mx-auto hidden max-w-[820px] translate-y-1 px-4 opacity-0 transition duration-200 group-hover/mega:pointer-events-auto group-hover/mega:translate-y-0 group-hover/mega:opacity-100 md:block"
      >
        <div
          className="mt-2 grid grid-cols-4 gap-3 rounded-2xl border p-3 shadow-2xl"
          style={{ background: 'var(--mk-surface)', borderColor: 'var(--mk-border)' }}
        >
          {TEMPLATES.slice(0, 4).map((template) => (
            <div key={template.id} className="overflow-hidden rounded-xl border" style={{ borderColor: 'var(--mk-border)' }}>
              <img src={template.previewImage} alt="" className="h-16 w-full object-cover" />
              <div className="px-2 py-1.5 text-[11px] font-medium" style={{ color: 'var(--mk-text)' }}>
                {template.name}
              </div>
            </div>
          ))}
          <div className="col-span-4 text-[11px]" style={{ color: 'var(--mk-muted)' }}>
            Browse all templates →
          </div>
        </div>
      </div>
    </div>
  )
}

function ScrollAware() {
  return (
    <div
      className="absolute inset-x-0 top-0 z-20 border-b px-4 py-2"
      style={{ borderColor: 'var(--mk-border)', background: 'color-mix(in srgb, var(--mk-bg) 92%, transparent)' }}
    >
      <div className="mx-auto flex max-w-[820px] items-center justify-between gap-3">
        <span className="text-[13px] font-semibold" style={{ color: 'var(--mk-text)' }}>
          Digital <span style={{ color: 'var(--mk-accent)' }}>Menu</span>
        </span>
        <div className="flex items-center gap-2">
          <NavLinks className="hidden items-center gap-0.5 md:flex" />
          <LangPill />
          <Cta small />
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[2px]" style={{ background: 'var(--mk-border)' }}>
        <div className="h-full w-[38%]" style={{ background: 'var(--mk-accent)' }} />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  mock page inside every frame                                      */
/* ------------------------------------------------------------------ */

function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="relative h-[330px] overflow-hidden rounded-xl border" style={{ borderColor: 'var(--mk-border)' }}>
      <div className="absolute inset-0" style={{ background: 'var(--mk-bg)' }} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(50% 55% at 74% 42%, var(--mk-glow), transparent 70%)' }}
      />
      <div className="pointer-events-none absolute inset-0 opacity-30" style={{
        backgroundImage: 'linear-gradient(var(--mk-border) 1px, transparent 1px), linear-gradient(90deg, var(--mk-border) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
        maskImage: 'radial-gradient(ellipse at 70% 45%, #000 8%, transparent 70%)',
      }} />

      {children}

      {/* fake hero content */}
      <div className="absolute left-6 top-[92px] max-w-[300px] sm:left-8 sm:top-[104px]">
        <div className="text-[clamp(1.35rem,2.6vw,2rem)] font-semibold leading-[1.12] tracking-[-.04em]" style={{ color: 'var(--mk-text)' }}>
          Turn Your Menu
          <br />
          Into a Stunning
          <br />
          <span style={{ color: 'var(--mk-accent)' }}>Digital Experience.</span>
        </div>
        <p className="mt-3 max-w-[240px] text-[11.5px] leading-5" style={{ color: 'var(--mk-muted)' }}>
          Modern templates. Easy customization. A better dining experience.
        </p>
        <span className="mk-cta mt-4 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[11.5px] font-semibold">
          Explore Templates <Icon name="arrowRight" size={12} />
        </span>
      </div>

      {/* fake phone */}
      <div
        className="absolute -right-6 top-[74px] h-[290px] w-[140px] rotate-[-6deg] rounded-[26px] border-[5px] sm:right-6"
        style={{ borderColor: 'var(--mk-border-strong)', background: 'var(--mk-surface-2)' }}
      >
        <div className="m-1 h-[calc(100%-8px)] overflow-hidden rounded-[20px]" style={{ background: 'var(--mk-surface)' }}>
          <div className="h-9 w-full" style={{ background: 'var(--mk-accent)', opacity: 0.85 }} />
          <div className="space-y-2 p-2">
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="flex items-center gap-2">
                <span className="h-7 w-7 shrink-0 rounded-md" style={{ background: 'var(--mk-surface-2)' }} />
                <span className="flex-1 space-y-1">
                  <span className="block h-1.5 w-3/4 rounded-full" style={{ background: 'var(--mk-border-strong)' }} />
                  <span className="block h-1.5 w-1/3 rounded-full" style={{ background: 'var(--mk-border)' }} />
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  mobile shape of the chosen concept (#3 Segmented Glass)            */
/* ------------------------------------------------------------------ */

function MobileGlass({ open = false }: { open?: boolean }) {
  return (
    <div
      className="relative mx-auto w-full max-w-[320px] overflow-hidden rounded-[26px] border"
      style={{ borderColor: 'var(--mk-border)', background: 'var(--mk-bg)', height: open ? 470 : 190 }}
    >
      <div className="absolute inset-0" style={{ background: 'var(--mk-bg)' }} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(70% 55% at 60% 8%, var(--mk-glow), transparent 72%)' }}
      />

      {/* top bar */}
      <div
        className="relative z-10 flex h-[58px] items-center justify-between gap-2 px-3"
        style={{ borderBottom: open ? '1px solid var(--mk-border)' : '1px solid transparent' }}
      >
        <span className="whitespace-nowrap text-[13px] font-semibold" style={{ color: 'var(--mk-text)' }}>
          Digital <span style={{ color: 'var(--mk-accent)' }}>Menu</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border"
            style={{ borderColor: 'var(--mk-border)', color: 'var(--mk-text)' }}
          >
            <Icon name="palette" size={14} />
          </span>
          <span
            className={open ? 'inline-flex h-8 w-8 items-center justify-center rounded-full' : 'inline-flex h-8 w-8 items-center justify-center rounded-full'}
            style={
              open
                ? { background: 'var(--mk-accent)', color: 'var(--mk-accent-text)' }
                : { border: '1px solid var(--mk-border)', color: 'var(--mk-text)' }
            }
          >
            <Icon name={open ? 'x' : 'menu'} size={15} />
          </span>
        </span>
      </div>

      {open ? (
        <div className="relative z-10 px-4 pt-1">
          {['Templates', 'Plans'].map((label, index) => (
            <div
              key={label}
              className="py-3 text-[14px] font-medium"
              style={{
                color: index === 0 ? 'var(--mk-accent)' : 'var(--mk-text)',
                borderBottom: '1px solid var(--mk-border)',
              }}
            >
              {label}
            </div>
          ))}
          <div className="py-3 text-[14px] font-medium" style={{ color: 'var(--mk-text)', borderBottom: '1px solid var(--mk-border)' }}>
            Sign in
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[.16em]" style={{ color: 'var(--mk-muted)' }}>
              Language
            </span>
            <span
              className="inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-[12px] font-semibold"
              style={{ borderColor: 'var(--mk-border)', color: 'var(--mk-text)' }}
            >
              <Icon name="globe" size={12} className="opacity-60" /> EN
              <Icon name="chevronDown" size={11} className="opacity-60" />
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            {['Noir', 'Light', 'Neon', 'Cream'].map((label, index) => (
              <span
                key={label}
                className="flex items-center gap-2 rounded-xl border px-2.5 py-2 text-[12px] font-medium"
                style={{
                  borderColor: index === 0 ? 'var(--mk-accent)' : 'var(--mk-border)',
                  color: 'var(--mk-text)',
                  background: index === 0 ? 'var(--mk-surface-2)' : 'transparent',
                }}
              >
                <span
                  className="h-5 w-5 shrink-0 rounded-full"
                  style={{ background: MARKETING_MODES[index].swatch[2] }}
                />
                {label}
              </span>
            ))}
          </div>

          <span className="mk-cta mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-[13px] font-semibold">
            Get started <Icon name="arrowRight" size={13} />
          </span>
        </div>
      ) : (
        <div className="relative z-10 px-4 pt-6">
          <div className="text-[19px] font-semibold leading-[1.15] tracking-[-.03em]" style={{ color: 'var(--mk-text)' }}>
            Turn Your Menu
            <br />
            Into a Stunning
            <br />
            <span style={{ color: 'var(--mk-accent)' }}>Digital Experience.</span>
          </div>
        </div>
      )}
    </div>
  )
}



function SwitcherVariant({ kind }: { kind: 'icon' | 'text' | 'floating' }) {
  return (
    <div className="relative h-[150px] overflow-hidden rounded-xl border" style={{ borderColor: 'var(--mk-border)', background: 'var(--mk-bg)' }}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(60% 80% at 80% 20%, var(--mk-glow), transparent 70%)' }}
      />
      <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2 rounded-full border px-3 py-2" style={{ borderColor: 'var(--mk-border)', background: 'var(--mk-surface)' }}>
        <span className="whitespace-nowrap text-[12.5px] font-semibold" style={{ color: 'var(--mk-text)' }}>
          Digital <span style={{ color: 'var(--mk-accent)' }}>Menu</span>
        </span>
        <div className="flex items-center gap-1.5">
          {kind === 'icon' ? <ThemeIcon /> : null}
          {kind === 'text' ? (
            <span className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap" style={{ borderColor: 'var(--mk-border)', color: 'var(--mk-text)' }}>
              <Icon name="palette" size={12} /> Theme
            </span>
          ) : null}
          <span className="mk-cta inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap">
            Get started
          </span>
        </div>
      </div>

      {kind === 'floating' ? (
        <span
          className="absolute bottom-3 end-3 inline-flex h-10 w-10 items-center justify-center rounded-full shadow-lg"
          style={{ background: 'var(--mk-accent)', color: 'var(--mk-accent-text)' }}
          title="Theme"
        >
          <Icon name="palette" size={17} />
        </span>
      ) : null}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  the lab page                                                      */
/* ------------------------------------------------------------------ */

const CONCEPTS: Array<{ id: string; name: string; note: string; render: () => ReactNode; best: string }> = [
  { id: 'floating-pill', name: '1 · Floating Pill', note: 'بار عائم منفصل، blur، بياخد شكل كبسولة. الأنضف والأقرب للتصميم.', render: () => <FloatingPill />, best: 'Noir · Light' },
  { id: 'split-editorial', name: '2 · Split Editorial', note: 'اللوجو في النص واللينكات حواليه — إحساس مجلات ومطاعم فاخرة.', render: () => <SplitEditorial />, best: 'Noir · Cream' },
  { id: 'segmented-glass', name: '3 · Segmented Glass', note: 'اللينكات جوه كبسولة، والنشط بياخد لون الأكسنت.', render: () => <SegmentedGlass />, best: 'Neon · Light' },
  { id: 'mega-nav', name: '4 · Mega Nav', note: 'قف على Templates تفتح لوحة بمصغّرات القوالب. (جرّب الـ hover)', render: () => <MegaNav />, best: 'All' },
  { id: 'scroll-aware', name: '5 · Scroll-Aware Minimal', note: 'النسخة المدمجة بعد السكرول + خط تقدّم بلون الأكسنت.', render: () => <ScrollAware />, best: 'All' },
]

export default function NavbarLab() {
  const [mode, setMode] = useState<MarketingMode>('noir')
  const [compare, setCompare] = useState(false)

  const frameFor = (concept: (typeof CONCEPTS)[number], frameMode: MarketingMode) => (
    <div key={frameMode}>
      <div className="mk" data-mk-theme={frameMode} dir="ltr">
        <Frame>{concept.render()}</Frame>
      </div>
      {compare ? (
        <p className="mt-1.5 text-[11px] font-medium text-white/45">{modeLabel(MARKETING_MODES.find((m) => m.id === frameMode)!, 'en')}</p>
      ) : null}
    </div>
  )

  return (
    <div dir="ltr" className="min-h-screen bg-[#0b0b0d] pb-24 text-white">
      {/* toolbar */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0b0b0d]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.22em] text-white/35">Design lab</p>
            <h1 className="text-[15px] font-semibold">Navbar concepts</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1">
              {MARKETING_MODES.map((meta) => (
                <button
                  key={meta.id}
                  type="button"
                  onClick={() => setMode(meta.id)}
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11.5px] font-medium transition ${
                    mode === meta.id ? 'bg-white text-black' : 'text-white/60 hover:text-white'
                  }`}
                >
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: meta.swatch[2] }} />
                  {modeLabel(meta, 'en')}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setCompare((v) => !v)}
              className={`rounded-full border px-3 py-1.5 text-[11.5px] font-medium transition ${
                compare ? 'border-white/70 bg-white text-black' : 'border-white/15 text-white/70 hover:text-white'
              }`}
            >
              Compare all modes
            </button>

            <Link
              to="/"
              className="rounded-full border border-white/15 px-3 py-1.5 text-[11.5px] font-medium text-white/70 transition hover:text-white"
            >
              ← Back to site
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6">
        <p className="max-w-2xl text-[13px] leading-6 text-white/50">
          كل نسخة شغالة بجد جوّه صفحة مصغّرة، وبتقرأ نفس توكنز المودات — يعني اللي هتشوفه هنا هو نفسه
          اللي هيطلع في الموقع. جرّب الـ hover على القوائم، وبدّل المودات من فوق.
        </p>

        {CONCEPTS.map((concept) => (
          <section key={concept.id} className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="text-[15px] font-semibold">{concept.name}</h2>
                <p className="mt-1 max-w-xl text-[12.5px] leading-5 text-white/45">{concept.note}</p>
              </div>
              <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10.5px] text-white/45">
                أفضل مع: {concept.best}
              </span>
            </div>

            {compare ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {MARKETING_MODES.map((meta) => frameFor(concept, meta.id))}
              </div>
            ) : (
              frameFor(concept, mode)
            )}
          </section>
        ))}

        {/* mobile shape of the chosen concept */}
        <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-5">
          <div className="mb-3">
            <h2 className="text-[15px] font-semibold">3 · Segmented Glass — Mobile</h2>
            <p className="mt-1 max-w-xl text-[12.5px] leading-5 text-white/45">
              على الفون: لوجو + أيقونة المظهر + همبرجر. والدرج فيه اللينكات، تسجيل الدخول،
              اللغة كقائمة، والمودات الأربعة، وزرار CTA كبير.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="mk" data-mk-theme={mode} dir="ltr">
                <MobileGlass />
              </div>
              <p className="mt-2 text-[11.5px] text-white/40">Bar — closed</p>
            </div>
            <div>
              <div className="mk" data-mk-theme={mode} dir="ltr">
                <MobileGlass open />
              </div>
              <p className="mt-2 text-[11.5px] text-white/40">Drawer — open</p>
            </div>
          </div>
        </section>

        {/* switcher placements */}
        <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-5">
          <h2 className="text-[15px] font-semibold">مبدّل المودات — 3 أماكن</h2>
          <p className="mt-1 max-w-xl text-[12.5px] leading-5 text-white/45">
            نفس المود الحالي، والفرق في مكان الزرار. اختر الأنضف.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {([
              ['icon', 'أيقونة جوه البار', 'أنضف — 32px palette'],
              ['text', 'زرار بنص Theme', 'أوضح، بس بياخد مساحة'],
              ['floating', 'عائم في الركن', 'البار يفضل نضيف تمامًا'],
            ] as const).map(([kind, title, note]) => (
              <div key={kind}>
                <div className="mk" data-mk-theme={mode} dir="ltr">
                  <SwitcherVariant kind={kind} />
                </div>
                <p className="mt-2 text-[12px] font-medium">{title}</p>
                <p className="text-[11px] text-white/40">{note}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 text-[12.5px] leading-6 text-white/45">
          <p className="mb-2 font-semibold text-white/70">مشترك في كل النسخ</p>
          الهمبرجر بيختفي على الديسكتوب · اللينك النشط ليه حالة واضحة · مبدّل اللغة كبسولة
          <code className="mx-1 rounded bg-white/10 px-1.5 py-0.5 text-[11px]">EN | ع | ک</code>
          · RTL متظبط · ارتفاع ثابت 64–70px.
        </div>
      </main>
    </div>
  )
}
