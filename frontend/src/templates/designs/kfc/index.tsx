/**
 * Digital Menu Template — self-order kiosk renderer (template id: `kfc`).
 *
 * Five screens in one flow:
 *   intro (EAT IN / TAKE OUT) → rewards → OTP code → menu → product detail.
 *
 * The menu screen is the kiosk board: sticky red top bar with the dining
 * mode, a category sidebar on desktop (horizontal pills on mobile), a
 * product grid under a promo banner and a fixed bottom bar with
 * "Cancel order" + basket. Product detail opens as a sheet with the pink
 * header, price, quantity stepper, Add to basket and category pills.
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

function kfVars(r: Restaurant): CSSProperties {
  const d = r.design
  const c = (d && d.colors) as unknown as Record<string, string>
  const t = (d && d.typography) as Record<string, any>
  const l = (d && d.layout) as Record<string, any>
  const bg = c.background ?? '#FFFFFF'
  const text = c.text ?? '#161616'
  return {
    '--kf-bg': bg,
    '--kf-text': text,
    '--kf-card': c.card ?? '#FFFFFF',
    '--kf-primary': c.primary ?? '#E4002B',
    '--kf-accent': c.accent ?? '#FF4B8B',
    '--kf-button': c.button ?? c.primary ?? '#E4002B',
    '--kf-muted': mix(text, bg, 0.55),
    '--kf-border': c.border || mix(text, bg, 0.11),
    '--kf-heading': fontStack(t.heading || 'anton'),
    '--kf-body': fontStack(t.body || 'inter'),
    '--kf-radius': `${l.radius ?? 14}px`,
  } as CSSProperties
}

const KF_STYLE = `
.kf-root { display: block; color: var(--kf-text); background: var(--kf-bg); font-family: var(--kf-body); min-height: 100vh; width: 100%; animation: kfIn .4s ease both; }
.kf-page { position: relative; width: 100%; container-name: kf; container-type: inline-size; }
@keyframes kfIn { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .kf-root, .kf-root * { animation: none !important; transition: none !important; scroll-behavior: auto !important; } }
.kf-anton { font-family: var(--kf-heading); font-weight: 400; text-transform: uppercase; }

/* ============================ flow screens ============================ */
.kf-stage {
  min-height: 100vh; display: grid; place-items: center; padding: clamp(18px, 5vw, 44px);
  background: radial-gradient(120% 90% at 50% 0%, #ff2f52 0%, #e4002b 46%, #9d001d 100%);
  color: #fff; position: relative;
}
.kf-stage__in { width: min(620px, 100%); text-align: center; }
.kf-logo {
  font-family: var(--kf-heading); font-weight: 400; text-transform: uppercase;
  font-size: clamp(56px, 15vw, 112px); line-height: .86; letter-spacing: .05em; margin: 0; color: #fff;
  text-shadow: 0 8px 0 rgba(0,0,0,.16);
}
.kf-logo--sm { font-size: clamp(30px, 7vw, 44px); text-shadow: none; }
.kf-tag { margin: .7rem 0 0; color: rgba(255,255,255,.9); font-size: .95rem; }
.kf-stage__eyebrow { margin: 0 0 .4rem; font-size: .74rem; font-weight: 800; letter-spacing: .24em; text-transform: uppercase; color: rgba(255,255,255,.75); }

.kf-choose { display: grid; gap: .8rem; margin-top: 2.2rem; }
@media (min-width: 560px) { .kf-choose { grid-template-columns: 1fr 1fr; } }
.kf-choice {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .4rem;
  padding: 1.5rem 1rem; border-radius: 20px; cursor: pointer;
  border: 2px solid rgba(255,255,255,.55); background: rgba(255,255,255,.12); color: #fff;
  font-family: var(--kf-heading); font-weight: 400; font-size: 1.5rem; letter-spacing: .05em; text-transform: uppercase;
  backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
  transition: transform .16s ease, background .16s ease, color .16s ease;
}
.kf-choice:hover, .kf-choice:focus-visible { transform: translateY(-3px); background: #fff; color: var(--kf-primary); border-color: #fff; outline: none; }
.kf-choice svg { width: 28px; height: 28px; }
.kf-choice small { font-family: var(--kf-body); font-size: .74rem; font-weight: 600; letter-spacing: 0; text-transform: none; opacity: .82; }
.kf-stage__links { margin-top: 1.6rem; display: flex; flex-wrap: wrap; gap: .6rem 1.2rem; justify-content: center; }
.kf-link { background: none; border: 0; color: rgba(255,255,255,.92); font-size: .85rem; text-decoration: underline; cursor: pointer; padding: .2rem; }
.kf-link:hover { color: #fff; }

.kf-panel {
  background: var(--kf-card); color: var(--kf-text); text-align: center;
  border-radius: 24px; padding: clamp(20px, 4.5vw, 34px);
  box-shadow: 0 34px 74px -32px rgba(0,0,0,.6);
}
.kf-h1 { font-family: var(--kf-heading); font-weight: 400; text-transform: uppercase; font-size: clamp(30px, 7vw, 54px); line-height: .95; margin: .3rem 0 .5rem; color: var(--kf-primary); }
.kf-sub { margin: 0; color: var(--kf-muted); font-size: .9rem; line-height: 1.55; }
.kf-panel__back { display: inline-flex; align-items: center; gap: .35rem; background: none; border: 0; color: var(--kf-muted); font-size: .8rem; font-weight: 700; cursor: pointer; padding: .2rem; }
.kf-panel__back svg { width: 15px; height: 15px; }

/* rewards */
.kf-rewards { display: grid; gap: 1rem; margin-top: 1.4rem; text-align: start; }
.kf-points { font-family: var(--kf-heading); font-size: clamp(38px, 9vw, 58px); line-height: 1; color: var(--kf-text); }
.kf-points span { font-family: var(--kf-body); font-size: .8rem; font-weight: 700; color: var(--kf-muted); margin-inline-start: .4rem; text-transform: none; }
.kf-progress { height: 10px; border-radius: 999px; background: color-mix(in srgb, var(--kf-text) 8%, transparent); overflow: hidden; }
.kf-progress i { display: block; height: 100%; background: linear-gradient(90deg, var(--kf-primary), var(--kf-accent)); }
.kf-rewards__meta { display: flex; justify-content: space-between; font-size: .78rem; color: var(--kf-muted); }
.kf-perk { display: flex; gap: .6rem; align-items: flex-start; background: color-mix(in srgb, var(--kf-primary) 7%, transparent); border-radius: 14px; padding: .75rem .85rem; text-align: start; font-size: .82rem; line-height: 1.5; }
.kf-perk b { color: var(--kf-primary); }

/* otp */
.kf-otp { display: flex; gap: .55rem; justify-content: center; margin: 1.3rem 0 1.1rem; }
.kf-otp b {
  width: clamp(48px, 13vw, 62px); height: clamp(58px, 15vw, 72px); border-radius: 14px;
  border: 2px solid var(--kf-border); background: color-mix(in srgb, var(--kf-text) 4%, transparent);
  display: grid; place-items: center; font-family: var(--kf-heading); font-weight: 400; font-size: 1.7rem;
}
.kf-otp b.on { border-color: var(--kf-primary); color: var(--kf-primary); background: color-mix(in srgb, var(--kf-primary) 8%, transparent); }
.kf-keys { display: grid; grid-template-columns: repeat(3, 1fr); gap: .5rem; max-width: 330px; margin-inline: auto; }
.kf-keys button { padding: .8rem; border-radius: 14px; border: 1px solid var(--kf-border); background: var(--kf-card); color: var(--kf-text); font-size: 1.05rem; font-weight: 700; cursor: pointer; transition: background .12s ease; }
.kf-keys button:hover { background: color-mix(in srgb, var(--kf-text) 6%, transparent); }
.kf-keys button[data-key="ok"] { background: var(--kf-button); border-color: var(--kf-button); color: #fff; font-family: var(--kf-heading); font-weight: 400; font-size: .95rem; letter-spacing: .08em; text-transform: uppercase; }
.kf-keys button:disabled { opacity: .45; cursor: not-allowed; }
.kf-otp__hint { margin: 1rem 0 0; font-size: .78rem; color: var(--kf-muted); }

/* shared buttons */
.kf-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: .5rem; width: 100%;
  border: 0; cursor: pointer; background: var(--kf-button); color: #fff;
  font-family: var(--kf-heading); font-weight: 400; font-size: 1.02rem; letter-spacing: .07em; text-transform: uppercase;
  padding: .95rem 1.2rem; border-radius: 999px; transition: transform .14s ease, filter .14s ease;
}
.kf-btn:hover { transform: translateY(-2px); filter: brightness(1.06); }
.kf-btn--ghost { background: transparent; color: var(--kf-text); border: 2px solid var(--kf-border); }
.kf-btn--ghost:hover { border-color: var(--kf-primary); color: var(--kf-primary); }
.kf-actions { display: grid; gap: .7rem; margin-top: 1.4rem; }

/* ============================== kiosk ============================== */
.kf-kiosk { min-height: 100vh; display: flex; flex-direction: column; }

.kf-top { position: sticky; top: 0; z-index: 40; background: var(--kf-primary); color: #fff; box-shadow: 0 10px 26px -22px rgba(0,0,0,.9); }
.kf-top__in { display: flex; align-items: center; gap: .65rem; padding: .65rem clamp(12px, 3vw, 22px); }
.kf-top__logo { font-family: var(--kf-heading); font-weight: 400; font-size: 1.5rem; letter-spacing: .07em; color: #fff; text-transform: uppercase; line-height: 1; }
.kf-top__name { display: none; font-size: .82rem; font-weight: 700; color: rgba(255,255,255,.85); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 30vw; }
@media (min-width: 720px) { .kf-top__name { display: block; } }
.kf-mode { display: flex; gap: .25rem; background: rgba(255,255,255,.2); padding: .24rem; border-radius: 999px; }
.kf-mode button {
  border: 0; background: transparent; color: rgba(255,255,255,.88); cursor: pointer;
  font-size: .7rem; font-weight: 800; letter-spacing: .07em; text-transform: uppercase;
  padding: .42rem .7rem; border-radius: 999px; white-space: nowrap;
}
.kf-mode button[aria-pressed="true"] { background: #fff; color: var(--kf-primary); }
.kf-top__actions { margin-inline-start: auto; display: flex; gap: .4rem; }
.kf-ibtn {
  position: relative; width: 38px; height: 38px; flex: none; border-radius: 50%;
  border: 1px solid rgba(255,255,255,.45); background: transparent; color: #fff;
  display: grid; place-items: center; cursor: pointer;
}
.kf-ibtn:hover { background: rgba(255,255,255,.18); }
.kf-ibtn[aria-pressed="true"] { background: #fff; color: var(--kf-primary); border-color: #fff; }
.kf-ibtn svg { width: 18px; height: 18px; }
.kf-ibtn__badge {
  position: absolute; top: -5px; inset-inline-end: -5px; min-width: 18px; height: 18px; padding-inline: 4px;
  border-radius: 999px; background: #fff; color: var(--kf-primary); font-size: .64rem; font-weight: 800;
  display: grid; place-items: center;
}
.kf-search { padding: 0 clamp(12px, 3vw, 22px) .7rem; }
.kf-searchbox { display: flex; align-items: center; gap: .55rem; background: rgba(255,255,255,.16); border: 1px solid rgba(255,255,255,.3); border-radius: 999px; padding: .55rem 1rem; }
.kf-searchbox svg { width: 16px; height: 16px; color: rgba(255,255,255,.85); flex: none; }
.kf-searchbox input { flex: 1; min-width: 0; background: transparent; border: 0; outline: none; color: #fff; font-size: .9rem; }
.kf-searchbox input::placeholder { color: rgba(255,255,255,.7); }

/* category pills — mobile only (desktop uses the sidebar) */
.kf-pills {
  display: flex; gap: .45rem; overflow-x: auto; padding: .6rem clamp(12px, 3vw, 22px);
  background: var(--kf-bg); border-bottom: 1px solid var(--kf-border); scrollbar-width: none;
}
.kf-pills::-webkit-scrollbar { display: none; }
@media (min-width: 900px) { .kf-pills { display: none; } }
.kf-pill {
  flex: none; border: 1px solid var(--kf-border); background: var(--kf-card); color: var(--kf-text);
  border-radius: 999px; padding: .5rem .95rem; font-size: .8rem; font-weight: 700; white-space: nowrap; cursor: pointer;
}
.kf-pill[aria-selected="true"] { background: var(--kf-primary); border-color: var(--kf-primary); color: #fff; }

.kf-body { flex: 1; display: grid; grid-template-columns: 1fr; align-items: start; }
@media (min-width: 900px) { .kf-body { grid-template-columns: 240px 1fr; } }

.kf-side { display: none; }
@media (min-width: 900px) {
  .kf-side {
    display: block; position: sticky; top: 74px; align-self: start;
    max-height: calc(100vh - 74px); overflow: auto;
    background: var(--kf-card); border-inline-end: 1px solid var(--kf-border); padding: .8rem .6rem;
  }
}
.kf-side__title { margin: 0 .7rem .5rem; font-size: .68rem; font-weight: 800; letter-spacing: .2em; text-transform: uppercase; color: var(--kf-muted); }
.kf-side button {
  width: 100%; display: flex; align-items: center; gap: .55rem; text-align: start; cursor: pointer;
  border: 0; background: transparent; border-inline-start: 3px solid transparent;
  padding: .72rem .75rem; border-radius: 10px; font-size: .9rem; font-weight: 700; color: var(--kf-text);
}
.kf-side button:hover { background: color-mix(in srgb, var(--kf-text) 5%, transparent); }
.kf-side button[aria-selected="true"] {
  background: color-mix(in srgb, var(--kf-primary) 9%, transparent);
  color: var(--kf-primary); border-inline-start-color: var(--kf-primary);
}
.kf-side button span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.kf-main { padding: clamp(12px, 3vw, 22px) clamp(12px, 3vw, 22px) 130px; min-width: 0; }

/* promo banner */
.kf-banner { position: relative; border-radius: 20px; overflow: hidden; min-height: clamp(180px, 30vw, 260px); display: flex; align-items: flex-end; background: #161616; }
.kf-banner img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .78; }
.kf-banner__in { position: relative; width: 100%; padding: clamp(18px, 4vw, 30px); background: linear-gradient(0deg, rgba(0,0,0,.8) 12%, rgba(0,0,0,0) 100%); color: #fff; }
.kf-banner__in h2 { font-family: var(--kf-heading); font-weight: 400; text-transform: uppercase; font-size: clamp(34px, 7vw, 62px); line-height: .92; margin: 0; }
.kf-banner__in p { margin: .45rem 0 0; font-size: .86rem; color: rgba(255,255,255,.85); max-width: 46ch; }
.kf-banner__chip { display: inline-block; background: #fff; color: var(--kf-primary); font-size: .68rem; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; padding: .3rem .65rem; border-radius: 999px; margin-bottom: .6rem; }

/* sections + product grid */
.kf-sec { margin-top: 1.7rem; scroll-margin-top: 120px; }
.kf-sec__head { display: flex; align-items: flex-end; justify-content: space-between; gap: .8rem; border-bottom: 3px solid var(--kf-primary); padding-bottom: .4rem; }
.kf-sec__title { font-family: var(--kf-heading); font-weight: 400; text-transform: uppercase; letter-spacing: .02em; font-size: clamp(20px, 4vw, 30px); margin: 0; line-height: 1.05; }
.kf-sec__note { display: block; font-size: .74rem; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: var(--kf-muted); margin-top: .25rem; }
.kf-editbar {
  border: 1px dashed var(--kf-border); background: transparent; color: var(--kf-muted);
  border-radius: 999px; padding: .4rem .85rem; font-size: .76rem; font-weight: 700; cursor: pointer; flex: none;
}
.kf-editbar:hover { color: var(--kf-primary); border-color: var(--kf-primary); }

.kf-grid { display: grid; gap: .85rem; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); margin-top: 1rem; }
.kf-card {
  position: relative; display: flex; flex-direction: column; text-align: start; color: inherit; cursor: pointer;
  background: var(--kf-card); border: 1px solid var(--kf-border); border-radius: 18px; overflow: hidden;
  box-shadow: 0 14px 30px -26px rgba(0,0,0,.7); transition: transform .16s ease, box-shadow .16s ease;
}
.kf-card:hover { transform: translateY(-3px); box-shadow: 0 22px 38px -26px rgba(0,0,0,.65); }
.kf-card:focus-visible { outline: 2px solid var(--kf-primary); outline-offset: 2px; }
.kf-card__img { aspect-ratio: 4 / 3; background: color-mix(in srgb, var(--kf-text) 5%, transparent); overflow: hidden; }
.kf-card__img img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .3s ease; }
.kf-card:hover .kf-card__img img { transform: scale(1.06); }
.kf-card__body { display: flex; flex-direction: column; gap: .3rem; padding: .75rem .85rem .9rem; flex: 1; }
.kf-card__badge { position: absolute; top: .6rem; inset-inline-start: .6rem; background: var(--kf-primary); color: #fff; font-size: .62rem; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; padding: .28rem .6rem; border-radius: 999px; z-index: 1; }
.kf-card__name { margin: 0; font-size: .94rem; font-weight: 800; line-height: 1.25; }
.kf-card__desc { margin: 0; color: var(--kf-muted); font-size: .76rem; line-height: 1.45; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.kf-card__foot { margin-top: auto; display: flex; align-items: center; justify-content: space-between; gap: .5rem; padding-top: .55rem; }
.kf-price { font-family: var(--kf-heading); font-size: 1.15rem; color: var(--kf-primary); line-height: 1; }
.kf-price s { font-family: var(--kf-body); font-size: .76rem; color: var(--kf-muted); margin-inline-start: .35rem; }
.kf-add { border: 0; background: var(--kf-button); color: #fff; border-radius: 999px; padding: .45rem .95rem; font-size: .74rem; font-weight: 800; letter-spacing: .06em; cursor: pointer; text-transform: uppercase; }
.kf-add:hover { filter: brightness(1.08); }
.kf-add:disabled { opacity: .45; cursor: not-allowed; }
.kf-card__del {
  position: absolute; top: .5rem; inset-inline-end: .5rem; width: 26px; height: 26px; z-index: 1;
  border: 0; border-radius: 50%; background: rgba(0,0,0,.55); color: #fff; font-size: .8rem; cursor: pointer;
}
.kf-empty { color: var(--kf-muted); text-align: center; padding: 2.4rem 1rem; font-size: .9rem; }

/* fixed bottom bar — flush to the viewport edges (no radius / no side margins) */
.kf-bottom {
  position: fixed; inset-inline: 0; bottom: 0; z-index: 45;
  display: flex; align-items: center; gap: .75rem;
  padding: .7rem clamp(12px, 3vw, 22px);
  padding-bottom: calc(.7rem + env(safe-area-inset-bottom, 0px));
  background: var(--kf-card); border-top: 1px solid var(--kf-border);
  box-shadow: 0 -16px 36px -26px rgba(0,0,0,.75);
}
.kf-cancel { border: 1px solid var(--kf-border); background: var(--kf-card); color: var(--kf-text); border-radius: 999px; padding: .7rem 1.15rem; font-size: .82rem; font-weight: 700; cursor: pointer; flex: none; white-space: nowrap; }
.kf-cancel:hover { border-color: var(--kf-primary); color: var(--kf-primary); }
.kf-basket {
  display: inline-flex; align-items: center; gap: .6rem; flex: none;
  /* narrow screens: sits at the end of the row (never overlaps Cancel) */
  margin-inline-start: auto; white-space: nowrap;
  border: 0; background: var(--kf-button); color: #fff; border-radius: 999px;
  padding: .78rem 1.35rem; font-size: .9rem; font-weight: 800; cursor: pointer;
  box-shadow: 0 18px 36px -18px color-mix(in srgb, var(--kf-primary) 80%, transparent);
}
.kf-basket svg { width: 18px; height: 18px; }
.kf-basket:hover { filter: brightness(1.07); }
.kf-basket:disabled { background: color-mix(in srgb, var(--kf-text) 14%, transparent); color: var(--kf-muted); box-shadow: none; cursor: not-allowed; }
.kf-bottom__meta {
  display: none; font-size: .78rem; color: var(--kf-muted);
  flex: 1 1 auto; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
}
@media (min-width: 560px) { .kf-bottom__meta { display: block; } }
/* wide screens: classic kiosk bar — Cancel left · meta right · basket centered */
@media (min-width: 860px) {
  .kf-basket { position: absolute; left: 50%; transform: translateX(-50%); margin-inline-start: 0; }
  .kf-bottom__meta { position: absolute; inset-inline-end: clamp(12px, 3vw, 22px); max-width: 32%; flex: none; text-align: end; }
}
/* very narrow phones — keep every control on one line */
@media (max-width: 420px) {
  .kf-bottom { gap: .5rem; padding-inline: 10px; }
  .kf-cancel { padding: .6rem .85rem; font-size: .76rem; }
  .kf-basket { padding: .7rem 1rem; font-size: .82rem; gap: .45rem; }
  .kf-basket svg { width: 16px; height: 16px; }
}

/* ============================ product detail ============================ */
.kf-detail { position: fixed; inset: 0; z-index: 70; background: rgba(8,8,10,.6); display: flex; align-items: flex-end; justify-content: center; padding-top: 80px; }
@media (min-width: 760px) { .kf-detail { align-items: center; } }
.kf-detail__panel {
  width: min(540px, 100%); max-height: calc(100vh - 104px); overflow-y: auto;
  background: var(--kf-card); border-radius: 26px 26px 0 0;
}
@media (min-width: 760px) { .kf-detail__panel { border-radius: 26px; } }
.kf-detail__head { position: relative; background: linear-gradient(135deg, var(--kf-primary) 0%, var(--kf-accent) 100%); color: #fff; padding: 1rem 1.1rem 1.2rem; }
.kf-detail__head img { width: 100%; aspect-ratio: 16 / 10; object-fit: cover; border-radius: 16px; margin-top: .5rem; display: block; }
.kf-detail__x {
  position: absolute; top: .7rem; inset-inline-end: .7rem; width: 36px; height: 36px; border-radius: 50%;
  border: 0; background: rgba(0,0,0,.32); color: #fff; font-size: 1rem; cursor: pointer;
}
.kf-detail__x:hover { background: rgba(0,0,0,.5); }
.kf-detail__kicker { margin: 0; font-size: .68rem; font-weight: 800; letter-spacing: .2em; text-transform: uppercase; color: rgba(255,255,255,.85); }
.kf-detail__body { padding: 1rem 1.15rem 1.4rem; }
.kf-detail__name { font-family: var(--kf-heading); font-weight: 400; text-transform: uppercase; font-size: clamp(24px, 6vw, 34px); line-height: 1; margin: 0; }
.kf-detail__desc { margin: .55rem 0 0; color: var(--kf-muted); font-size: .88rem; line-height: 1.6; }
.kf-detail__price { font-family: var(--kf-heading); font-size: 2.1rem; line-height: 1; color: var(--kf-primary); margin: .9rem 0 0; }
.kf-detail__price s { font-family: var(--kf-body); font-size: .9rem; color: var(--kf-muted); margin-inline-start: .5rem; }
.kf-qty { display: flex; align-items: center; gap: .7rem; margin-top: 1rem; }
.kf-qty__label { font-size: .78rem; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; color: var(--kf-muted); }
.kf-qty button { width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--kf-border); background: transparent; color: var(--kf-text); font-size: 1.05rem; cursor: pointer; }
.kf-qty button:hover { border-color: var(--kf-primary); color: var(--kf-primary); }
.kf-qty b { min-width: 1.6rem; text-align: center; font-family: var(--kf-heading); font-size: 1.2rem; font-weight: 400; }
.kf-detail__add { margin-top: 1.1rem; }
.kf-detail__cats {
  display: flex; gap: .45rem; overflow-x: auto; padding-top: 1.1rem; margin-top: 1.2rem;
  border-top: 1px solid var(--kf-border); scrollbar-width: none;
}
.kf-detail__cats::-webkit-scrollbar { display: none; }
.kf-detail__cats button {
  flex: none; border: 1px solid var(--kf-border); background: transparent; color: var(--kf-text);
  border-radius: 999px; padding: .5rem .95rem; font-size: .78rem; font-weight: 700; white-space: nowrap; cursor: pointer;
}
.kf-detail__cats button[aria-selected="true"] { background: var(--kf-accent); border-color: var(--kf-accent); color: #fff; }

/* ============================ cart drawer ============================ */
.kf-drawer { position: fixed; inset: 0; z-index: 80; display: flex; align-items: flex-end; justify-content: center; background: rgba(8,8,10,.55); padding-top: 80px; }
@media (min-width: 720px) { .kf-drawer { align-items: center; } }
.kf-drawer__panel {
  width: min(470px, 100%); max-height: calc(100vh - 104px); overflow-y: auto;
  background: var(--kf-card); color: var(--kf-text); border: 1px solid var(--kf-border);
  border-radius: 24px 24px 0 0; box-shadow: 0 -26px 64px -26px rgba(0,0,0,.7);
}
@media (min-width: 720px) { .kf-drawer__panel { border-radius: 24px; } }
.kf-drawer__head { position: sticky; top: 0; display: flex; align-items: center; justify-content: space-between; gap: .6rem; padding: 1rem 1.2rem; background: var(--kf-card); border-bottom: 1px solid var(--kf-border); }
.kf-drawer__head h3 { margin: 0; font-family: var(--kf-heading); font-weight: 400; font-size: 1.25rem; text-transform: uppercase; letter-spacing: .04em; }
.kf-drawer__body { padding: .9rem 1.2rem; display: grid; gap: .85rem; }
.kf-line { display: flex; align-items: center; gap: .7rem; }
.kf-line__info { flex: 1; min-width: 0; }
.kf-line__info p { margin: 0; font-size: .9rem; font-weight: 700; }
.kf-line__meta { color: var(--kf-muted); font-size: .8rem; }
.kf-line__qty { display: flex; align-items: center; gap: .4rem; }
.kf-line__qty button { width: 26px; height: 26px; border-radius: 50%; border: 1px solid var(--kf-border); background: transparent; color: var(--kf-text); cursor: pointer; font-weight: 700; }
.kf-line__qty b { min-width: 1.2rem; text-align: center; font-size: .9rem; }
.kf-x { background: transparent; border: 0; color: var(--kf-muted); font-size: 1.05rem; cursor: pointer; padding: .2rem .4rem; }
.kf-x:hover { color: var(--kf-primary); }
.kf-drawer__foot { position: sticky; bottom: 0; background: var(--kf-card); border-top: 1px solid var(--kf-border); padding: 1rem 1.2rem 1.3rem; }
.kf-total { display: flex; justify-content: space-between; font-family: var(--kf-heading); font-size: 1.1rem; text-transform: uppercase; margin-bottom: .8rem; }

/* ============================ info + footer ============================ */
.kf-info { margin-top: 2rem; }
.kf-info__title { font-family: var(--kf-heading); font-weight: 400; text-transform: uppercase; font-size: clamp(20px, 4vw, 28px); margin: 0 0 .8rem; }
.kf-cards { display: grid; gap: .75rem; }
@container kf (min-width: 560px) { .kf-cards--2 { grid-template-columns: 1fr 1fr; } }
.kf-cardbox { background: var(--kf-card); border: 1px solid var(--kf-border); border-radius: var(--kf-radius); padding: .95rem 1rem; }
.kf-cardbox h4 { margin: 0 0 .35rem; font-size: .88rem; font-weight: 800; display: flex; align-items: center; gap: .45rem; }
.kf-cardbox h4 svg { width: 16px; height: 16px; color: var(--kf-primary); }
.kf-cardbox p { margin: 0 0 .25rem; color: var(--kf-muted); font-size: .82rem; line-height: 1.55; }
.kf-cardbox p:last-child { margin-bottom: 0; }
.kf-cardbox a { color: var(--kf-primary); text-decoration: none; }

.kf-footer { border-top: 1px solid var(--kf-border); padding-block: 1.3rem 6rem; margin-top: 1.2rem; }
.kf-footer__in { display: flex; flex-wrap: wrap; gap: .5rem 1.4rem; align-items: center; justify-content: space-between; }
.kf-footer p { margin: 0; color: var(--kf-muted); font-size: .78rem; }
.kf-footer a { color: var(--kf-primary); text-decoration: none; font-size: .78rem; }
`

/* ------------------------------------------------------------------ *
 * Helpers
 * ------------------------------------------------------------------ */

type ScreenId = 'intro' | 'rewards' | 'otp' | 'menu'
type DineMode = 'eat-in' | 'take-out'

function kfSignature(line: { options: Array<{ groupId: string; optionId: string }> }): string {
  return line.options.map((o) => `${o.groupId}:${o.optionId}`).sort().join('|')
}

function addToCart(r: Restaurant, item: MenuItem, qty = 1) {
  useCartStore.getState().add({
    restaurantId: r.id,
    slug: r.slug,
    restaurantName: tx(r.name) || 'Restaurant',
    item,
    displayName: tx(item.name) || 'Item',
    options: [],
    note: '',
    qty,
  })
}

/* ---------------------------- icons ---------------------------- */

const ICON = {
  back: <path d="M15 5l-7 7 7 7" />,
  search: (<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></>),
  filter: (<><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></>),
  cart: (<><path d="M4 5h2l2.2 10.2a1.5 1.5 0 0 0 1.5 1.3h7.6a1.5 1.5 0 0 0 1.5-1.2L20.5 8H6.4" /><circle cx="10" cy="20" r="1.3" fill="currentColor" stroke="none" /><circle cx="17.5" cy="20" r="1.3" fill="currentColor" stroke="none" /></>),
  dineIn: (<><path d="M7 3v8a2 2 0 0 0 2 2v8" /><path d="M5 3v5a2 2 0 0 0 2 2" /><path d="M17 3c-1.6 1.2-2.4 3.2-2.4 5.4 0 1.6.8 2.6 2.4 2.6v9.9" /></>),
  takeOut: (<><path d="M5 8h14l-1.2 12.2a1.6 1.6 0 0 1-1.6 1.4H7.8a1.6 1.6 0 0 1-1.6-1.4L5 8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>),
  clock: (<><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>),
  pin: (<><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z" /><circle cx="12" cy="10" r="2.6" /></>),
  phone: <path d="M6.5 4h3l1.5 4-2 1.5a12 12 0 0 0 5.5 5.5L16 13l4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 6.2 2 2 0 0 1 6.5 4z" />,
  info: (<><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5" /><circle cx="12" cy="8" r=".8" fill="currentColor" stroke="none" /></>),
}

function Ico({ path, filled = false }: { path: ReactElement; filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {path}
    </svg>
  )
}

/* ---------------------------- flow screens ---------------------------- */

function IntroScreen({ r, onPick, onSkip }: {
  r: Restaurant
  onPick: (mode: DineMode) => void
  onSkip: () => void
}) {
  return (
    <div className="kf-stage">
      <div className="kf-stage__in">
        <p className="kf-stage__eyebrow">Self order kiosk</p>
        <h1 className="kf-logo">{r.logoImage ? <img src={r.logoImage} alt="" style={{ maxHeight: '46vh' }} /> : <Ed path="logoText" fallback="DIGITAL" label="Logo" />}</h1>
        <p className="kf-tag"><Ed path="tagline" fallback="Fresh, fast and made to order" label="Tagline" /></p>

        <div className="kf-choose">
          <button type="button" className="kf-choice" onClick={() => onPick('eat-in')}>
            <Ico path={ICON.dineIn} />
            Eat in
            <small>Dine in the restaurant</small>
          </button>
          <button type="button" className="kf-choice" onClick={() => onPick('take-out')}>
            <Ico path={ICON.takeOut} />
            Take out
            <small>Grab it and go</small>
          </button>
        </div>

        <div className="kf-stage__links">
          <button type="button" className="kf-link" onClick={onSkip}>Skip to the menu</button>
        </div>
      </div>
    </div>
  )
}

function RewardsScreen({ onContinue, onSkip, onBack }: {
  onContinue: () => void
  onSkip: () => void
  onBack: () => void
}) {
  return (
    <div className="kf-stage">
      <div className="kf-stage__in">
        <div className="kf-panel">
          <button type="button" className="kf-panel__back" onClick={onBack}><Ico path={ICON.back} /> Back</button>
          <p className="kf-stage__eyebrow" style={{ color: 'var(--kf-muted)' }}>Rewards</p>
          <h2 className="kf-h1">Believers eat free</h2>
          <p className="kf-sub">Collect a stamp with every order and unlock a free bucket when you hit ten.</p>

          <div className="kf-rewards">
            <div>
              <div className="kf-points">1,250 <span>points</span></div>
              <div className="kf-progress"><i style={{ width: '62%' }} /></div>
              <div className="kf-rewards__meta"><span>750 to the next reward</span><span>Tier: Gold</span></div>
            </div>
            <div className="kf-perk"><b>★</b><span>Order at the kiosk, scan your code and every £1 adds 10 points to your balance.</span></div>
          </div>

          <div className="kf-actions">
            <button type="button" className="kf-btn" onClick={onContinue}>Continue with my code</button>
            <button type="button" className="kf-btn kf-btn--ghost" onClick={onSkip}>Not now — just order</button>
          </div>
        </div>
      </div>
    </div>
  )
}

function OtpScreen({ code, onKey, onContinue, onBack, onSkip }: {
  code: string
  onKey: (k: string) => void
  onContinue: () => void
  onBack: () => void
  onSkip: () => void
}) {
  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9']
  return (
    <div className="kf-stage">
      <div className="kf-stage__in">
        <div className="kf-panel">
          <button type="button" className="kf-panel__back" onClick={onBack}><Ico path={ICON.back} /> Back</button>
          <p className="kf-stage__eyebrow" style={{ color: 'var(--kf-muted)' }}>Verify</p>
          <h2 className="kf-h1">Enter your code</h2>
          <p className="kf-sub">We sent a 4-digit code to your phone. Type it below to unlock your rewards.</p>

          <div className="kf-otp" aria-label="Verification code">
            {[0, 1, 2, 3].map((i) => <b key={i} className={code[i] ? 'on' : ''}>{code[i] || '·'}</b>)}
          </div>

          <div className="kf-keys">
            {digits.map((d) => (
              <button key={d} type="button" data-key={d} onClick={() => onKey(d)} disabled={code.length >= 4}>{d}</button>
            ))}
            <button type="button" data-key="del" onClick={() => onKey('del')}>⌫</button>
            <button type="button" data-key="0" onClick={() => onKey('0')} disabled={code.length >= 4}>0</button>
            <button type="button" data-key="ok" onClick={onContinue} disabled={code.length < 4}>Start</button>
          </div>

          <p className="kf-otp__hint">Any 4 digits work in this demo. <button type="button" className="kf-link" style={{ color: 'var(--kf-primary)' }} onClick={onSkip}>Skip</button></p>
        </div>
      </div>
    </div>
  )
}

/* ---------------------------- cart drawer ---------------------------- */

function KfDrawer({ onClose, onCheckout, currency, restaurantId }: { onClose: () => void; onCheckout: () => void; currency?: string; restaurantId?: string }) {
  const store = useCartStore()
  /* a basket built for another restaurant never leaks into this kiosk */
  const own = !restaurantId || !store.restaurantId || store.restaurantId === restaurantId
  const cart = { ...store, lines: own ? store.lines : [], count: own ? store.count : 0, subtotal: own ? store.subtotal : 0 }
  return (
    <div className="kf-drawer" role="dialog" aria-label="Basket" onClick={onClose}>
      <div className="kf-drawer__panel" onClick={(e) => e.stopPropagation()}>
        <div className="kf-drawer__head">
          <h3>Your basket · {cart.count}</h3>
          <button type="button" className="kf-x" aria-label="Close basket" onClick={onClose}>✕</button>
        </div>
        <div className="kf-drawer__body">
          {cart.lines.length === 0 ? <p className="kf-empty">Your basket is empty.</p> : cart.lines.map((line) => {
            const sig = kfSignature(line)
            return (
              <div key={`${line.itemId}-${sig}`} className="kf-line">
                <div className="kf-line__info">
                  <p>{line.name}</p>
                  <span className="kf-line__meta">{money(line.price, currency || '£')} × {line.qty}</span>
                </div>
                <div className="kf-line__qty">
                  <button type="button" aria-label="Decrease" onClick={() => cart.setQty(line.itemId, sig, line.qty - 1)}>−</button>
                  <b>{line.qty}</b>
                  <button type="button" aria-label="Increase" onClick={() => cart.setQty(line.itemId, sig, line.qty + 1)}>+</button>
                </div>
                <button type="button" className="kf-x" aria-label="Remove" onClick={() => cart.remove(line.itemId, sig)}>✕</button>
              </div>
            )
          })}
        </div>
        {cart.lines.length > 0 ? (
          <div className="kf-drawer__foot">
            <div className="kf-total"><span>Total</span><span>{money(cart.subtotal, currency || '£')}</span></div>
            <button type="button" className="kf-btn" onClick={onCheckout}>Checkout</button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

/* ---------------------------- product detail ---------------------------- */

function DetailSheet({
  item, base, catId, cats, currency, qty, onQtyChange, onAdd, onClose, onPickCat,
  editable, onMenuEdit,
}: {
  item: MenuItem
  base: string
  catId: string
  cats: Array<{ id: string; name: string }>
  currency?: string
  qty: number
  onQtyChange: (n: number) => void
  onAdd: () => void
  onClose: () => void
  onPickCat: (id: string) => void
  editable?: boolean
  onMenuEdit?: (recipe: (draft: Restaurant) => void) => void
}) {
  return (
    <div className="kf-detail" role="dialog" aria-modal="true" aria-label="Product detail" onClick={onClose}>
      <div className="kf-detail__panel" onClick={(e) => e.stopPropagation()}>
        <div className="kf-detail__head">
          <button type="button" className="kf-detail__x" aria-label="Close" onClick={onClose}>✕</button>
          <p className="kf-detail__kicker">{cats.find((c) => c.id === catId)?.name}</p>
          {item.image
            ? <EdImage path={`${base}.image`} src={item.image} alt={tx(item.name)} label="Product photo" style={imageFitStyle(item.imageFit) as CSSProperties} />
            : <img src={IMG.grilledMeat} alt="" />}
        </div>
        <div className="kf-detail__body">
          <h2 className="kf-detail__name"><Ed path={`${base}.name`} label="Product name" /></h2>
          <p className="kf-detail__desc"><Ed path={`${base}.description`} multiline label="Product description" /></p>
          <p className="kf-detail__price">
            <Ed numeric path={`${base}.price`} format={(v) => money(Number(v) || 0, currency || '£')} label="Product price" />
            {item.compareAt ? <s>{money(item.compareAt, currency || '£')}</s> : null}
          </p>

          <div className="kf-qty">
            <span className="kf-qty__label">Quantity</span>
            <button type="button" aria-label="Less" onClick={() => onQtyChange(Math.max(1, qty - 1))}>−</button>
            <b>{qty}</b>
            <button type="button" aria-label="More" onClick={() => onQtyChange(Math.min(20, qty + 1))}>+</button>
            {editable ? (
              <button
                type="button" className="kf-editbar" style={{ marginInlineStart: 'auto' }}
                onClick={() => {
                  void confirmDialog({ title: 'Remove this dish from the menu?', tone: 'danger' }).then((ok) => {
                    if (!ok) return
                    onMenuEdit?.((d) => {
                      const ci = d.menu.findIndex((m) => m.id === catId)
                      if (ci >= 0) d.menu[ci].items.splice(d.menu[ci].items.findIndex((it) => it.id === item.id), 1)
                    })
                    onClose()
                  })
                }}
              >Remove dish</button>
            ) : null}
          </div>

          <button type="button" className="kf-btn kf-detail__add" disabled={!item.available} onClick={onAdd}>
            {item.available ? `Add ${qty} to basket` : 'Currently unavailable'}
          </button>

          <div className="kf-detail__cats" role="tablist" aria-label="Categories">
            {cats.map((c) => (
              <button key={c.id} type="button" role="tab" aria-selected={c.id === catId} onClick={() => onPickCat(c.id)}>{c.name}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------------------------- site ---------------------------- */

export function KfcSite({
  restaurant: r, interactive = true, currency, editable = false,
  onActiveChange, onCommit, onStyle, onMenuEdit,
}: Props): ReactElement {
  /* the kiosk flow only runs on the live/preview site — the editor opens the board */
  const [screen, setScreen] = useState<ScreenId>(() => (editable || !interactive ? 'menu' : 'intro'))
  const [dine, setDine] = useState<DineMode>('eat-in')
  const [code, setCode] = useState('')
  const [detail, setDetail] = useState<{ item: MenuItem; base: string; catId: string } | null>(null)
  const [qty, setQty] = useState(1)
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

  /* smooth-scroll to a category, clearing the sticky top bar + pills */
  const scrollToCat = (id: string) => {
    const el = document.getElementById(`kf-cat-${id}`)
    if (!el) return
    const offset = ((document.querySelector('.kf-top') as HTMLElement | null)?.offsetHeight ?? 0) + 72
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' })
    setActiveCat(id)
  }

  /* scrollspy: whichever category crosses under the sticky bar wins */
  useEffect(() => {
    if (screen !== 'menu') return
    const ids = allCats.map((c) => `kf-cat-${c.id}`)
    if (ids.length === 0) return
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const bar = document.querySelector('.kf-top') as HTMLElement | null
        const line = (bar?.offsetHeight ?? 0) + 80
        let current = ids[0]
        for (const id of ids) {
          const el = document.getElementById(id)
          if (el && el.getBoundingClientRect().top <= line) current = id
        }
        const catId = current.replace('kf-cat-', '')
        setActiveCat((prev) => (prev === catId ? prev : catId))
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf) }
  }, [allCats, screen])

  /* opening a category from the sidebar/pills while another screen is up */
  useEffect(() => {
    if (screen === 'menu' && activeCat) window.scrollTo({ top: 0, behavior: 'auto' })
    // only when the flow restarts, not on every pill tap
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen])

  const openDetail = (item: MenuItem, base: string, catId: string) => {
    setDetail({ item, base, catId })
    setQty(1)
  }

  /* the kiosk only ever shows its own restaurant's basket */
  const ownCart = !cart.restaurantId || cart.restaurantId === r.id
  const count = ownCart ? cart.count : 0
  const subtotal = ownCart ? cart.subtotal : 0

  const openCheckout = () => { setCartOpen(false); setCheckoutOpen(true) }

  const addDetailToCart = () => {
    if (!detail) return
    addToCart(r, detail.item, qty)
    setDetail(null)
    setCartOpen(true)
  }

  /* jump to the first dish of a category from the detail pills */
  const pickDetailCat = (catId: string) => {
    const cat = allCats.find((c) => c.id === catId)
    if (!cat || cat.items.length === 0) return
    openDetail(cat.items[0].item, cat.items[0].base, catId)
  }

  const cancelOrder = () => {
    void confirmDialog({ title: 'Cancel this order?', message: 'The basket will be cleared and the kiosk returns to the start.', tone: 'danger' }).then((ok) => {
      if (!ok) return
      void useCartStore.getState().clear()
      setDine('eat-in'); setCode(''); setQuery(''); setDetail(null)
      setScreen('intro')
      window.scrollTo({ top: 0, behavior: 'auto' })
    })
  }

  const banner = allCats.flatMap((c) => c.items).find(({ item }) => item.featured)?.item || allCats[0]?.items[0]?.item || null

  /* ============================ flow screens ============================ */
  if (screen === 'intro') {
    return (
      <InlineEditProvider restaurant={r} enabled={editable} onActiveChange={onActiveChange} onCommit={onCommit} onStyle={onStyle}>
        <div className="kf-root" style={kfVars(r)} data-mode="site" data-variant={(r.design?.layout as any)?.variant || 'kfc'}>
          <style>{KF_STYLE}</style>
          <IntroScreen
            r={r}
            onPick={(m) => { setDine(m); setScreen('menu') }}
            onSkip={() => setScreen('menu')}
          />
        </div>
      </InlineEditProvider>
    )
  }

  if (screen === 'rewards') {
    return (
      <InlineEditProvider restaurant={r} enabled={editable} onActiveChange={onActiveChange} onCommit={onCommit} onStyle={onStyle}>
        <div className="kf-root" style={kfVars(r)} data-mode="site" data-variant={(r.design?.layout as any)?.variant || 'kfc'}>
          <style>{KF_STYLE}</style>
          <RewardsScreen onContinue={() => setScreen('otp')} onSkip={() => setScreen('menu')} onBack={() => setScreen('intro')} />
        </div>
      </InlineEditProvider>
    )
  }

  if (screen === 'otp') {
    return (
      <InlineEditProvider restaurant={r} enabled={editable} onActiveChange={onActiveChange} onCommit={onCommit} onStyle={onStyle}>
        <div className="kf-root" style={kfVars(r)} data-mode="site" data-variant={(r.design?.layout as any)?.variant || 'kfc'}>
          <style>{KF_STYLE}</style>
          <OtpScreen
            code={code}
            onKey={(k) => setCode((prev) => (k === 'del' ? prev.slice(0, -1) : prev.length < 4 ? prev + k : prev))}
            onContinue={() => setScreen('menu')}
            onBack={() => setScreen('rewards')}
            onSkip={() => setScreen('menu')}
          />
        </div>
      </InlineEditProvider>
    )
  }

  /* ============================== kiosk board ============================== */
  return (
    <InlineEditProvider restaurant={r} enabled={editable} onActiveChange={onActiveChange} onCommit={onCommit} onStyle={onStyle}>
      <div className="kf-root" style={kfVars(r)} data-mode="site" data-interactive={interactive ? 'true' : 'false'} data-variant={(r.design?.layout as any)?.variant || 'kfc'}>
        <style>{KF_STYLE}</style>

        <div className="kf-page">
          <div className="kf-kiosk">
            {/* --- top bar --- */}
            <header className="kf-top">
              <div className="kf-top__in">
                <span className="kf-top__logo">{r.logoImage ? <img src={r.logoImage} alt="" style={{ height: 30, width: 'auto' }} /> : <Ed path="logoText" fallback="DIGITAL" label="Logo" />}</span>
                <span className="kf-top__name"><Ed path="name" label="Restaurant name" /></span>

                <div className="kf-mode" role="group" aria-label="Dining type">
                  <button type="button" aria-pressed={dine === 'eat-in'} onClick={() => setDine('eat-in')}>Eat in</button>
                  <button type="button" aria-pressed={dine === 'take-out'} onClick={() => setDine('take-out')}>Take out</button>
                </div>

                <div className="kf-top__actions">
                  <button type="button" className="kf-ibtn" aria-label="Search" aria-pressed={searchOpen} onClick={() => setSearchOpen((v) => { if (v) setQuery(''); return !v })}>
                    <Ico path={ICON.search} />
                  </button>
                  <button type="button" className="kf-ibtn" aria-label="Available only" aria-pressed={availableOnly} onClick={() => setAvailableOnly((v) => !v)}>
                    <Ico path={ICON.filter} />
                  </button>
                  <button type="button" className="kf-ibtn" aria-label="Open basket" onClick={() => setCartOpen(true)}>
                    <Ico path={ICON.cart} />
                    {count > 0 ? <span className="kf-ibtn__badge">{count}</span> : null}
                  </button>
                </div>
              </div>
              {searchOpen ? (
                <div className="kf-search">
                  <div className="kf-searchbox">
                    <Ico path={ICON.search} />
                    <input type="search" value={query} placeholder="Search the menu…" aria-label="Search menu" onChange={(e) => setQuery(e.target.value)} />
                  </div>
                </div>
              ) : null}

              {/* --- mobile category pills (inside sticky header so it stays fixed on phone) --- */}
              {secOn('menu') ? (
              <nav className="kf-pills" aria-label="Categories">
                {allCats.map((c) => (
                  <button key={c.id} type="button" className="kf-pill" role="tab" aria-selected={activeId === c.id} onClick={() => scrollToCat(c.id)}>{c.name}</button>
                ))}
              </nav>
              ) : null}
            </header>

            <div className="kf-body">
              {/* --- desktop sidebar --- */}
              {secOn('menu') ? (
              <aside className="kf-side" aria-label="Categories">
                <p className="kf-side__title">Menu</p>
                {allCats.map((c) => (
                  <button key={c.id} type="button" aria-selected={activeId === c.id} onClick={() => scrollToCat(c.id)}>
                    <span>{c.name}</span>
                  </button>
                ))}
              </aside>
              ) : null}

              {/* --- board --- */}
              <main className="kf-main">
                {secOn('featured') ? (
                <div className="kf-banner">
                  {banner?.image ? <img src={banner.image} alt="" /> : <img src={r.heroImage || IMG.burgersBoard} alt="" />}
                  <div className="kf-banner__in">
                    <span className="kf-banner__chip">Order at the kiosk</span>
                    <h2>{tx(allCats[0]?.name) || 'BOOM MENU'}</h2>
                    {secOn('about') ? <p><Ed path="description" multiline fallback="Fried chicken, burgers, buckets and sides — tap any dish for the detail." label="About" /></p> : null}
                  </div>
                </div>
                ) : null}

                {secOn('menu') ? visible.map((cat) => (
                  <section key={cat.id} className="kf-sec" id={`kf-cat-${cat.id}`}>
                    <div className="kf-sec__head">
                      <div>
                        <h2 className="kf-sec__title">
                          <Ed as="span" path={`${cat.base}.name`} fallback={cat.name} label="Category title" />
                        </h2>
                        {cat.note ? <span className="kf-sec__note">{cat.note}</span> : null}
                      </div>
                      {editable ? (
                        <button
                          type="button" className="kf-editbar"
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
                          type="button" className="kf-editbar" style={{ marginTop: '.9rem' }}
                          onClick={() => onMenuEdit?.((d) => {
                            const idx = d.menu.findIndex((m) => m.id === cat.id)
                            if (idx >= 0) d.menu[idx].items.push({ id: `item-${Date.now()}`, name: 'New dish', description: '', price: 0, compareAt: null, image: '', available: true, featured: false, popular: false })
                          })}
                        >+ Add dish</button>
                      ) : <p className="kf-empty">Nothing here yet.</p>
                    ) : (
                      <div className="kf-grid">
                        {cat.items.map(({ item, base }) => (
                          <div
                            key={item.id || base}
                            className="kf-card"
                            role="button"
                            tabIndex={0}
                            onClick={() => openDetail(item, base, cat.id)}
                            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDetail(item, base, cat.id) } }}
                          >
                            {item.popular ? <span className="kf-card__badge">Popular</span> : null}
                            {editable ? (
                              <button
                                type="button" className="kf-card__del" aria-label="Delete dish"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  void confirmDialog({ title: 'Delete this dish?', tone: 'danger' }).then((ok) => {
                                    if (!ok) return
                                    onMenuEdit?.((d) => {
                                      const ci = d.menu.findIndex((m) => m.id === cat.id)
                                      if (ci >= 0) d.menu[ci].items.splice(d.menu[ci].items.findIndex((it) => it.id === item.id), 1)
                                    })
                                  })
                                }}
                              >✕</button>
                            ) : null}
                            <div className="kf-card__img">
                              {item.image
                                ? <EdImage path={`${base}.image`} src={item.image} alt={tx(item.name) || ''} label="Product photo" style={imageFitStyle(item.imageFit) as CSSProperties} />
                                : <img src={IMG.grilledMeat} alt="" />}
                            </div>
                            <div className="kf-card__body">
                              <p className="kf-card__name">{item.name}</p>
                              {item.description ? <p className="kf-card__desc">{item.description}</p> : null}
                              <div className="kf-card__foot">
                                <span className="kf-price">
                                  {money(item.price, currency || '£')}
                                  {item.compareAt ? <s>{money(item.compareAt, currency || '£')}</s> : null}
                                </span>
                                <button
                                  type="button" className="kf-add" disabled={!item.available}
                                  onClick={(e) => { e.stopPropagation(); addToCart(r, item) }}
                                >Add</button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                )) : null}
                {secOn('menu') && visible.length === 0 ? <p className="kf-empty">No dishes match your search.</p> : null}

                {secOn('hours') || secOn('contact') || secOn('about') ? (
                <section className="kf-info">
                  <h2 className="kf-info__title">Good to know</h2>
                  <div className="kf-cards kf-cards--2">
                    {secOn('hours') ? (
                    <div className="kf-cardbox">
                      <h4><Ico path={ICON.clock} /> Opening hours</h4>
                      {(r.hours || []).map((h, i) => (
                        <p key={`${i}-${h.day}-${h.hours}`}>
                          <Ed as="span" path={`hours.${i}.day`} fallback={h.day} label="Day" />: <Ed as="span" path={`hours.${i}.hours`} fallback={h.hours} label="Hours" />
                        </p>
                      ))}
                      {editable ? (
                        <button type="button" className="kf-link" style={{ marginTop: '.5rem' }} onClick={() => onMenuEdit?.((d) => { d.hours = [...(d.hours || []), { day: 'New day', hours: '00:00 - 00:00' }] })}>+ Add hours</button>
                      ) : null}
                    </div>
                    ) : null}
                    {secOn('contact') ? (
                    <div className="kf-cardbox">
                      <h4><Ico path={ICON.pin} /> Find us</h4>
                      <p><Ed path="address" label="Address" /></p>
                    </div>
                    ) : null}
                    {secOn('contact') ? (
                    <div className="kf-cardbox">
                      <h4><Ico path={ICON.phone} /> Contact</h4>
                      <p>
                        {editable ? <Ed path="phone" fallback={r.phone || 'Phone number'} label="Phone" /> : (r.phone ? <a href={`tel:${r.phone}`}>{r.phone}</a> : null)}
                      </p>
                      <p>
                        {editable ? <Ed path="email" fallback={r.email || 'Email address'} label="Email" /> : (r.email ? <a href={`mailto:${r.email}`}>{r.email}</a> : null)}
                      </p>
                    </div>
                    ) : null}
                    {secOn('about') ? (
                    <div className="kf-cardbox">
                      <h4><Ico path={ICON.info} /> About</h4>
                      <p><Ed path="description" multiline fallback={tx(r.description) || 'About your restaurant'} label="About" /></p>
                    </div>
                    ) : null}
                  </div>
                </section>
                ) : null}
              </main>
            </div>
          </div>

          <footer className="kf-footer">
            <div className="kf-footer__in">
              <p>© {new Date().getFullYear()} <Ed path="name" label="Restaurant name" /> · {dine === 'eat-in' ? 'Eat in' : 'Take out'}</p>
              {secOn('contact') ? (
              <p>
                {r.socials?.instagram ? <a href={r.socials.instagram} target="_blank" rel="noreferrer">Instagram</a> : null}
                {r.socials?.website ? <> · <a href={r.socials.website} target="_blank" rel="noreferrer">Website</a></> : null}
              </p>
              ) : null}
            </div>
          </footer>
        </div>

        {/* --- fixed bottom bar --- */}
        <div className="kf-bottom">
          {!editable ? <button type="button" className="kf-cancel" onClick={cancelOrder}>Cancel order</button> : null}
          <span className="kf-bottom__meta">{count > 0 ? `${count} item${count > 1 ? 's' : ''} · ${money(subtotal, currency || '£')}` : 'Your basket is empty'}</span>
          <button type="button" className="kf-basket" onClick={() => setCartOpen(true)} disabled={count === 0}>
            <Ico path={ICON.cart} />
            {count > 0 ? `View basket · ${money(subtotal, currency || '£')}` : 'View basket'}
          </button>
        </div>

        {detail ? (
          <DetailSheet
            item={detail.item}
            base={detail.base}
            catId={detail.catId}
            cats={allCats}
            currency={currency}
            qty={qty}
            onQtyChange={setQty}
            onAdd={addDetailToCart}
            onClose={() => setDetail(null)}
            onPickCat={pickDetailCat}
            editable={editable}
            onMenuEdit={onMenuEdit}
          />
        ) : null}

        {cartOpen ? (
          <KfDrawer onClose={() => setCartOpen(false)} onCheckout={openCheckout} currency={currency} restaurantId={r.id} />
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

export default KfcSite
