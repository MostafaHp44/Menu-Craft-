/**
 * Tiny, real menu screens for the three hero phones.
 * Reads the stock template sample data (categories, items, prices, images)
 * so the phones show actual menu UI instead of decorative food photos.
 * No new assets, no external URLs — everything comes from template data.
 */
import { getTemplate } from '../../../templates/data/templates.ts'

type Props = { templateId: string; className?: string }

const money = (n: number) => `£${n.toFixed(2)}`

export default function MiniMenuScreen({ templateId, className = '' }: Props) {
  const tpl = getTemplate(templateId)
  const items = tpl.sampleMenu?.[0]?.items || []
  const root = `h-full w-full overflow-hidden ${className}`

  if (templateId === 'kfc') {
    const cats = tpl.sampleMenu?.map((c) => c.name) || []
    return (
      <div dir="ltr" className={`${root} relative bg-[#ffffff] text-[#161616]`}>
        <div className="flex items-center justify-between bg-[#e4002b] px-2 py-1.5 sm:px-3 sm:py-2">
          <span className="font-[Anton,sans-serif] text-[9px] tracking-[0.06em] text-white sm:text-[13px]">DIGITAL</span>
          <span className="rounded-[4px] bg-white/95 px-1.5 py-[2px] text-[5px] font-extrabold text-[#e4002b] sm:px-2.5 sm:text-[7px]">EAT IN</span>
        </div>
        <div className="flex gap-1 overflow-hidden px-2 pt-2 sm:px-3 sm:pt-3">
          <span className="shrink-0 rounded-full bg-[#e4002b] px-2 py-[3px] text-[6px] font-bold text-white sm:px-3 sm:text-[8px]">🔥 {cats[0]}</span>
          {cats.slice(1, 3).map((c) => (
            <span key={c} className="shrink-0 rounded-full border border-black/12 px-1.5 py-[3px] text-[6px] text-black/70 sm:px-2.5 sm:text-[8px]">{c}</span>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-1.5 px-2 sm:mt-3 sm:gap-2 sm:px-3">
          {items.slice(0, 2).map((item) => (
            <div key={item.id} className="overflow-hidden rounded-[7px] border border-black/10 bg-white shadow-[0_2px_8px_rgba(0,0,0,.07)]">
              <img src={item.image} alt="" className="h-[46px] w-full object-cover sm:h-[70px]" />
              <div className="p-1.5 sm:p-2">
                <div className="line-clamp-2 text-[6px] font-extrabold leading-tight sm:text-[9px]">{item.name}</div>
                <div className="mt-1 flex items-center justify-between gap-1">
                  <span className="text-[7px] font-black text-[#e4002b] sm:text-[11px]">{money(item.price)}</span>
                  <span className="rounded-[4px] bg-[#e4002b] px-1.5 py-[2px] text-[5px] font-bold text-white sm:px-2 sm:text-[7px]">ADD</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-black/10 bg-[#f6f6f6] px-2 py-1.5 sm:px-3 sm:py-2">
          <span className="text-[5px] font-semibold text-black/55 sm:text-[8px]">Cancel order</span>
          <span className="rounded-[5px] bg-[#e4002b] px-2 py-[3px] text-[5px] font-extrabold text-white sm:px-3 sm:text-[8px]">🧺 Basket · {money(items[0]?.price || 0)}</span>
        </div>
      </div>
    )
  }

  if (templateId === 'genz') {
    const catNames = tpl.sampleMenu?.map((c) => c.name) || []
    return (
      <div dir="ltr" className={`${root} bg-[#ffffff] text-[#1c1c1e]`}>
        <div className="flex items-center justify-between px-2 pt-2 sm:px-3 sm:pt-3">
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#e8385a] text-[6px] font-black text-white sm:h-6 sm:w-6 sm:text-[8px]">{tpl.sample.logoText}</span>
          <span className="flex-1 rounded-full bg-black/[0.06] px-2 py-[3px] text-[5px] text-black/45 sm:px-3 sm:text-[7px]">🔍 Search the menu…</span>
        </div>
        <div className="mt-2 flex gap-1 overflow-hidden px-2 sm:mt-3 sm:px-3">
          <span className="shrink-0 rounded-full bg-[#e8385a] px-2 py-[3px] text-[6px] font-bold text-white sm:px-3 sm:text-[8px]">All</span>
          {catNames.slice(0, 3).map((c) => (
            <span key={c} className="shrink-0 rounded-full border border-black/12 px-1.5 py-[3px] text-[6px] text-black/70 sm:px-2.5 sm:text-[8px]">{c}</span>
          ))}
        </div>
        <div className="mt-2 space-y-1.5 px-2 sm:mt-3 sm:space-y-2.5 sm:px-3">
          {items.slice(0, 3).map((item) => (
            <div key={item.id} className="flex items-center gap-1.5 rounded-[9px] border border-black/[0.07] bg-white p-1.5 sm:gap-2.5 sm:rounded-[12px] sm:p-2.5">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <span className="truncate text-[7px] font-extrabold sm:text-[11px]">{item.name}</span>
                  {item.popular ? <span className="rounded-[4px] bg-[#e8385a] px-1 text-[4px] font-bold text-white sm:text-[6px]">POPULAR</span> : null}
                </div>
                <div className="line-clamp-1 text-[5px] text-black/50 sm:text-[7px]">{item.description}</div>
                <div className="mt-0.5 text-[7px] font-black text-[#e8385a] sm:text-[11px]">{money(item.price)}</div>
              </div>
              <img src={item.image} alt="" className="h-[34px] w-[34px] shrink-0 rounded-[6px] object-cover sm:h-[54px] sm:w-[54px] sm:rounded-[9px]" />
            </div>
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-black/10 bg-white px-2 py-1.5 sm:px-3 sm:py-2">
          <span className="text-[5px] text-black/50 sm:text-[8px]">🛍 Bag · 2</span>
          <span className="rounded-full bg-[#e8385a] px-2 py-[3px] text-[5px] font-bold text-white sm:px-3 sm:text-[8px]">Checkout</span>
        </div>
      </div>
    )
  }
  // aurum-lounge (and fallback) — dark fine-dining menu
  const catNames = tpl.sampleMenu?.map((c) => c.name) || []
  return (
    <div dir="ltr" className={`${root} bg-[#101010] text-white`}>
      <div className="px-1.5 pt-2 sm:px-3 sm:pt-3">
        <div className="flex gap-1 overflow-hidden">
          <span className="shrink-0 rounded-full bg-[#e6c25a] px-2 py-[3px] text-[6px] font-bold text-[#101010] sm:px-3 sm:text-[8px]">🍿 All</span>
          {catNames.slice(0, 2).map((c) => (
            <span key={c} className="shrink-0 rounded-full border border-white/15 bg-[#1b1b1b] px-2 py-[3px] text-[6px] text-white/80 sm:px-3 sm:text-[8px]">🥗 {c}</span>
          ))}
        </div>
        <div className="mt-1.5 flex gap-1 overflow-hidden sm:mt-2">
          <span className="shrink-0 rounded-full bg-[#e6c25a] px-2 py-[3px] text-[6px] font-bold text-[#101010] sm:px-3 sm:text-[8px]">All items</span>
          {["★ Chef's special", 'Spicy', 'Veg'].map((c) => (
            <span key={c} className="shrink-0 rounded-full border border-white/15 bg-[#1b1b1b] px-2 py-[3px] text-[6px] text-white/75 sm:px-3 sm:text-[8px]">{c}</span>
          ))}
        </div>
        <div className="mt-3 font-serif text-[13px] font-bold sm:mt-5 sm:text-[20px]">{tpl.sampleMenu?.[0]?.name}</div>
      </div>
      <div className="mt-1.5 space-y-1.5 px-1.5 sm:mt-3 sm:space-y-2.5 sm:px-3">
        {items.slice(0, 3).map((item, i) => (
          <div key={item.id} className="flex gap-1.5 rounded-[8px] bg-[#1b1b1b] p-1.5 sm:gap-2.5 sm:rounded-[12px] sm:p-2.5">
            <img src={item.image} alt="" className="h-[52px] w-[52px] shrink-0 rounded-[5px] object-cover sm:h-[76px] sm:w-[76px] sm:rounded-[8px] lg:h-[88px] lg:w-[88px]" />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-1">
                <span className="text-[7px] font-bold leading-tight sm:text-[11px]">{item.name}</span>
                {item.featured || i === 1 ? <span className="text-[7px] text-[#e6c25a] sm:text-[10px]">★</span> : null}
              </div>
              <div className="mt-0.5 text-[5px] text-white/45 sm:text-[7px]">{item.allergens?.[0] || (item.isVeg ? 'Veg' : 'Chef')}</div>
              <div className="mt-0.5 line-clamp-2 text-[5px] leading-[1.45] text-white/55 sm:text-[7px]">{item.description}</div>
              <div className="mt-1 flex items-center justify-between gap-1">
                <span className="text-[7px] font-extrabold text-[#e6c25a] sm:text-[11px]">{money(item.price)}</span>
                <span className="flex h-4 w-4 items-center justify-center rounded-[4px] bg-[#e6c25a] text-[9px] font-bold text-[#101010] sm:h-6 sm:w-6 sm:rounded-[6px] sm:text-[13px]">+</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 border-t border-white/10 bg-[#0c0c0c] px-1.5 py-1.5 sm:px-3 sm:py-2.5">
        <div className="flex items-center gap-1.5 text-[5px] text-white/55 sm:gap-3 sm:text-[8px]">
          <span className="text-[#e6c25a]">🍽 Menu</span>
          <span>🔍 Search</span>
          <span>📞 Call</span>
        </div>
        <span className="rounded-full bg-white px-2 py-[3px] text-[5px] font-bold text-[#1a1714] sm:text-[8px]">← Digital Menu</span>
      </div>
    </div>
  )
}
