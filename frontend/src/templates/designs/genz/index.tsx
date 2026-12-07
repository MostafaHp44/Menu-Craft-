/**
 * GENZ — "THE WILD BUFFALO" app-menu renderer.
 *
 * A bright, phone-first menu: sticky glass header (back · circular logo ·
 * name ▾ info popover · search · filter), scrollable category pills and
 * photo-first list rows — Popular badge, truncated description, GBP price
 * under the description and a square food photo on the right.
 *
 * Reuses shared contracts: useCartStore, TemplateCheckoutOverlay, Ed/EdImage.
 * No new business logic — cart/checkout/orders come from the shared system.
 */
import { useEffect, useMemo, useState, type CSSProperties, type ReactElement } from 'react'
import type { MenuItem, Restaurant, InlineTextStyle } from '../../../shared/lib/types.ts'
import { imageFitStyle } from '../../../shared/lib/types.ts'
import { fontStack } from '../../data/fonts.ts'
import { Ed, EdImage, InlineEditProvider, type ActiveField } from '../../editor/inlineEdit.tsx'
import { confirmDialog } from '../../../shared/components/dialogs.tsx'
import { money, mix, tx } from '../../../shared/lib/utils.ts'
import { useCartStore } from '../../../features/public/publicCart.ts'
import TemplateCheckoutOverlay from '../../site/CheckoutOverlay.tsx'
import { IMG } from '../../../shared/lib/images.ts'

interface Props {
  restaurant: Restaurant
  interactive?: boolean
  mode?: string
  currency?: string
  editable?: boolean
  onActiveChange?: (field: ActiveField | null) => void
  onCommit?: (path: string, value: string) => void
  onStyle?: (path: string, patch: InlineTextStyle | null) => void
  onMenuEdit?: (recipe: (draft: Restaurant) => void) => void
}

/* ------------------------------------------------------------------ *
 * Tokens — derived from DesignConfiguration (editor-driven colours).
 * ------------------------------------------------------------------ */

function gzVars(r: Restaurant): CSSProperties {
  const d = r.design
  const c = (d && d.colors) as unknown as Record<string, string>
  const t = (d && d.typography) as Record<string, any>
  const l = (d && d.layout) as Record<string, any>
  const bg = c.background ?? '#FFFFFF'
  const text = c.text ?? '#1C1C1E'
  return {
    '--gz-bg': bg,
    '--gz-text': text,
    '--gz-card': c.card ?? '#FFFFFF',
    '--gz-primary': c.primary ?? '#E8385A',
    '--gz-secondary': c.secondary ?? '#C81E45',
    '--gz-button': c.button ?? c.primary ?? '#E8385A',
    '--gz-muted': mix(text, bg, 0.52),
    '--gz-border': c.border || mix(text, bg, 0.1),
    '--gz-heading': fontStack(t.heading || 'poppins'),
    '--gz-body': fontStack(t.body || 'inter'),
    '--gz-radius': `${l.radius ?? 14}px`,
  } as CSSProperties
}

const GZ_STYLE = `
.gz-root {
  display: block; color: var(--gz-text); background: var(--gz-bg);
  font-family: var(--gz-body); min-height: 100vh; width: 100%;
  animation: gzReveal .45s ease both;
}
/* The query container lives on an inner wrapper so fixed overlays
   (cart, checkout) stay anchored to the viewport, not to the page top. */
.gz-page { position: relative; width: 100%; container-name: gz; container-type: inline-size; }
/* Opacity-only reveal: a transform here would turn .gz-root into the containing
   block for the fixed cart/checkout overlays (they'd stick to the page top). */
@keyframes gzReveal { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .gz-root, .gz-root * { animation: none !important; transition: none !important; scroll-behavior: auto !important; } }
.gz-shell { max-width: 720px; margin-inline: auto; padding-inline: clamp(14px, 4cqw, 28px); }

/* --- sticky chrome: header + category pills move as one block --- */
.gz-sticky {
  position: sticky; top: 0; z-index: 40;
  background: color-mix(in srgb, var(--gz-bg) 88%, transparent);
  backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid color-mix(in srgb, var(--gz-border) 70%, transparent);
}
.gz-header { position: relative; }
.gz-header__in { display: flex; align-items: center; gap: .7rem; padding-block: .65rem; }
.gz-back {
  width: 36px; height: 36px; flex: none; border-radius: 50%;
  background: transparent; border: 0; color: var(--gz-text);
  display: grid; place-items: center; cursor: pointer;
}
.gz-back:hover { background: color-mix(in srgb, var(--gz-text) 7%, transparent); }
.gz-back svg { width: 20px; height: 20px; }
.gz-brand { display: flex; align-items: center; gap: .6rem; min-width: 0; position: relative; }
.gz-avatar {
  width: 38px; height: 38px; flex: none; border-radius: 50%; overflow: hidden;
  background: var(--gz-primary); display: grid; place-items: center;
  font-family: var(--gz-heading); font-weight: 800; font-size: .85rem; color: #FFFFFF;
  border: 2px solid color-mix(in srgb, var(--gz-primary) 35%, transparent);
}
.gz-avatar img { width: 100%; height: 100%; object-fit: cover; }
.gz-namebtn {
  display: inline-flex; align-items: center; gap: .3rem; min-width: 0;
  background: transparent; border: 0; cursor: pointer; color: var(--gz-text);
  font-family: var(--gz-heading); font-weight: 700; font-size: .98rem; letter-spacing: -.01em;
  padding: .2rem .1rem; border-radius: 8px;
}
.gz-namebtn span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 46vw; }
.gz-namebtn svg { width: 16px; height: 16px; flex: none; color: var(--gz-muted); transition: transform .18s ease; }
.gz-namebtn[aria-expanded='true'] svg { transform: rotate(180deg); }
.gz-pop {
  position: absolute; top: calc(100% + .55rem); inset-inline-start: 0; z-index: 50;
  width: min(300px, 78vw); background: var(--gz-card); color: var(--gz-text);
  border: 1px solid var(--gz-border); border-radius: var(--gz-radius);
  box-shadow: 0 18px 44px -18px rgba(0,0,0,.28); padding: .9rem 1rem; text-align: start;
}
.gz-pop h4 { margin: 0 0 .3rem; font-family: var(--gz-heading); font-size: .92rem; font-weight: 700; }
.gz-pop p { margin: 0 0 .35rem; color: var(--gz-muted); font-size: .8rem; line-height: 1.5; }
.gz-pop p:last-child { margin-bottom: 0; }
.gz-header__actions { margin-inline-start: auto; display: flex; gap: .4rem; }
.gz-iconbtn {
  position: relative; width: 36px; height: 36px; flex: none; border-radius: 50%;
  background: transparent; border: 1px solid var(--gz-border); color: var(--gz-text);
  display: grid; place-items: center; cursor: pointer; transition: border-color .15s ease, background .15s ease;
}
.gz-iconbtn:hover { border-color: var(--gz-primary); }
.gz-iconbtn[aria-pressed='true'] { background: var(--gz-primary); border-color: var(--gz-primary); color: #FFFFFF; }
.gz-iconbtn svg { width: 17px; height: 17px; }
.gz-iconbtn__badge {
  position: absolute; top: -5px; inset-inline-end: -5px; min-width: 17px; height: 17px;
  border-radius: 999px; background: var(--gz-primary); color: #fff;
  font-size: .62rem; font-weight: 800; display: grid; place-items: center; padding-inline: 4px;
}

/* --- search --- */
.gz-search { display: flex; align-items: center; gap: .6rem; padding-top: .2rem; }
.gz-search__box {
  flex: 1; display: flex; align-items: center; gap: .55rem;
  background: color-mix(in srgb, var(--gz-text) 5%, transparent);
  border: 1px solid transparent; border-radius: 999px; padding: .6rem 1rem;
  transition: border-color .15s ease, background .15s ease;
}
.gz-search__box:focus-within { border-color: var(--gz-primary); background: var(--gz-card); }
.gz-search__box svg { width: 17px; height: 17px; color: var(--gz-muted); flex: none; }
.gz-search__input { flex: 1; background: transparent; border: 0; outline: 0; color: var(--gz-text); font-size: .9rem; font-family: var(--gz-body); min-width: 0; }
.gz-search__input::placeholder { color: var(--gz-muted); }

/* --- category pills --- */
.gz-pills {
  display: flex; gap: .55rem; overflow-x: auto; padding-block: .8rem .4rem;
  scrollbar-width: none; -ms-overflow-style: none;
}
.gz-pills::-webkit-scrollbar { display: none; }
.gz-pill {
  flex: none; border-radius: 999px; padding: .5rem 1rem; cursor: pointer;
  background: transparent; border: 1.5px solid var(--gz-border); color: color-mix(in srgb, var(--gz-text) 78%, var(--gz-bg));
  font-family: var(--gz-heading); font-weight: 600; font-size: .8rem; white-space: nowrap;
  transition: border-color .15s ease, background .15s ease, color .15s ease;
}
.gz-pill:hover { border-color: color-mix(in srgb, var(--gz-primary) 55%, var(--gz-border)); color: var(--gz-text); }
/* filled pink tab + white label (the reference app look) */
.gz-pill[aria-selected='true'] {
  background: var(--gz-primary); border-color: var(--gz-primary); color: #FFFFFF; font-weight: 700;
}

/* --- section heads --- */
.gz-sec { margin-block: 1rem .4rem; }
.gz-sec__head { display: flex; align-items: center; gap: .6rem; margin-bottom: .7rem; }
.gz-sec__title { font-family: var(--gz-heading); font-weight: 700; font-size: 1.05rem; margin: 0; letter-spacing: -.01em; }
.gz-sec__note { color: var(--gz-muted); font-size: .78rem; }
.gz-editbar { margin-inline-start: auto; display: inline-flex; gap: .4rem; align-items: center; background: transparent; border: 1px dashed var(--gz-border); border-radius: 999px; padding: .35rem .8rem; color: var(--gz-muted); font-size: .76rem; cursor: pointer; }
.gz-editbar:hover { border-color: var(--gz-primary); color: var(--gz-primary); }

/* --- list rows --- */
.gz-list { display: grid; gap: .75rem; padding-bottom: 1rem; }
.gz-row {
  display: flex; gap: .9rem; align-items: flex-start; width: 100%; text-align: start;
  background: var(--gz-card); border: 1px solid var(--gz-border);
  border-radius: var(--gz-radius); padding: .75rem .8rem; cursor: pointer;
  transition: border-color .15s ease, transform .15s ease, box-shadow .15s ease;
  font-family: var(--gz-body); color: var(--gz-text);
}
.gz-row:hover { border-color: color-mix(in srgb, var(--gz-primary) 45%, var(--gz-border)); transform: translateY(-1px); box-shadow: 0 10px 24px -16px rgba(0,0,0,.3); }
.gz-row:active { transform: translateY(0); }
.gz-row__info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: .2rem; }
.gz-row__badge {
  align-self: flex-start; display: inline-flex; align-items: center; gap: .25rem;
  color: var(--gz-primary); font-size: .7rem; font-weight: 700; font-family: var(--gz-heading);
}
.gz-row__badge svg { width: 12px; height: 12px; fill: currentColor; stroke: none; }
.gz-row__name { font-family: var(--gz-heading); font-weight: 700; font-size: .95rem; margin: 0; line-height: 1.3; }
.gz-row__desc {
  color: var(--gz-muted); font-size: .79rem; line-height: 1.45; margin: 0;
  overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
}
.gz-row__price { font-family: var(--gz-heading); font-weight: 800; font-size: .98rem; color: var(--gz-text); margin-top: .25rem; }
.gz-row__price s { color: var(--gz-muted); font-weight: 500; font-size: .78rem; margin-inline-start: .4rem; }
.gz-row__media {
  width: clamp(84px, 22cqw, 132px); aspect-ratio: 1 / 1; flex: none;
  border-radius: calc(var(--gz-radius) - 4px); overflow: hidden; background: color-mix(in srgb, var(--gz-text) 4%, transparent);
}
.gz-row__media img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .3s ease; }
.gz-row:hover .gz-row__media img { transform: scale(1.05); }
.gz-row__del {
  flex: none; width: 26px; height: 26px; border-radius: 50%; border: 0; align-self: center;
  background: transparent; color: var(--gz-muted); font-size: .9rem; cursor: pointer;
}
.gz-row__del:hover { color: #E11D48; background: color-mix(in srgb, #E11D48 10%, transparent); }
.gz-empty { color: var(--gz-muted); text-align: center; padding: 2.2rem 1rem; font-size: .9rem; }

/* --- info cards (about / hours / contact) --- */
.gz-cards { display: grid; gap: .7rem; margin-block: .6rem 1rem; }
@container gz (min-width: 560px) { .gz-cards--2 { grid-template-columns: 1fr 1fr; } }
.gz-card {
  background: var(--gz-card); border: 1px solid var(--gz-border);
  border-radius: var(--gz-radius); padding: .95rem 1rem;
}
.gz-card h4 { margin: 0 0 .35rem; font-family: var(--gz-heading); font-size: .9rem; font-weight: 700; display: flex; align-items: center; gap: .45rem; }
.gz-card h4 svg { width: 16px; height: 16px; color: var(--gz-primary); }
.gz-card p { margin: 0 0 .25rem; color: var(--gz-muted); font-size: .82rem; line-height: 1.55; }
.gz-card p:last-child { margin-bottom: 0; }
.gz-card a { color: var(--gz-primary); text-decoration: none; }

/* --- floating cart pill --- */
.gz-float {
  position: fixed; bottom: 1.1rem; left: 50%; transform: translateX(-50%);
  z-index: 45; display: inline-flex; align-items: center; gap: .6rem;
  background: var(--gz-button); color: #fff; border: 0; cursor: pointer;
  font-family: var(--gz-heading); font-weight: 700; font-size: .86rem;
  padding: .8rem 1.4rem; border-radius: 999px;
  box-shadow: 0 16px 38px -14px color-mix(in srgb, var(--gz-primary) 70%, transparent);
  transition: transform .15s ease;
}
.gz-float:hover { transform: translateX(-50%) translateY(-3px); }
.gz-float svg { width: 17px; height: 17px; }

/* --- cart drawer --- */
.gz-drawer { position: fixed; inset: 0; z-index: 60; display: flex; align-items: flex-end; justify-content: center; background: rgba(10,10,12,.5); }
@media (min-width: 720px) { .gz-drawer { align-items: center; } }
.gz-drawer__panel {
  width: min(460px, 100%); max-height: 86vh; overflow-y: auto;
  background: var(--gz-card); color: var(--gz-text); border: 1px solid var(--gz-border);
  border-radius: var(--gz-radius) var(--gz-radius) 0 0; box-shadow: 0 -24px 60px -24px rgba(0,0,0,.5);
}
@media (min-width: 720px) { .gz-drawer__panel { border-radius: var(--gz-radius); } }
.gz-drawer__head { display: flex; align-items: center; justify-content: space-between; padding: 1rem 1.2rem; border-bottom: 1px solid var(--gz-border); position: sticky; top: 0; background: var(--gz-card); }
.gz-drawer__head h3 { margin: 0; font-family: var(--gz-heading); font-size: 1.02rem; font-weight: 700; }
.gz-drawer__body { padding: .9rem 1.2rem; display: grid; gap: .8rem; }
.gz-line { display: flex; align-items: center; gap: .7rem; }
.gz-line__info { flex: 1; min-width: 0; }
.gz-line__info p { margin: 0; font-size: .9rem; font-weight: 600; }
.gz-line__meta { color: var(--gz-muted); font-size: .8rem; }
.gz-qty { display: flex; align-items: center; gap: .45rem; }
.gz-qty button { width: 26px; height: 26px; border-radius: 50%; border: 1px solid var(--gz-border); background: transparent; color: var(--gz-text); cursor: pointer; font-weight: 700; }
.gz-qty b { min-width: 1.2rem; text-align: center; font-size: .9rem; }
.gz-drawer__foot { border-top: 1px solid var(--gz-border); padding: 1rem 1.2rem 1.3rem; position: sticky; bottom: 0; background: var(--gz-card); }
.gz-total { display: flex; justify-content: space-between; font-family: var(--gz-heading); font-weight: 800; font-size: 1rem; margin-bottom: .8rem; }
.gz-checkout {
  width: 100%; border: 0; cursor: pointer; background: var(--gz-button); color: #fff;
  font-family: var(--gz-heading); font-weight: 700; font-size: .92rem; padding: .85rem 1rem; border-radius: 999px;
}
.gz-x { background: transparent; border: 0; color: var(--gz-muted); font-size: 1.05rem; cursor: pointer; padding: .2rem .4rem; }

/* --- footer --- */
.gz-footer { border-top: 1px solid var(--gz-border); padding-block: 1.4rem 4.5rem; margin-top: 1rem; }
.gz-footer__in { display: flex; flex-wrap: wrap; gap: .6rem 1.4rem; align-items: center; justify-content: space-between; }
.gz-footer p { margin: 0; color: var(--gz-muted); font-size: .8rem; }
.gz-footer a { color: var(--gz-primary); text-decoration: none; font-size: .8rem; }
`

/* ------------------------------------------------------------------ *
 * Helpers
 * ------------------------------------------------------------------ */

function gzSignature(line: { options: Array<{ groupId: string; optionId: string }> }): string {
  return line.options.map((o) => `${o.groupId}:${o.optionId}`).sort().join('|')
}

function addToCart(r: Restaurant, item: MenuItem) {
  useCartStore.getState().add({
    restaurantId: r.id,
    slug: r.slug,
    restaurantName: tx(r.name) || 'Restaurant',
    item,
    displayName: tx(item.name) || 'Item',
    options: [],
    note: '',
  })
}

/* ---------------------------- icons ---------------------------- */

const ICON = {
  back: <path d="M15 5l-7 7 7 7" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  search: (<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></>),
  filter: (<><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></>),
  star: <path d="m12 3.6 2.6 5.3 5.9.8-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.8L12 3.6z" />,
  cart: (<><path d="M4 5h2l2.2 10.2a1.5 1.5 0 0 0 1.5 1.3h7.6a1.5 1.5 0 0 0 1.5-1.2L20.5 8H6.4" /><circle cx="10" cy="20" r="1.3" fill="currentColor" stroke="none" /><circle cx="17.5" cy="20" r="1.3" fill="currentColor" stroke="none" /></>),
  clock: (<><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>),
  pin: (<><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z" /><circle cx="12" cy="10" r="2.6" /></>),
  phone: <path d="M6.5 4h3l1.5 4-2 1.5a12 12 0 0 0 5.5 5.5L16 13l4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 6.2 2 2 0 0 1 6.5 4z" />,
  mail: (<><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="m4.5 7 7.5 5.5L19.5 7" /></>),
  info: (<><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5" /><circle cx="12" cy="8" r=".8" fill="currentColor" stroke="none" /></>),
}

function Ico({ path, filled = false }: { path: ReactElement; filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {path}
    </svg>
  )
}

/* ---------------------------- header ---------------------------- */

function GenzHeader({
  r, searchOpen, onSearchToggle, query, onQuery, availableOnly, onToggleAvailable, count, onCart,
}: {
  r: Restaurant
  searchOpen: boolean
  onSearchToggle: () => void
  query: string
  onQuery: (v: string) => void
  availableOnly: boolean
  onToggleAvailable: () => void
  count: number
  onCart: () => void
}) {
  const [infoOpen, setInfoOpen] = useState(false)
  const goBack = () => {
    if (window.history.length > 1) window.history.back()
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  return (
    <header className="gz-header">
      <div className="gz-shell gz-header__in">
        <button type="button" className="gz-back" aria-label="Back" onClick={goBack}>
          <Ico path={ICON.back} />
        </button>
        <div className="gz-brand">
          <span className="gz-avatar">
            {r.logoImage
              ? <img src={r.logoImage} alt="" />
              : <Ed path="logoText" fallback="WB" label="Logo" />}
          </span>
          <button
            type="button" className="gz-namebtn" aria-expanded={infoOpen}
            aria-label="Restaurant info" onClick={() => setInfoOpen((v) => !v)}
          >
            <span><Ed path="name" label="Restaurant name" /></span>
            <Ico path={ICON.chevron} />
          </button>
          {infoOpen ? (
            <div className="gz-pop" role="dialog" aria-label="Restaurant info">
              <h4><Ed path="name" label="Restaurant name" /></h4>
              <p><Ed path="tagline" fallback="Burgers, BBQ & good vibes" label="Tagline" /></p>
              {r.address ? <p><Ed path="address" label="Address" /></p> : null}
              {(r.hours || []).map((h) => <p key={h.day + h.hours}>{h.day}: {h.hours}</p>)}
            </div>
          ) : null}
        </div>
        <div className="gz-header__actions">
          <button type="button" className="gz-iconbtn" aria-label="Search" aria-pressed={searchOpen} onClick={onSearchToggle}>
            <Ico path={ICON.search} />
          </button>
          <button type="button" className="gz-iconbtn" aria-label="Show available only" aria-pressed={availableOnly} onClick={onToggleAvailable}>
            <Ico path={ICON.filter} />
          </button>
          <button type="button" className="gz-iconbtn" aria-label="Cart" onClick={onCart}>
            <Ico path={ICON.cart} />
            {count > 0 ? <span className="gz-iconbtn__badge">{count}</span> : null}
          </button>
        </div>
      </div>
      {searchOpen ? (
        <div className="gz-shell gz-search">
          <div className="gz-search__box">
            <Ico path={ICON.search} />
            <input
              className="gz-search__input" type="search" value={query}
              placeholder="Search the menu..." aria-label="Search menu"
              onChange={(e) => onQuery(e.target.value)}
            />
          </div>
        </div>
      ) : null}
    </header>
  )
}

/* ---------------------------- pills ---------------------------- */

function GenzPills({
  cats, active, onPick,
}: { cats: Array<{ id: string; name: string }>; active: string; onPick: (id: string) => void }) {
  if (cats.length === 0) return null
  return (
    <nav className="gz-shell gz-pills" aria-label="Categories">
      {cats.map((c) => (
        <button
          key={c.id} type="button" className="gz-pill" role="tab"
          aria-selected={active === c.id} onClick={() => onPick(c.id)}
        >
          {c.name}
        </button>
      ))}
    </nav>
  )
}

/* ---------------------------- list ---------------------------- */

function GenzRow({
  r, item, base, currency, editable, onMenuEdit, catId,
}: {
  r: Restaurant
  item: MenuItem
  base: string
  currency?: string
  editable?: boolean
  onMenuEdit?: (recipe: (draft: Restaurant) => void) => void
  catId: string
}) {
  return (
    <div className="gz-row" role="listitem">
      <div className="gz-row__info">
        {item.popular ? (
          <span className="gz-row__badge"><Ico path={ICON.star} filled /> Popular</span>
        ) : null}
        <p className="gz-row__name"><Ed path={`${base}.name`} label="Product name" /></p>
        <p className="gz-row__desc"><Ed path={`${base}.description`} multiline label="Product description" /></p>
        <span className="gz-row__price">
          <Ed numeric path={`${base}.price`} format={(v) => money(Number(v) || 0, currency || '£')} label="Product price" />
          {item.compareAt ? <s>{money(item.compareAt, currency || '£')}</s> : null}
        </span>
      </div>
      <div className="gz-row__media">
        {item.image
          ? <EdImage path={`${base}.image`} src={item.image} alt={tx(item.name) || ''} label="Product photo" style={imageFitStyle(item.imageFit) as CSSProperties} />
          : <img src={IMG.classicBurger} alt="" />}
      </div>
      {editable ? (
        <button
          type="button" className="gz-row__del" aria-label="Delete dish"
          onClick={() => {
            void confirmDialog({ title: 'Delete this dish?', tone: 'danger' }).then((ok) => {
              if (!ok) return
              onMenuEdit?.((d) => {
                const ci = d.menu.findIndex((m) => m.id === catId)
                if (ci >= 0) d.menu[ci].items.splice(d.menu[ci].items.findIndex((it) => it.id === item.id), 1)
              })
            })
          }}
        >✕</button>
      ) : (
        <button
          type="button" className="gz-row__del" aria-label={`Add ${tx(item.name)} to cart`}
          style={{ color: 'var(--gz-primary)', fontSize: '1.25rem' }}
          disabled={!item.available}
          onClick={() => addToCart(r, item)}
        >+</button>
      )}
    </div>
  )
}

/* ---------------------------- cart drawer ---------------------------- */

function GenzDrawer({
  onClose, onCheckout, currency,
}: { onClose: () => void; onCheckout: () => void; currency?: string }) {
  const cart = useCartStore()
  return (
    <div className="gz-drawer" role="dialog" aria-label="Cart" onClick={onClose}>
      <div className="gz-drawer__panel" onClick={(e) => e.stopPropagation()}>
        <div className="gz-drawer__head">
          <h3>Your Cart · {cart.count}</h3>
          <button type="button" className="gz-x" aria-label="Close cart" onClick={onClose}>✕</button>
        </div>
        <div className="gz-drawer__body">
          {cart.lines.length === 0 ? <p className="gz-empty">Your cart is empty.</p> : cart.lines.map((line) => {
            const sig = gzSignature(line)
            return (
              <div key={`${line.itemId}-${sig}`} className="gz-line">
                <div className="gz-line__info">
                  <p>{line.name}</p>
                  <span className="gz-line__meta">{money(line.price, currency || '£')} × {line.qty}</span>
                </div>
                <div className="gz-qty">
                  <button type="button" aria-label="Decrease" onClick={() => cart.setQty(line.itemId, sig, line.qty - 1)}>−</button>
                  <b>{line.qty}</b>
                  <button type="button" aria-label="Increase" onClick={() => cart.setQty(line.itemId, sig, line.qty + 1)}>+</button>
                </div>
                <button type="button" className="gz-x" aria-label="Remove" onClick={() => cart.remove(line.itemId, sig)}>✕</button>
              </div>
            )
          })}
        </div>
        {cart.lines.length > 0 ? (
          <div className="gz-drawer__foot">
            <div className="gz-total"><span>Total</span><span>{money(cart.subtotal, currency || '£')}</span></div>
            <button type="button" className="gz-checkout" onClick={onCheckout}>Proceed to Checkout</button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

/* ---------------------------- site ---------------------------- */

export function GenzSite({
  restaurant: r, interactive = true, currency, editable = false,
  onActiveChange, onCommit, onStyle, onMenuEdit,
}: Props): ReactElement {
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [availableOnly, setAvailableOnly] = useState(false)
  const cart = useCartStore()

  /* إظهار/إخفاء الكتل من لوحة «الأقسام» — الغياب = ظاهر (توافق مع القوالب القديمة) */
  const secOn = (id: string) => r.design?.sections?.find((s) => s.id === id)?.enabled ?? true

  const allCats = useMemo(
    () => r.menu.map((cat, ci) => ({
      id: cat.id,
      base: `menu.${ci}`,
      name: tx(cat.name),
      note: tx(cat.note || ''),
      items: cat.items.map((item, ii) => ({ item, base: `menu.${ci}.items.${ii}` })),
    })),
    [r.menu],
  )

  const [activeCat, setActiveCat] = useState<string>('')
  const activeId = activeCat && allCats.some((c) => c.id === activeCat) ? activeCat : (allCats[0]?.id ?? '')

  /* every category stays on the page; the pills only navigate + highlight */
  const q = query.trim().toLowerCase()
  const visible = useMemo(() => {
    const match = ({ item }: { item: MenuItem }) => {
      if (availableOnly && !item.available) return false
      if (!q) return true
      return `${tx(item.name)} ${tx(item.description)}`.toLowerCase().includes(q)
    }
    return allCats
      .map((c) => ({ ...c, items: c.items.filter(match) }))
      .filter((c) => c.items.length > 0 || editable)
  }, [allCats, q, availableOnly, editable])

  /* smooth-scroll to a category, clearing the sticky header + pills */
  const scrollToCat = (id: string) => {
    const el = document.getElementById(`gz-cat-${id}`)
    if (!el) return
    const bar = document.querySelector('.gz-sticky') as HTMLElement | null
    const offset = (bar?.offsetHeight ?? 0) + 12
    const top = el.getBoundingClientRect().top + window.scrollY - offset
    window.scrollTo({ top, behavior: 'smooth' })
    setActiveCat(id)
  }

  /* scrollspy: whichever category crosses under the sticky bar wins the pill */
  useEffect(() => {
    const ids = allCats.map((c) => `gz-cat-${c.id}`)
    if (ids.length === 0) return
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const bar = document.querySelector('.gz-sticky') as HTMLElement | null
        const line = (bar?.offsetHeight ?? 0) + 24
        let current = ids[0]
        for (const id of ids) {
          const el = document.getElementById(id)
          if (el && el.getBoundingClientRect().top <= line) current = id
        }
        const catId = current.replace('gz-cat-', '')
        setActiveCat((prev) => (prev === catId ? prev : catId))
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf) }
  }, [allCats])

  const openCheckout = () => { setCartOpen(false); setCheckoutOpen(true) }

  return (
    <InlineEditProvider restaurant={r} enabled={editable} onActiveChange={onActiveChange} onCommit={onCommit} onStyle={onStyle}>
      <div className="gz-root" style={gzVars(r)} data-mode="site" data-interactive={interactive ? 'true' : 'false'} data-variant={(r.design?.layout as any)?.variant || 'genz'}>
        <style>{GZ_STYLE}</style>

        <div className="gz-page">
          <div className="gz-sticky">
            <GenzHeader
              r={r}
              searchOpen={searchOpen}
              onSearchToggle={() => setSearchOpen((v) => { if (v) setQuery(''); return !v })}
              query={query}
              onQuery={setQuery}
              availableOnly={availableOnly}
              onToggleAvailable={() => setAvailableOnly((v) => !v)}
              count={cart.count}
              onCart={() => setCartOpen(true)}
            />
            {secOn('menu') ? <GenzPills cats={allCats} active={activeId} onPick={scrollToCat} /> : null}
          </div>

          <main className="gz-shell">
            {secOn('menu') ? visible.map((cat) => (
              <section key={cat.id} className="gz-sec" id={`gz-cat-${cat.id}`}>
                <div className="gz-sec__head">
                  <div>
                    <h2 className="gz-sec__title">
                      <Ed as="span" path={`${cat.base}.name`} fallback={cat.name} label="Category title" />
                    </h2>
                    {cat.note ? <span className="gz-sec__note">{cat.note}</span> : null}
                  </div>
                  {editable ? (
                    <button
                      type="button" className="gz-editbar"
                      onClick={() => onMenuEdit?.((d) => {
                        if (!Array.isArray(d.menu)) d.menu = []
                        d.menu.push({ id: `cat-${Date.now()}`, name: 'New category', note: '', items: [] })
                      })}
                    >+ Add category</button>
                  ) : null}
                </div>
                {cat.items.length === 0 ? (
                  editable ? (
                    <button
                      type="button" className="gz-editbar"
                      onClick={() => onMenuEdit?.((d) => {
                        const idx = d.menu.findIndex((m) => m.id === cat.id)
                        if (idx >= 0) d.menu[idx].items.push({ id: `item-${Date.now()}`, name: 'New dish', description: '', price: 0, compareAt: null, image: '', available: true, featured: false, popular: false })
                      })}
                    >+ Add dish</button>
                  ) : <p className="gz-empty">Coming soon.</p>
                ) : (
                  <div className="gz-list" role="list">
                    {cat.items.map(({ item, base }) => (
                      <GenzRow
                        key={item.id || base}
                        r={r} item={item} base={base} catId={cat.id}
                        currency={currency} editable={editable} onMenuEdit={onMenuEdit}
                      />
                    ))}
                  </div>
                )}
              </section>
            )) : null}
            {secOn('menu') && visible.length === 0 ? <p className="gz-empty">No dishes match your search.</p> : null}

            {secOn('hours') || secOn('contact') || secOn('about') ? (
            <section className="gz-sec">
              <div className="gz-sec__head"><h2 className="gz-sec__title">Good to know</h2></div>
              <div className="gz-cards gz-cards--2">
                {secOn('about') ? (
                <div className="gz-card">
                  <h4><Ico path={ICON.info} /> About</h4>
                  <p><Ed path="description" multiline fallback="Smash burgers, flame-grilled BBQ and loaded sides — made fresh to order." label="About" /></p>
                </div>
                ) : null}
                {secOn('hours') ? (
                <div className="gz-card">
                  <h4><Ico path={ICON.clock} /> Opening Hours</h4>
                  {(r.hours || []).map((h, i) => (
                    <p key={`${i}-${h.day}-${h.hours}`}>
                      <Ed as="span" path={`hours.${i}.day`} fallback={h.day} label="Day" />: <Ed as="span" path={`hours.${i}.hours`} fallback={h.hours} label="Hours" />
                    </p>
                  ))}
                  {editable ? (
                    <button type="button" className="gz-editbar" style={{ marginTop: '.5rem' }} onClick={() => onMenuEdit?.((d) => { d.hours = [...(d.hours || []), { day: 'New day', hours: '00:00 - 00:00' }] })}>+ Add hours</button>
                  ) : null}
                </div>
                ) : null}
                {secOn('contact') ? (
                <div className="gz-card">
                  <h4><Ico path={ICON.pin} /> Find Us</h4>
                  <p><Ed path="address" label="Address" /></p>
                </div>
                ) : null}
                {secOn('contact') ? (
                <div className="gz-card">
                  <h4><Ico path={ICON.phone} /> Contact</h4>
                  <p>{editable ? <Ed path="phone" fallback={r.phone || 'Phone number'} label="Phone" /> : (r.phone ? <a href={`tel:${r.phone}`}>{r.phone}</a> : null)}</p>
                  <p>{editable ? <Ed path="email" fallback={r.email || 'Email address'} label="Email" /> : (r.email ? <a href={`mailto:${r.email}`}>{r.email}</a> : null)}</p>
                </div>
                ) : null}
              </div>
            </section>
            ) : null}
          </main>

          <footer className="gz-footer">
            <div className="gz-shell gz-footer__in">
              <p>© {new Date().getFullYear()} <Ed path="name" label="Restaurant name" /></p>
              {secOn('contact') ? (
              <p>
                {r.socials?.instagram ? <a href={r.socials.instagram} target="_blank" rel="noreferrer">Instagram</a> : null}
                {r.socials?.website ? <> · <a href={r.socials.website} target="_blank" rel="noreferrer">Website</a></> : null}
              </p>
              ) : null}
            </div>
          </footer>
        </div>

        {cart.count > 0 ? (
          <button type="button" className="gz-float" onClick={() => setCartOpen(true)} aria-label="Open cart">
            <Ico path={ICON.cart} />
            View cart · {cart.count} · {money(cart.subtotal, currency || '£')}
          </button>
        ) : null}

        {cartOpen ? (
          <GenzDrawer onClose={() => setCartOpen(false)} onCheckout={openCheckout} currency={currency} />
        ) : null}
        {checkoutOpen ? (
          <TemplateCheckoutOverlay
            restaurant={r}
            onClose={() => setCheckoutOpen(false)}
            onPlaced={() => { void useCartStore.getState().clear(); setCheckoutOpen(false) }}
          />
        ) : null}
      </div>
    </InlineEditProvider>
  )
}

export default GenzSite
