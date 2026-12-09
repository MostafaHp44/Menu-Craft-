/**
 * Fresh Box — dedicated renderer (dark fine-dining, mobile-first, app-style).
 *
 * Self-contained: scoped CSS, local cart/saved state. Reads colors from
 * restaurant.design.colors and content from the Restaurant object itself
 * (name/tagline/logo/hours/menu). Selected by the 'freshbox' layout variant via
 * templates/site/registry.ts — RestaurantSite dispatches to it at the top of
 * its render.
 */
import { useEffect, useMemo, useRef, useState } from "react";

import type {
  MenuItem,
  OpeningHour,
  Restaurant,
} from "../../../shared/lib/types.ts";
import { tx } from "../../../shared/lib/utils.ts";
import {
  Ed,
  EdImage,
  InlineEditProvider,
  type ActiveField,
} from "../../editor/inlineEdit.tsx";
import { confirmDialog } from "../../../shared/components/dialogs.tsx";
import { Icon } from "../../../shared/ui/icons.tsx";
import { fontStack } from "../../data/fonts.ts";
import { useI18n } from "../../../shared/i18n";
import type { InlineTextStyle } from "../../../shared/lib/types.ts";

interface Props {
  restaurant: Restaurant;
  interactive?: boolean;
  mode?: string;
  currency?: string;
  /** click-to-edit images (hero / logo / menu) inside the visual editor */
  editable?: boolean;
  onActiveChange?: (field: ActiveField | null) => void;
  onCommit?: (path: string, value: string) => void;
  onStyle?: (path: string, patch: InlineTextStyle | null) => void;
  /** in-place menu editing (admin): add/remove categories & items */
  onMenuEdit?: (recipe: (draft: Restaurant) => void) => void;
}

/** transparent 1×1 so an unset image keeps the monogram / hero gradient visible */
const BLANK =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>',
  );

/** icon that matches the category name exactly */
const catIcon = (n: string) => {
  const s = n.toLowerCase();
  if (s === "all") return "🍽";
  if (/steak|beef|rib|grill|meat/.test(s)) return "🥩";
  if (/pasta|main|noodle|linguine/.test(s)) return "🍝";
  if (/starter|salad|soup|appetiz/.test(s)) return "🥗";
  if (/dessert|sweet|cake|pudding/.test(s)) return "🍰";
  if (/drink|coffee|tea|juice|cocktail|bar|wine/.test(s)) return "🍹";
  if (/burger/.test(s)) return "🍔";
  if (/pizza/.test(s)) return "🍕";
  return "🍽";
};

const FILTERS = [
  ["all", "templateUi.allItems"],
  ["chef", "templateUi.chef"],
  ["spicy", "templateUi.spicy"],
  ["veg", "templateUi.vegetarian"],
  ["gf", "templateUi.glutenFree"],
] as const;
type Filter = (typeof FILTERS)[number][0];

const emojiFor = (n: string) => {
  const s = n.toLowerCase();
  if (/steak|beef|rib|grill|meat/.test(s)) return "🥩";
  if (/pasta|noodle|linguine|rigatoni/.test(s)) return "🍝";
  if (/salad|starter|soup/.test(s)) return "🥗";
  if (/dessert|cake|sweet|pudding/.test(s)) return "🍰";
  if (/drink|coffee|tea|juice/.test(s)) return "☕";
  if (/burger/.test(s)) return "🍔";
  if (/pizza/.test(s)) return "🍕";
  return "🍽";
};

/** true/false when the day's ranges contain now, null when nothing matches */
function isOpenNow(hours: OpeningHour[] | undefined): boolean | null {
  if (!hours?.length) return null;
  const now = new Date();
  const cur = now.getHours() * 60 + now.getMinutes();
  for (const h of hours) {
    const m = h.hours?.match(/(\d{1,2}):(\d{2})\D+(\d{1,2}):(\d{2})/);
    if (!m) continue;
    const from = +m[1] * 60 + +m[2];
    const to = +m[3] * 60 + +m[4];
    const open = to > from ? cur >= from && cur < to : cur >= from || cur < to;
    if (open) return true;
  }
  return false;
}

export function FreshSite({
  restaurant,
  interactive = true,
  mode,
  editable = false,
  onActiveChange,
  onCommit,
  onStyle,
  onMenuEdit,
}: Props) {
  const name = tx(restaurant.name) || "Fresh Box";
  const { t } = useI18n();
  // Static customer-facing copy is stored under design.copy.* and edited through Ed.
  // Existing restaurant fields (name, tagline, menu names/descriptions) keep their original paths.
  const [cat, setCat] = useState("all");
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [sheet, setSheet] = useState(false);
  const [msg, setMsg] = useState("");
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [fulfil, setFulfil] = useState<"delivery" | "pickup">("delivery");
  const [address, setAddress] = useState("");

  const toast = (t: string) => {
    setMsg(t);
    window.setTimeout(() => setMsg(""), 1800);
  };
  // All customer-facing prices are displayed in British pounds.
  const money = (n: number) =>
    new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "GBP",
    }).format(n);

  const menu: Array<{ id: string; name: string; items: MenuItem[] }> =
    restaurant.menu;
  const dishes = useMemo(
    () =>
      menu.flatMap((c) =>
        c.items
          .filter((i) => i.available !== false)
          .map((i) => ({ ...i, cat: c.id })),
      ),
    [menu],
  );
  const byId = useMemo(
    () => Object.fromEntries(dishes.map((d) => [d.id, d])),
    [dishes],
  );

  const list = dishes.filter((d) => {
    if (cat !== "all" && d.cat !== cat) return false;
    if (filter === "chef" && !(d.featured || d.popular)) return false;
    if (filter === "spicy" && !d.isSpicy) return false;
    if (filter === "veg" && !d.isVeg) return false;
    if (filter === "gf" && !d.isGf) return false;
    const s = q.trim().toLowerCase();
    return !s || `${d.name} ${d.description || ""}`.toLowerCase().includes(s);
  });

  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const total = Object.entries(cart).reduce(
    (a, [id, n]) => a + (byId[id]?.price || 0) * n,
    0,
  );
  const change = (id: string, by: number) =>
    interactive &&
    setCart((c) => {
      const n = (c[id] || 0) + by;
      const next = { ...c };
      if (n <= 0) delete next[id];
      else next[id] = n;
      return next;
    });
  const colors = restaurant.design?.colors || {};
  // Bridge the editor's live palette into every FreshBox surface. The editor
  // updates restaurant.design.colors; these CSS variables then update the
  // preview immediately instead of leaving the template locked to red/cream.
  const palette = {
    accent: colors.accent || "#970018",
    background: colors.background || "#fff6e9",
    card: colors.card || "#ffffff",
    text: colors.text || "#42231e",
    secondary: colors.secondary || "#806c61",
    border: colors.border || "#ead9c8",
  };
  const vars = {
    "--au-f-head": fontStack(
      restaurant.design?.typography?.heading || "playfair",
    ),
    "--au-f-body": fontStack(restaurant.design?.typography?.body || "inter"),
    "--au-gold": palette.accent,
    "--au-bg": palette.background,
    "--au-card": palette.card,
    "--au-text": palette.text,
    "--au-mute": palette.secondary,
    "--au-line": palette.border,
    "--fb-accent": palette.accent,
    "--fb-accent-dark": palette.accent,
    "--fb-cream": palette.background,
    "--fb-surface": palette.card,
    "--fb-ink": palette.text,
    "--fb-muted": palette.secondary,
    "--fb-border": palette.border,
    "--fb-red": palette.accent,
    "--fb-red-dark": palette.accent,
    "--fb-orange": palette.accent,
    "--fb-menu-bg": palette.background,
  } as React.CSSProperties;
  const isOpen = isOpenNow(restaurant.hours);
  /* إظهار/إخفاء الكتل من لوحة «الأقسام» — الغياب = ظاهر (توافق مع القوالب القديمة) */
  const secOn = (id: string) =>
    restaurant.design?.sections?.find((s) => s.id === id)?.enabled ?? true;
  const grouped = cat === "all" && !q && filter === "all";

  // Reveal page content as it enters the viewport. Keep the editor fully visible.
  useEffect(() => {
    if (editable) return;
    const root = document.querySelector(".au-root");
    if (!root) return;
    const targets = root.querySelectorAll<HTMLElement>(
      ".fb-section, .fb-menu-group, .au-it, .au-empty",
    );
    if (!("IntersectionObserver" in window)) {
      targets.forEach((node) => node.classList.add("au-revealed"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("au-revealed");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -42px 0px" },
    );
    targets.forEach((node) => {
      node.classList.add("au-reveal");
      observer.observe(node);
    });
    return () => observer.disconnect();
  }, [editable, menu.length, list.length]);
  // Category ticker — mirrors the Framer reference (freshbox.framer.website):
  // constant ~75px/s leftward marquee, independent of page scroll, gently
  // easing in/out, and fully paused while the section is out of the viewport.
  // Runs on both desktop and mobile (single ticker, no per-breakpoint copy).
  const catSliderRef = useRef<HTMLDivElement>(null);
  const catTrackRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const slider = catSliderRef.current;
    const track = catTrackRef.current;
    if (!slider || !track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let last = 0;
    let x = 0;
    let v = 0; // current speed, px/s (negative = leftward)
    let inView = false;
    const SPEED = -75;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
        if (inView && !raf) {
          last = performance.now();
          raf = requestAnimationFrame(step);
        }
      },
      { threshold: 0 },
    );
    const step = (now: number) => {
      if (isGrid) {
        // static grid layout — no transform, idle until the breakpoint flips
        x = 0;
        v = 0;
        track.style.transform = "";
        raf = 0;
        return;
      }
      const dt = Math.min(64, now - last);
      last = now;
      const target = inView ? SPEED : 0;
      // ~0.5s ease toward the target speed (reference ramps on resume)
      v += (target - v) * (1 - Math.exp(-dt / 220));
      if (Math.abs(v) > 0.05) {
        x += (v * dt) / 1000;
        const half = track.scrollWidth / 2;
        if (half > 0) {
          while (x <= -half) x += half;
          while (x > 0) x -= half;
        }
        track.style.transform = `translate3d(${x}px,0,0)`;
        raf = requestAnimationFrame(step);
      } else {
        v = 0;
        raf = 0; // stopped & out of view — idle until IO fires again
      }
    };
    io.observe(slider);
    // ≤760px the reference switches to a static 2-column grid (no marquee).
    const mql = window.matchMedia("(max-width: 760px)");
    let isGrid = mql.matches;
    const onMq = () => {
      isGrid = mql.matches;
      if (isGrid) {
        x = 0;
        v = 0;
        track.style.transform = "";
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
      } else if (inView && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    };
    mql.addEventListener("change", onMq);
    return () => {
      io.disconnect();
      mql.removeEventListener("change", onMq);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  const categoryItems = [{ id: "all", name: "All" }, ...menu];
  const phone = restaurant.phone || "";
  const whatsappHref = phone
    ? `https://wa.me/${phone.replace(/\D/g, "")}`
    : null;

  const card = (d: MenuItem & { cat: string }) => {
    const n = cart[d.id] || 0;
    const ci = menu.findIndex((c) => c.id === d.cat);
    const ii = ci >= 0 ? menu[ci].items.findIndex((i) => i.id === d.id) : -1;
    const imgPath = ci >= 0 && ii >= 0 ? `menu.${ci}.items.${ii}.image` : "";
    const base = imgPath ? imgPath.slice(0, -6) : "";
    const canEdit = editable && !!onMenuEdit && ci >= 0 && ii >= 0;
    return (
      <article className="au-it fb-menu-card" key={d.id}>
        {canEdit ? (
          <button
            className="au-del"
            aria-label="Delete item"
            onClick={async (e) => {
              e.stopPropagation();
              if (
                await confirmDialog({
                  title: "Delete item",
                  message: "This item will be removed from the menu.",
                  confirmLabel: "Delete",
                  cancelLabel: "Cancel",
                  tone: "danger",
                })
              ) {
                onMenuEdit!((draft) => {
                  const cat = draft.menu[ci];
                  if (cat && Array.isArray(cat.items)) cat.items.splice(ii, 1);
                });
              }
            }}
          >
            <Icon name="trash" size={12} />
          </button>
        ) : null}
        <div className="au-art fb-menu-card-media">
          {d.image || canEdit ? (
            <EdImage
              path={imgPath}
              src={d.image || BLANK}
              alt={d.name}
              className="au-art-img"
            />
          ) : (
            <span>{emojiFor(d.name)}</span>
          )}
        </div>
        <div className="au-bd fb-menu-card-body">
          <div className="fb-menu-card-top">
            <Ed as="h4" className="fb-menu-card-name" path={`${base}.name`} fallback={d.name} />
            <Ed
              as="span"
              className="fb-menu-card-price"
              numeric
              path={`${base}.price`}
              fallback={String(d.price)}
              format={(raw) => money(Number(raw) || 0)}
            />
          </div>
          {d.allergens?.length ? (
            <div className="au-all">{d.allergens.join(", ")}</div>
          ) : null}
          <Ed
            as="p"
            className="au-d fb-menu-card-desc"
            path={`${base}.description`}
            fallback={d.description}
            multiline
          />
          <div className="au-ft fb-menu-card-foot">
            <span className="au-kc">
              {d.calories ? `${d.calories} kcal` : ""}
            </span>
            {n ? (
              <div className="au-qty">
                <button onClick={() => change(d.id, -1)} aria-label="Remove one">−</button>
                {n}
                <button onClick={() => change(d.id, 1)} aria-label="Add one">+</button>
              </div>
            ) : (
              <button className="au-add fb-menu-card-add" onClick={() => change(d.id, 1)} aria-label="Add to cart">
                <span>Add to cart</span>
                <span aria-hidden="true">+</span>
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <InlineEditProvider
      restaurant={restaurant}
      enabled={editable}
      onActiveChange={onActiveChange}
      onCommit={onCommit}
      onStyle={onStyle}
    >
      <div className="au-root" data-mode={mode} style={vars}>
        <style>{CSS}</style>
        <div className="au">
          <header className="fb-nav">
            <a className="fb-brand" href="#au-top" aria-label={name}>
              <span className="fb-brand-mark">
                <Ed
                  as="span"
                  path="logoText"
                  fallback={(tx(restaurant.logoText) || name.charAt(0)).slice(
                    0,
                    2,
                  )}
                />
              </span>
              <Ed as="span" path="name" fallback={name} />
            </a>
            <nav className="fb-links" aria-label="Main navigation">
              <a className="active" href="#au-top">
                <Ed as="span" path="design.copy.navHome" fallback="Home" />
              </a>
              <a href="#au-categories">
                <Ed
                  as="span"
                  path="design.copy.navCategories"
                  fallback="Categories"
                />
              </a>
              <a href="#au-menu">
                <Ed as="span" path="design.copy.navMenu" fallback="Menu" />
              </a>
            </nav>
            <button
              className="fb-contact"
              onClick={() =>
                document
                  .getElementById("au-menu")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              <Ed
                as="span"
                path="design.copy.navOrderNow"
                fallback="Order Now"
              />{" "}
              <span>↗</span>
            </button>
          </header>

          <section className="fb-hero" id="au-top">
            <div className="fb-garnish fb-garnish-left" aria-hidden="true">
              <img
                src="https://framerusercontent.com/images/efZbiaxkt4S7qZOEiT35wKtzlA.png?height=1096&width=1124"
                alt=""
              />
            </div>
            <div className="fb-garnish fb-garnish-right" aria-hidden="true">
              <img
                src="https://framerusercontent.com/images/MI9CJPJjOLwLa8oeaVKPWbwChzM.png?height=1388&width=1388"
                alt=""
              />
            </div>
            <div className="fb-hero-copy">
              <span className="fb-kicker">
                <Ed
                  as="span"
                  path="design.copy.heroKicker"
                  fallback="•  Fresh • Fast • Flavorful"
                />
              </span>
              <h1>
                <Ed
                  as="span"
                  path="tagline"
                  fallback={tx(restaurant.tagline) || "Crafted for Cravings"}
                />
              </h1>
              <p>
                <Ed
                  as="span"
                  path="design.copy.heroDescription"
                  fallback="Fresh ingredients. Bold flavors. Made just for you."
                  multiline
                />
              </p>
              <button
                className="fb-hero-cta"
                onClick={() =>
                  document
                    .getElementById("au-menu")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                <Ed
                  as="span"
                  path="design.copy.heroButton"
                  fallback="Explore Menu"
                />{" "}
                <span>↗</span>
              </button>
            </div>
            <div className="fb-food-stage" aria-label="Featured dishes">
              <img
                className="fb-food fb-food-pizza"
                src="https://framerusercontent.com/images/oLgh5qLEZk1Z56ZHctTJR2hEFkI.png?height=1348&width=2020"
                alt="Fresh pizza"
              />
              <img
                className="fb-food fb-food-main"
                src="https://framerusercontent.com/images/hXqR9wP2PmGMjgu4zIGdxkTbiRw.png?height=1192&width=1192"
                alt="Freshly prepared dish"
              />
              <img
                className="fb-food fb-food-burger"
                src="https://framerusercontent.com/images/kZ1AHLZFQ9NSUnVYH0vsag03Cvk.png?height=1825&width=2804"
                alt="Gourmet burger"
              />
            </div>
            <div className="fb-wave" aria-hidden="true"></div>
            {isOpen !== null && (
              <div className={`fb-open ${isOpen ? "is-open" : "is-closed"}`}>
                <i />
                {isOpen ? (
                  <Ed
                    as="span"
                    path="design.copy.openStatus"
                    fallback={t("templateUi.open")}
                  />
                ) : (
                  <Ed
                    as="span"
                    path="design.copy.closedStatus"
                    fallback={t("templateUi.closed")}
                  />
                )}
              </div>
            )}
          </section>

          <div className="au-in">
            <section className="fb-section fb-categories fb-menu-zone" id="au-categories">
              <div className="fb-section-head">
                <span className="fb-kicker-dark">
                  <Ed
                    as="span"
                    path="design.copy.categoriesKicker"
                    fallback="•  Categories"
                  />
                </span>
                <h2>
                  <Ed
                    as="span"
                    path="design.copy.categoriesTitle"
                    fallback="Explore Our Popular Dishes"
                  />
                </h2>
                <p>
                  <Ed
                    as="span"
                    path="design.copy.categoriesDescription"
                    fallback="Discover your favorites, freshly prepared with rich flavors and quality ingredients."
                    multiline
                  />
                </p>
              </div>
              <div
                ref={catSliderRef}
                className="fb-category-slider"
                aria-label="Browse food categories"
              >
                <div ref={catTrackRef} className="fb-category-track">
                  <div className="fb-category-set">
                    {categoryItems.map((c) => {
                      const image = /burger/i.test(c.name)
                        ? "https://framerusercontent.com/images/kvPVAAWFeVR4t13Jrj2VdVIIu8w.png?height=712&width=708"
                        : /pizza/i.test(c.name)
                          ? "https://framerusercontent.com/images/oLgh5qLEZk1Z56ZHctTJR2hEFkI.png?height=1348&width=2020"
                          : /chicken|fried/i.test(c.name)
                            ? "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=600&auto=format&fit=crop"
                            : /pasta/i.test(c.name)
                              ? "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=600&auto=format&fit=crop"
                              : "https://images.unsplash.com/photo-1547592180-85f173990554?w=600&auto=format&fit=crop";
                      return (
                        <button
                          key={c.id}
                          type="button"
                          className={`fb-category${cat === c.id ? " selected" : ""}`}
                          onClick={() => interactive && setCat(c.id)}
                          aria-pressed={cat === c.id}
                        >
                          <span className="fb-category-image">
                            <img
                              src={image}
                              alt=""
                              loading="lazy"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                            <span>{catIcon(c.name)}</span>
                          </span>
                          <b>
                            <Ed
                              as="span"
                              path={
                                c.id === "all"
                                  ? "design.copy.categoryAll"
                                  : `menu.${menu.findIndex((item) => item.id === c.id)}.name`
                              }
                              fallback={c.name}
                            />
                          </b>
                        </button>
                      );
                    })}
                  </div>
                  <div
                    className="fb-category-set fb-category-set-copy"
                    aria-hidden="true"
                  >
                    {categoryItems.map((c) => {
                      const image = /burger/i.test(c.name)
                        ? "https://framerusercontent.com/images/kvPVAAWFeVR4t13Jrj2VdVIIu8w.png?height=712&width=708"
                        : /pizza/i.test(c.name)
                          ? "https://framerusercontent.com/images/oLgh5qLEZk1Z56ZHctTJR2hEFkI.png?height=1348&width=2020"
                          : /chicken|fried/i.test(c.name)
                            ? "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=600&auto=format&fit=crop"
                            : /pasta/i.test(c.name)
                              ? "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=600&auto=format&fit=crop"
                              : "https://images.unsplash.com/photo-1547592180-85f173990554?w=600&auto=format&fit=crop";
                      return (
                        <div key={`copy-${c.id}`} className="fb-category">
                          <span className="fb-category-image">
                            <img src={image} alt="" loading="lazy" />
                            <span>{catIcon(c.name)}</span>
                          </span>
                          <b>{c.name}</b>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
              {editable && onMenuEdit ? (
                <button
                  className="au-chip au-addcat"
                  aria-label="Add category"
                  onClick={() =>
                    onMenuEdit!((draft) => {
                      if (!Array.isArray(draft.menu)) draft.menu = [];
                      draft.menu.push({
                        id: `cat-${Date.now()}`,
                        name: "New Category",
                        note: "",
                        items: [],
                      });
                    })
                  }
                >
                  <Ed
                    as="span"
                    path="design.copy.addCategory"
                    fallback="＋ Add category"
                  />
                </button>
              ) : null}
            </section>

            <section className="fb-section fb-menu-section fb-menu-zone" id="au-menu">
              <div className="fb-menu-top">
                <div className="fb-section-head align-left fb-menu-head">
                  <span className="fb-kicker-dark">
                    <Ed as="span" path="design.copy.menuKicker" fallback="Our Menu" />
                  </span>
                  <h2>
                    <Ed as="span" path="design.copy.menuTitle" fallback="Discover Flavors You'll Love" />
                  </h2>
                  <p>
                    <Ed
                      as="span"
                      path="design.copy.menuDescription"
                      fallback="Explore our carefully crafted dishes — made with fresh ingredients and bold flavors, rich taste, premium quality, and delightful aroma."
                      multiline
                    />
                  </p>
                </div>
                <label className="au-search">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <circle cx="11" cy="11" r="7" />
                    <path d="M20 20l-3.5-3.5" />
                  </svg>
                  <input
                    id="au-q"
                    type="search"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder={t("templateUi.searchPh")}
                    readOnly={!interactive}
                  />
                </label>
              </div>
              <nav className="au-row au-row2 fb-filters" aria-label="Filters">
                {FILTERS.map(([id, label]) => (
                  <button
                    key={id}
                    className={`au-chip sm${filter === id ? " on" : ""}`}
                    onClick={() => interactive && setFilter(id)}
                  >
                    <Ed
                      as="span"
                      path={`design.copy.filters.${id}`}
                      fallback={t(label)}
                    />
                  </button>
                ))}
              </nav>
              <main>
                {!list.length ? (
                  <div className="au-empty">
                    <b>
                      <Ed
                        as="span"
                        path="design.copy.emptyTitle"
                        fallback="No dishes found"
                      />
                    </b>
                    <Ed
                      as="span"
                      path="design.copy.emptyDescription"
                      fallback="Try another word or clear the filters."
                    />
                  </div>
                ) : grouped ? (
                  <>
                    {menu.map((c, ci) => {
                      const g = list.filter((d) => d.cat === c.id);
                      const canEdit = editable && !!onMenuEdit;
                      if (!g.length && !canEdit) return null;
                      return (
                        <section className="fb-menu-group" key={c.id}>
                          <div className="au-sec-row">
                            <Ed
                              as="h2"
                              className="au-sec"
                              path={`menu.${ci}.name`}
                              fallback={c.name}
                            />
                            {canEdit ? (
                              <button
                                className="au-del au-del-cat"
                                aria-label="Delete category"
                                onClick={async () => {
                                  if (
                                    await confirmDialog({
                                      title: "حذف القسم؟",
                                      message: "سيتم حذف القسم وكل أصنافه.",
                                      confirmLabel: "حذف",
                                      cancelLabel: "إلغاء",
                                      tone: "danger",
                                    })
                                  )
                                    onMenuEdit!((draft) => {
                                      draft.menu.splice(ci, 1);
                                    });
                                }}
                              >
                                <Icon name="trash" size={12} />
                              </button>
                            ) : null}
                          </div>
                          {g.length ? (
                            <div className="au-list">{g.map(card)}</div>
                          ) : null}
                          {canEdit ? (
                            <button
                              className="au-additem"
                              onClick={() =>
                                onMenuEdit!((draft) => {
                                  const category = draft.menu[ci];
                                  if (!category) return;
                                  if (!Array.isArray(category.items))
                                    category.items = [];
                                  category.items.push({
                                    id: `item-${Date.now()}`,
                                    name: "New dish",
                                    description: "",
                                    price: 0,
                                    compareAt: null,
                                    available: true,
                                    featured: false,
                                    popular: false,
                                    image: "",
                                  });
                                })
                              }
                            >
                              <Ed
                                as="span"
                                path="design.copy.addItem"
                                fallback="＋ Add item"
                              />
                            </button>
                          ) : null}
                        </section>
                      );
                    })}
                  </>
                ) : (
                  <div className="au-list">{list.map(card)}</div>
                )}
              </main>
            </section>
          </div>
        </div>

        {secOn("contact") && whatsappHref ? (
          <a
            className="au-wa"
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
          >
            <svg viewBox="0 0 24 24">
              <path d="M12 2a10 10 0 0 0-8.6 15l-1.4 5 5.1-1.3A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.8-1c.2-.2.4-.2.6-.1l2 .9c.3.1.4.2.5.3.1.2.1.8-.1 1.3z" />
            </svg>
          </a>
        ) : null}

        <nav className="au-tabs" aria-label="Main">
          <button
            className="au-tab on"
            onClick={() => window.scrollTo?.({ top: 0 })}
          >
            <svg viewBox="0 0 24 24">
              <path d="M3 5h8a1 1 0 0 1 1 1v14a3 3 0 0 0-3-3H3zM21 5h-8a1 1 0 0 0-1 1v14a3 3 0 0 1 3-3h6z" />
            </svg>
            <Ed
              as="span"
              path="design.copy.bottomMenu"
              fallback={t("templateUi.menu")}
            />
          </button>
          <button
            className="au-tab"
            onClick={() => document.getElementById("au-q")?.focus()}
          >
            <svg viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <Ed
              as="span"
              path="design.copy.bottomSearch"
              fallback={t("templateUi.search")}
            />
          </button>
          {secOn("contact") && phone ? (
            <a className="au-tab" href={`tel:${phone.replace(/[^\d+]/g, "")}`}>
              <svg viewBox="0 0 24 24">
                <path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
              </svg>
              <Ed
                as="span"
                path="design.copy.bottomCall"
                fallback={t("templateUi.call")}
              />
            </a>
          ) : null}
          <button
            className="au-pill"
            onClick={() => interactive && setSheet(true)}
            aria-label={t("templateUi.cart")}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M6 8h12l1 13H5zM9 8a3 3 0 0 1 6 0" />
            </svg>
            {money(total)}
            {count > 0 && (
              <span className="au-cnt" key={count}>
                {count}
              </span>
            )}
          </button>
        </nav>

        {sheet && interactive && (
          <div className="au-ov" onClick={() => setSheet(false)}>
            <div
              className="au-sheet"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Checkout"
            >
              <div className="au-sheet-h">
                <h3>
                  <Ed
                    as="span"
                    path="design.copy.checkoutTitle"
                    fallback="Checkout"
                  />
                </h3>
                <button
                  className="au-x"
                  onClick={() => setSheet(false)}
                  aria-label={t("templateUi.close")}
                >
                  <Icon name="trash" size={12} />
                </button>
              </div>
              {!count ? (
                <div className="au-empty">
                  <b>
                    <Ed
                      as="span"
                      path="design.copy.cartEmptyTitle"
                      fallback={t("templateUi.cartEmpty")}
                    />
                  </b>
                  <Ed
                    as="span"
                    path="design.copy.cartEmptyDescription"
                    fallback={t("templateUi.cartEmptySub")}
                  />
                </div>
              ) : (
                <>
                  <div className="au-lines">
                    {Object.entries(cart).map(([id, n]) => (
                      <div className="au-ln" key={id}>
                        <span className="n">{byId[id]?.name}</span>
                        <div className="au-qty">
                          <button
                            onClick={() => change(id, -1)}
                            aria-label="Remove one"
                          >
                            −
                          </button>
                          {n}
                          <button
                            onClick={() => change(id, 1)}
                            aria-label="Add one"
                          >
                            +
                          </button>
                        </div>
                        <b>{money((byId[id]?.price || 0) * n)}</b>
                      </div>
                    ))}
                  </div>
                  <div className="au-tot">
                    <span>
                      <Ed
                        as="span"
                        path="design.copy.totalLabel"
                        fallback={t("templateUi.total")}
                      />
                    </span>
                    <span>{money(total)}</span>
                  </div>

                  <div className="au-form">
                    <div
                      className="au-fulfil"
                      role="group"
                      aria-label="Fulfillment"
                    >
                      <button
                        className={`au-chip sm${fulfil === "delivery" ? " on" : ""}`}
                        onClick={() => setFulfil("delivery")}
                      >
                        <Ed
                          as="span"
                          path="design.copy.deliveryLabel"
                          fallback={t("templateUi.delivery")}
                        />
                      </button>
                      <button
                        className={`au-chip sm${fulfil === "pickup" ? " on" : ""}`}
                        onClick={() => setFulfil("pickup")}
                      >
                        <Ed
                          as="span"
                          path="design.copy.pickupLabel"
                          fallback={t("templateUi.pickup")}
                        />
                      </button>
                    </div>
                    <label className="au-field">
                      <span>
                        <Ed
                          as="span"
                          path="design.copy.customerNameLabel"
                          fallback={t("templateUi.name")}
                        />
                      </span>
                      <input
                        value={custName}
                        onChange={(e) => setCustName(e.target.value)}
                        placeholder={t("templateUi.name")}
                      />
                    </label>
                    <label className="au-field">
                      <span>
                        <Ed
                          as="span"
                          path="design.copy.phoneLabel"
                          fallback={t("templateUi.phone")}
                        />
                      </span>
                      <input
                        value={custPhone}
                        onChange={(e) => setCustPhone(e.target.value)}
                        placeholder="+44 …"
                        inputMode="tel"
                      />
                    </label>
                    {fulfil === "delivery" && (
                      <label className="au-field">
                        <span>
                          <Ed
                            as="span"
                            path="design.copy.addressLabel"
                            fallback={t("templateUi.deliveryAddress")}
                          />
                        </span>
                        <input
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Street, city, postcode"
                        />
                      </label>
                    )}
                  </div>

                  <button
                    className="au-go"
                    disabled={
                      !custName.trim() ||
                      !custPhone.trim() ||
                      (fulfil === "delivery" && !address.trim())
                    }
                    onClick={() => {
                      setCart({});
                      setSheet(false);
                      toast(t("templateUi.orderSent"));
                    }}
                  >
                    <Ed
                      as="span"
                      path="design.copy.placeOrder"
                      fallback={t("templateUi.placeOrder")}
                    />{" "}
                    · {money(total)}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
        {msg && (
          <div className="au-toast" role="status">
            <Ed as="span" path="design.copy.orderSent" fallback={msg} />
          </div>
        )}
      </div>
    </InlineEditProvider>
  );
}

export default FreshSite;

const CSS = `
.au-root{--fb-red:#970018;--fb-red-dark:#65000f;--fb-cream:#fff6e9;--fb-ink:#42231e;--fb-orange:#f05a32;width:100%;min-height:100vh;background:var(--fb-cream);color:var(--fb-ink);font-family:var(--au-f-body);padding-bottom:100px;overflow:hidden;position:relative}
.au-root *{box-sizing:border-box}.au-root button{font:inherit;color:inherit;border:0;background:none;cursor:pointer}.au{width:100%;margin:0 auto}.au-in{max-width:1240px;margin:0 auto;padding:0 28px}
.fb-nav{position:relative;z-index:8;width:min(1120px,calc(100% - 48px));height:72px;margin:18px auto -90px;padding:0 28px;border-radius:0 0 28px 28px;background:#fff8ed;display:flex;align-items:center;justify-content:space-between;box-shadow:0 8px 30px rgba(45,12,12,.08)}
.fb-brand{display:flex;align-items:center;gap:10px;text-decoration:none;color:#a20b20;font-family:var(--au-f-head);font-size:20px;font-weight:900;text-transform:uppercase}.fb-brand-mark{width:34px;height:34px;border-radius:50%;background:#a10a20;color:#fff;display:grid;place-items:center;font-size:13px;border:2px solid #f4b94f}.fb-links{display:flex;gap:34px;align-items:center}.fb-links a{font-size:14px;text-decoration:none;color:#512c28;padding:8px 0}.fb-links a.active{color:#970018;border-bottom:1px solid #970018}.fb-contact,.fb-hero-cta{background:#680012!important;color:#fff!important;border-radius:0 0 0 26px;padding:16px 28px;font-size:13px;font-weight:700}.fb-contact span,.fb-hero-cta span{margin-left:12px}
.fb-hero{height:650px;min-height:580px;position:relative;overflow:hidden;background:radial-gradient(ellipse at 50% 75%,#b50925 0,#970018 48%,#800015 100%);color:#fff;display:flex;align-items:flex-start;justify-content:center;text-align:center;padding:165px 24px 0}.fb-hero-copy{position:relative;z-index:4;max-width:760px}.fb-kicker{display:inline-block;color:#fff;font-size:14px;font-weight:500;letter-spacing:.02em;margin-bottom:24px}.fb-hero h1{margin:0 auto;color:#fff;font-family:var(--au-f-head);font-size:clamp(42px,6vw,78px);font-weight:900;line-height:1.03;letter-spacing:-.045em;text-transform:uppercase;max-width:800px;text-shadow:0 2px 0 rgba(0,0,0,.04)}.fb-hero-copy p{font-size:15px;color:#ffe8dc;margin:16px 0 20px}.fb-hero-cta{background:#fff7e9!important;color:#6f0012!important;border-radius:999px;padding:14px 24px}.fb-food{position:absolute;z-index:3;object-fit:contain;filter:drop-shadow(0 18px 18px rgba(35,0,0,.18));pointer-events:none}.fb-food-main{width:min(42vw,480px);height:390px;left:50%;bottom:-84px;transform:translateX(-50%);animation:fb-float 5s ease-in-out infinite}.fb-food-pizza{width:min(25vw,270px);height:260px;left:-34px;bottom:-48px;animation:fb-float 6s ease-in-out infinite reverse}.fb-food-burger{width:min(30vw,350px);height:300px;right:-42px;bottom:-56px;animation:fb-float 5.6s ease-in-out infinite .5s}.fb-garnish{position:absolute;z-index:2;pointer-events:none;opacity:.92}.fb-garnish img{width:100%;height:100%;object-fit:contain}.fb-garnish-left{width:250px;height:300px;left:-80px;top:130px;transform:rotate(-12deg)}.fb-garnish-right{width:260px;height:300px;right:-70px;top:105px;transform:rotate(15deg)}.fb-wave{position:absolute;z-index:1;bottom:-95px;left:-5%;width:110%;height:190px;background:var(--fb-cream);border-radius:50% 50% 0 0/35% 35% 0 0}.fb-open{position:absolute;right:24px;top:112px;z-index:5;padding:8px 13px;border-radius:30px;background:rgba(255,255,255,.95);color:#42231e;font-size:12px}.fb-open i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#2ba56a;margin-right:7px}.fb-open.is-closed i{background:#df4538}
.fb-section{padding:82px 0;background:transparent}.fb-section.fb-menu-zone{padding-top:64px;padding-bottom:18px;background:var(--fb-menu-bg, var(--fb-accent))!important}.fb-section-head{text-align:center;max-width:690px;margin:0 auto 38px;background:transparent}.fb-kicker-dark{font-size:13px;color:#8f0018}.fb-section-head h2{font-family:var(--au-f-head);font-size:clamp(30px,4vw,46px);line-height:1.08;color:#48251f;margin:14px 0 12px;text-transform:uppercase;font-weight:900}.fb-section-head p{font-size:15px;line-height:1.7;color:#806c61;margin:0}.fb-category-slider{width:100%;overflow:hidden;position:relative;padding:8px 0 16px;mask-image:linear-gradient(to right,transparent 0,#000 4%,#000 96%,transparent 100%);background:transparent!important}.fb-category-track{display:flex;width:max-content;will-change:transform}.fb-category-set{display:flex;align-items:stretch;gap:14px;padding-right:14px;flex:none}.fb-category{width:clamp(112px,12vw,150px);min-width:clamp(112px,12vw,150px);background:#ffedc8!important;border-radius:12px;padding:10px 9px 13px!important;display:flex;flex-direction:column;align-items:center;gap:9px;transition:transform .25s,box-shadow .25s;flex:none}.fb-category:hover,.fb-category.selected{transform:translateY(-5px);box-shadow:0 12px 25px rgba(121,43,20,.12)}.fb-category.selected{outline:2px solid #e8a43e}.fb-category-image{width:100%;height:clamp(76px,8vw,108px);display:grid;place-items:center;position:relative}.fb-category-image img{width:100%;height:100%;object-fit:contain}.fb-category-image span{position:absolute;font-size:26px;opacity:0}.fb-category b{font-size:13px;color:#4b2a23;text-align:center;white-space:nowrap}.au-addcat{margin-top:12px}.fb-menu-zone .fb-category{background:rgba(0,0,0,.16)!important;border:1px solid rgba(255,255,255,.12)!important;box-shadow:none!important}
.fb-menu-zone .fb-category b{color:var(--fb-ink)!important}
.fb-menu-zone .fb-category-image span{opacity:.9}
.fb-menu-zone .fb-category.selected{background:var(--fb-surface)!important;outline:2px solid color-mix(in srgb,var(--fb-accent) 55%, transparent)!important}
.fb-menu-zone .fb-category:hover{background:var(--fb-surface)!important}
.fb-menu-zone .au-addcat{background:transparent!important;color:#fff!important;border-color:rgba(255,255,255,.45)!important}.fb-menu-zone{background:var(--fb-menu-bg, var(--fb-cream))!important;color:var(--fb-ink);position:relative;margin:0!important}.fb-categories.fb-menu-zone{padding:64px 0 10px!important}.fb-menu-section.fb-menu-zone{padding:8px 0 90px!important}.fb-menu-zone:before{content:none}.fb-menu-zone .au-in,.fb-menu-zone .fb-section-head,.fb-menu-zone .fb-category-slider,.fb-menu-zone .fb-category-track,.fb-menu-zone .fb-category-set,.fb-menu-zone .fb-menu-top,.fb-menu-zone main,.fb-menu-zone .fb-filters{position:relative;z-index:1;background:transparent!important}
.fb-menu-zone .fb-section-head,.fb-menu-zone .fb-menu-head{background:transparent!important}.fb-menu-zone .fb-filters.fb-filters{position:sticky!important;top:10px;z-index:30;background:var(--fb-menu-bg, var(--fb-cream))!important;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 6px 10px -8px rgba(0,0,0,.15)}.fb-menu-zone .fb-section-head h2{color:var(--fb-ink)!important}.fb-menu-zone .fb-section-head p{color:var(--fb-muted)!important}.fb-menu-zone .fb-kicker-dark{color:var(--fb-accent)!important;background:color-mix(in srgb,var(--fb-accent) 10%, transparent)!important}.fb-menu-section .au-in{max-width:1240px}.fb-menu-zone + .fb-menu-zone{padding-top:0!important}.fb-menu-top{display:flex;align-items:flex-end;justify-content:space-between;gap:30px;margin-bottom:28px}.fb-section-head.align-left{text-align:left;margin:0;max-width:560px}.au-search{width:min(320px,100%);height:48px;display:flex;align-items:center;gap:10px;padding:0 16px;border:1px solid rgba(255,255,255,.18);border-radius:999px;background:rgba(255,255,255,.06);color:#f3d7d7;flex:none}.au-search input{width:100%;min-width:0;border:0;outline:0;background:transparent;color:#fff7ef;font:inherit;font-size:14px}.au-search input::placeholder{color:#e7caca}.au-row{display:flex;gap:10px;overflow-x:auto;padding:12px;scrollbar-width:none}.au-row::-webkit-scrollbar{display:none}.fb-filters{padding:10px 0 16px!important;flex-wrap:wrap;overflow:visible;position:sticky;top:10px;z-index:25;background:color-mix(in srgb,var(--fb-menu-bg, var(--fb-cream)) 92%, transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--fb-border);margin:0 0 8px}.au-root .au-chip{flex:none;padding:10px 18px;border-radius:999px;border:1px solid rgba(255,255,255,.16)!important;background:transparent!important;color:#fff2ea;font-size:12px;font-weight:700}.au-root .au-chip.on{background:#fff6e9!important;border-color:#fff6e9!important;color:#7a0818!important}.au-root .au-chip.au-addcat{border-style:dashed!important;border-color:rgba(255,255,255,.35)!important;color:#ffe3bf!important}.au-sec-row{display:flex;align-items:center;justify-content:space-between;margin:20px 0 18px}.au-sec{font-family:var(--au-f-head);font-size:28px;font-weight:900;color:#fff6e9;margin:0;text-transform:uppercase;letter-spacing:-.02em}.au-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 18px;padding:0}.au-it,.fb-menu-card{display:flex;flex-direction:column;gap:0;border:1px solid var(--fb-border);border-radius:18px;overflow:hidden;background:var(--fb-surface);position:relative;box-shadow:0 10px 24px rgba(0,0,0,.08), 0 2px 6px rgba(0,0,0,.04);transition:transform .25s,box-shadow .25s}.au-it:hover,.fb-menu-card:hover{transform:translateY(-4px);box-shadow:0 18px 34px rgba(0,0,0,.12), 0 4px 10px rgba(0,0,0,.06)}.au-art,.fb-menu-card-media{width:100%;aspect-ratio:1.69/1;height:auto;flex:none;display:block;position:relative;overflow:hidden;background:color-mix(in srgb, var(--fb-surface) 82%, var(--fb-accent) 18%);border-radius:0}.au-art img,.au-art-img,.fb-menu-card-media img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}.au-bd,.fb-menu-card-body{padding:18px 18px 20px;min-width:0;display:flex;flex-direction:column;flex:1;background:transparent}.fb-menu-card-top{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:10px}.fb-menu-card-name{margin:0;font-family:var(--au-f-head);font-size:22px;line-height:1.15;font-weight:400;color:var(--fb-ink);text-transform:none;letter-spacing:0}.fb-menu-card-price{font-family:var(--au-f-body);font-size:18px;line-height:1.4;font-weight:700;color:var(--fb-accent);white-space:nowrap}.au-all{margin-top:4px;font-size:11px;color:var(--fb-muted)}.au-d,.fb-menu-card-desc{margin:0 0 14px;font-size:16px;line-height:1.5;color:var(--fb-muted);display:block;overflow:visible;-webkit-line-clamp:unset}.au-ft,.fb-menu-card-foot{margin-top:auto;padding-top:10px;display:flex;align-items:center;gap:10px}.au-pr{font-size:18px;color:var(--fb-accent);font-weight:700}.au-kc{font-size:11px;color:var(--fb-muted);flex:1}.au-add,.fb-menu-card-add{margin-left:auto;min-width:0;height:42px;padding:0 18px;border-radius:999px;background:var(--fb-accent)!important;color:#fff!important;border:1px solid var(--fb-accent)!important;font-size:13px;font-weight:800;display:inline-flex;align-items:center;gap:8px;box-shadow:0 8px 18px color-mix(in srgb,var(--fb-accent) 25%, transparent)}.fb-menu-card-add span:last-child{font-size:18px;line-height:1}.au-qty{display:flex;align-items:center;gap:10px;background:var(--fb-accent);color:#fff;border-radius:999px;padding:6px 10px;font-weight:800;font-size:13px;margin-left:auto;box-shadow:0 8px 18px color-mix(in srgb,var(--fb-accent) 25%, transparent)}.au-qty button{width:22px;height:22px;font-size:16px;color:#fff!important}.au-del{position:absolute;top:10px;right:10px;z-index:3;width:30px;height:30px;border-radius:50%;background:var(--fb-accent)!important;color:#fff!important;display:grid;place-items:center;box-shadow:0 6px 14px rgba(0,0,0,.18)}.au-del-cat{position:static;flex:none}.au-additem{display:flex;align-items:center;justify-content:center;margin:14px 0;width:100%;min-height:48px;border:1px dashed var(--fb-border)!important;border-radius:12px;color:var(--fb-accent)!important;font-weight:700;background:transparent}.au-empty{margin:30px 0;text-align:center;color:var(--fb-muted);padding:30px;border:1px dashed var(--fb-border);border-radius:16px;background:var(--fb-surface)}.au-empty b{display:block;color:var(--fb-ink);margin-bottom:4px}
.au-tabs{position:fixed;left:50%;transform:translateX(-50%);bottom:14px;z-index:20;display:flex;align-items:center;justify-content:space-around;gap:22px;width:min(620px,calc(100% - 32px));padding:12px 18px;background:rgba(255,255,255,.96);backdrop-filter:blur(14px);border:1px solid #f0dfd1;border-radius:999px;box-shadow:0 12px 35px rgba(65,26,16,.16)}.au-tab{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:10px;font-weight:700;color:#8e7b70!important;min-width:48px;text-decoration:none}.au-tab svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.au-tab.on{color:#970018!important}.au-root .au-pill{position:relative;display:flex;align-items:center;gap:8px;padding:13px 22px;border-radius:999px;background:#f04c36!important;color:#fff!important;font-weight:800;font-size:13px;box-shadow:0 8px 18px rgba(240,76,54,.24)}.au-pill svg{width:17px;height:17px}.au-cnt{position:absolute;top:-6px;right:-2px;min-width:19px;height:19px;border-radius:999px;background:#6b0012;color:#fff;font-size:10px;display:grid;place-items:center;padding:0 5px}.au-wa{position:fixed;right:22px;bottom:95px;z-index:15;width:48px;height:48px;border-radius:50%;background:#25D366;display:grid;place-items:center;box-shadow:0 8px 20px rgba(0,0,0,.18)}.au-wa svg{width:26px;height:26px;fill:#fff}.au-ov{position:fixed;inset:0;z-index:50;background:rgba(40,10,10,.55)}.au-sheet{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:100%;max-width:520px;max-height:86vh;overflow:auto;background:#fff8ef;border-radius:24px 24px 0 0;border-top:1px solid #ead9c8;box-shadow:0 -18px 50px rgba(0,0,0,.2);padding:20px 18px calc(18px + env(safe-area-inset-bottom,0px))}.au-sheet-h{display:flex;align-items:center;justify-content:space-between;margin:0 0 12px}.au-sheet-h h3{margin:0;font-family:var(--au-f-head);font-size:22px;color:#49251f}.au-x{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#f7e9dc!important;color:#7a5d50!important}.au-x svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}.au-lines{max-height:34vh;overflow:auto}.au-ln{display:flex;align-items:center;gap:10px;padding:11px 0;border-bottom:1px solid #eedfd1;font-size:13px}.au-ln .n{flex:1;font-weight:700}.au-tot{display:flex;justify-content:space-between;margin:14px 0;font-weight:800;font-size:16px;color:#970018}.au-form{display:flex;flex-direction:column;gap:12px;margin:6px 0 14px}.au-fulfil{display:flex;gap:8px}.au-field{display:flex;flex-direction:column;gap:6px}.au-field span{font-size:11px;font-weight:700;color:#92796d}.au-field input{height:46px;border-radius:12px;border:1px solid #ead9c8;background:#fff;color:#42231e;padding:0 14px;font:inherit;font-size:14px;outline:none}.au-go{width:100%;padding:15px;border-radius:999px;background:#970018!important;color:#fff!important;font-weight:800;font-size:15px}.au-go:disabled{opacity:.45;cursor:not-allowed}.au-toast{position:fixed;left:50%;bottom:105px;transform:translateX(-50%);background:#49251f;color:#fff;padding:10px 16px;border-radius:999px;font-size:13px;font-weight:700;z-index:60}.au-root .rs-ed{outline:1px dashed #e6b7ad;outline-offset:3px;border-radius:4px;cursor:text}.au-root .rs-ed[data-active="true"]{outline-color:#970018}.au-root .rs-ed-media{cursor:pointer}.au-root :focus-visible{outline:2px solid #f04c36;outline-offset:3px}
@keyframes fb-float{0%,100%{translate:0 0}50%{translate:0 -16px}}@media(max-width:760px){.fb-nav{height:62px;width:calc(100% - 24px);margin:10px auto -72px;padding:0 16px;border-radius:0 0 20px 20px}.fb-links{gap:12px}.fb-links a{font-size:11px}.fb-brand{font-size:15px}.fb-brand-mark{width:28px;height:28px}.fb-contact{padding:12px 13px;font-size:11px}.fb-hero{height:590px;min-height:560px;padding-top:150px}.fb-hero h1{font-size:clamp(34px,9vw,56px)}.fb-hero-copy p{font-size:12px}.fb-food-main{width:62vw;height:260px;bottom:-52px}.fb-food-pizza{width:38vw;height:190px;left:-55px;bottom:-28px}.fb-food-burger{width:43vw;height:210px;right:-65px;bottom:-36px}.fb-garnish-left{width:145px;height:190px;left:-60px;top:140px}.fb-garnish-right{width:150px;height:190px;right:-60px;top:125px}.au-in{padding:0 16px}.fb-section{padding:58px 0}.fb-section-head{margin-bottom:25px}.fb-category{width:112px;min-width:112px;padding:8px 7px 11px!important}.fb-category-image{height:78px}.fb-category b{font-size:11px}.fb-menu-top{display:block}.fb-section-head.align-left{margin-bottom:20px}.au-search{width:100%}.au-list{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.au-art{height:145px}.au-bd{padding:11px}.au-t{font-size:14px}.au-d{font-size:11px}.au-pr{font-size:15px}.au-tabs{bottom:8px;padding:10px 12px;gap:8px}.au-tab{font-size:9px}.au-root .au-pill{padding:11px 15px;font-size:11px}}
@media(max-width:420px){.fb-links{gap:8px}.fb-links a{font-size:10px}.fb-contact{padding:10px}.au-list{grid-template-columns:1fr}.au-art,.fb-menu-card-media{height:auto;aspect-ratio:1.45/1}.fb-category-row{grid-template-columns:repeat(2,minmax(0,1fr))}.fb-menu-card-name{font-size:20px}}
@media(prefers-reduced-motion:reduce){.au-root *{animation:none!important;transition:none!important;scroll-behavior:auto!important}.fb-category-slider{overflow-x:auto;mask-image:none}.fb-category-track{width:max-content;transform:none}.fb-category-set-copy{display:none}}
/* Premium finishing pass — same one-page structure, elevated visual details. */
.au-root{--fb-cream:#fff8ef;--fb-ink:#351b19;--fb-red:#970018;--fb-orange:#f05a32;background:linear-gradient(180deg,#fff8ef 0%,#fff5e9 52%,#fffaf4 100%);-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
.fb-nav{background:rgba(255,250,243,.94);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid rgba(255,255,255,.72);box-shadow:0 14px 42px rgba(57,17,17,.12);transition:box-shadow .25s,transform .25s}
.fb-brand{letter-spacing:-.035em}.fb-brand-mark{box-shadow:0 4px 12px rgba(151,0,24,.2)}
.fb-links a{position:relative;font-weight:600;transition:color .2s}.fb-links a:after{content:'';position:absolute;left:0;right:100%;bottom:2px;height:2px;background:#f05a32;border-radius:2px;transition:right .25s}.fb-links a:hover,.fb-links a.active{color:#970018}.fb-links a:hover:after,.fb-links a.active:after{right:0}
.fb-contact{border-radius:999px!important;box-shadow:0 8px 20px rgba(104,0,18,.22);transition:transform .2s,box-shadow .2s}.fb-contact:hover{transform:translateY(-2px);box-shadow:0 12px 25px rgba(104,0,18,.3)}
.fb-hero{isolation:isolate;background:radial-gradient(ellipse at 50% 78%,#c21a35 0%,#970018 47%,#710012 100%)}.fb-hero:before{content:'';position:absolute;inset:0;z-index:0;pointer-events:none;background:radial-gradient(circle at 50% 34%,rgba(255,255,255,.11),transparent 36%),linear-gradient(115deg,rgba(255,255,255,.035),transparent 42%,rgba(20,0,0,.12))}.fb-hero-copy{animation:fb-copy-in .8s cubic-bezier(.2,.75,.25,1) both}.fb-kicker{padding:9px 16px;border:1px solid rgba(255,255,255,.28);border-radius:999px;background:rgba(255,255,255,.08);backdrop-filter:blur(8px);letter-spacing:.12em;text-transform:uppercase;font-size:11px}.fb-hero h1{letter-spacing:-.055em;text-wrap:balance}.fb-hero-copy p{max-width:470px;margin:18px auto 22px;line-height:1.7}.fb-hero-cta{box-shadow:0 10px 26px rgba(31,0,0,.2);transition:transform .2s,box-shadow .2s}.fb-hero-cta:hover{transform:translateY(-3px);box-shadow:0 16px 30px rgba(31,0,0,.28)}
.fb-food{filter:drop-shadow(0 24px 22px rgba(28,0,0,.28));will-change:transform}.fb-food-main{animation:fb-float 5.2s ease-in-out infinite,fb-food-in .9s .12s both}.fb-food-pizza{animation:fb-float 6.2s ease-in-out infinite reverse,fb-food-in-left .9s both}.fb-food-burger{animation:fb-float 5.8s ease-in-out infinite .4s,fb-food-in-right .9s .08s both}.fb-garnish{filter:drop-shadow(0 12px 18px rgba(30,0,0,.12))}
.fb-section{position:relative}.fb-section-head h2{letter-spacing:-.045em;text-wrap:balance}.fb-section-head p{max-width:620px;margin-left:auto;margin-right:auto}.fb-kicker-dark{display:inline-flex;align-items:center;gap:7px;padding:7px 12px;border-radius:999px;background:rgba(151,0,24,.07);font-weight:800;letter-spacing:.1em;text-transform:uppercase;font-size:10px}
.fb-category{background:linear-gradient(145deg,#fff 0%,#fff1dc 100%)!important;border:1px solid rgba(151,0,24,.08);border-radius:18px!important;box-shadow:0 8px 24px rgba(78,34,19,.045);min-height:158px}.fb-category-image{height:112px;overflow:hidden}.fb-category-image img{transition:transform .45s cubic-bezier(.2,.7,.2,1),filter .3s}.fb-category:hover .fb-category-image img,.fb-category.selected .fb-category-image img{transform:scale(1.09);filter:saturate(1.12)}.fb-category b{font-size:13px;letter-spacing:-.01em}.fb-category.selected{background:#fff!important;outline:2px solid rgba(240,90,50,.55);box-shadow:0 14px 28px rgba(151,0,24,.1)}
.au-search{box-shadow:0 6px 18px rgba(73,37,25,.04);transition:border-color .2s,box-shadow .2s}.au-search:focus-within{border-color:#d78a76;box-shadow:0 0 0 4px rgba(240,90,50,.1)}.au-root .au-chip{transition:background .2s,border-color .2s,color .2s,transform .2s}.au-root .au-chip:hover{transform:translateY(-2px);border-color:#d9a18e!important}.au-root .au-chip.on{box-shadow:0 7px 16px rgba(151,0,24,.18)}
.au-sec{display:flex;align-items:center;gap:12px;letter-spacing:-.02em;color:#fff6e9}.au-sec:after{content:'';height:1px;flex:1;background:linear-gradient(90deg,rgba(255,255,255,.45),transparent)}
.au-it,.fb-menu-card{border:1px solid var(--fb-border);border-radius:18px;box-shadow:0 10px 24px rgba(0,0,0,.08), 0 2px 6px rgba(0,0,0,.04);transform:translateZ(0);background:var(--fb-surface)}.au-it:hover,.fb-menu-card:hover{transform:translateY(-4px);box-shadow:0 18px 34px rgba(0,0,0,.12), 0 4px 10px rgba(0,0,0,.06)}.au-art,.fb-menu-card-media{background:color-mix(in srgb, var(--fb-surface) 82%, var(--fb-accent) 18%);border-radius:0}.au-art:after{content:none}.au-art img,.fb-menu-card-media img{transition:transform .55s cubic-bezier(.2,.7,.2,1)}.au-it:hover .au-art img,.fb-menu-card:hover .fb-menu-card-media img{transform:scale(1.03)}.au-bd,.fb-menu-card-body{padding:18px 18px 20px;background:transparent}.fb-menu-card-name{letter-spacing:0;color:var(--fb-ink)}.au-d,.fb-menu-card-desc{line-height:1.5;color:var(--fb-muted)}.fb-menu-card-price{color:var(--fb-accent)}.au-add,.fb-menu-card-add{box-shadow:0 8px 18px color-mix(in srgb,var(--fb-accent) 25%, transparent);transition:transform .2s,filter .2s;background:var(--fb-accent)!important;color:#fff!important}.au-add:hover,.fb-menu-card-add:hover{transform:translateY(-1px);filter:brightness(.96)}
.au-tabs{border:1px solid rgba(151,0,24,.1);box-shadow:0 18px 48px rgba(65,26,16,.18);background:rgba(255,252,248,.9)}.au-root .au-pill{background:linear-gradient(135deg,#ff6246,#e83e31)!important;box-shadow:0 9px 22px rgba(232,62,49,.28);transition:transform .2s,box-shadow .2s}.au-root .au-pill:hover{transform:translateY(-2px);box-shadow:0 13px 26px rgba(232,62,49,.36)}
.au-sheet{border:1px solid #f0dfd1}.au-go{background:linear-gradient(135deg,#a0001c,#740012)!important;box-shadow:0 10px 22px rgba(151,0,24,.2);transition:transform .2s,box-shadow .2s}.au-go:not(:disabled):hover{transform:translateY(-2px);box-shadow:0 14px 28px rgba(151,0,24,.28)}
@keyframes fb-copy-in{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:translateY(0)}}@keyframes fb-food-in{from{opacity:0;transform:translate(-50%,28px) scale(.94)}to{opacity:1;transform:translate(-50%,0) scale(1)}}@keyframes fb-food-in-left{from{opacity:0;translate:-24px 18px}to{opacity:1;translate:0 0}}@keyframes fb-food-in-right{from{opacity:0;translate:24px 18px}to{opacity:1;translate:0 0}}
@media(max-width:760px){.fb-hero{min-height:570px}.fb-kicker{font-size:9px;margin-bottom:18px}.fb-category{min-height:126px}.fb-category-image{height:78px}.au-bd{padding:12px}.au-it{border-radius:17px}.au-tabs{backdrop-filter:blur(18px)}}
@media(hover:none){.au-it:hover,.fb-category:hover{transform:none}.au-it:hover .au-art img,.fb-category:hover .fb-category-image img{transform:none}}
/* Responsive refinement: phone, small phone, tablet and touch targets. */
.au-root{overflow-x:clip;}
.au-root img{max-width:100%;}
.au-root button,.au-root a{-webkit-tap-highlight-color:transparent;}
.au-root button:focus-visible,.au-root a:focus-visible,.au-root input:focus-visible{outline:3px solid rgba(240,90,50,.55);outline-offset:3px;}
@media (min-width:761px) and (max-width:1024px){
  .au-in{padding-inline:24px;}
  .fb-nav{width:calc(100% - 40px);padding-inline:22px;}
  .fb-links{gap:20px;}
  .fb-hero{height:620px;}
  .fb-food-main{width:min(46vw,430px);}
  .fb-food-pizza{width:min(28vw,245px);}
  .fb-food-burger{width:min(32vw,300px);}
  .au-list{grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;}
}
@media (max-width:760px){
  .au-root{padding-bottom:calc(92px + env(safe-area-inset-bottom,0px));}
  .au-in{width:100%;padding-inline:16px;}
  .fb-nav{width:calc(100% - 24px);height:60px;margin:10px auto -70px;padding:0 14px;gap:10px;border-radius:0 0 18px 18px;}
  .fb-brand{min-width:0;max-width:55%;gap:7px;font-size:clamp(12px,3.5vw,15px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
  .fb-brand-mark{width:30px;height:30px;flex:0 0 30px;font-size:11px;}
  .fb-links{display:none;}
  .fb-contact{min-height:42px;padding:0 15px;font-size:11px;white-space:nowrap;border-radius:999px!important;}
  .fb-hero{height:clamp(560px,155vw,650px);min-height:560px;padding:132px 18px 0;}
  .fb-hero-copy{width:100%;max-width:540px;}
  .fb-kicker{font-size:9px;padding:8px 12px;margin-bottom:17px;letter-spacing:.09em;}
  .fb-hero h1{max-width:560px;font-size:clamp(34px,9.2vw,58px);line-height:1.04;letter-spacing:-.045em;}
  .fb-hero-copy p{max-width:330px;margin:13px auto 17px;font-size:12px;line-height:1.55;}
  .fb-hero-cta{min-height:46px;padding:0 21px;font-size:12px;}
  .fb-open{top:82px;right:14px;padding:7px 10px;font-size:10px;}
  .fb-food-main{width:min(72vw,330px);height:250px;left:50%;bottom:-48px;}
  .fb-food-pizza{width:min(42vw,190px);height:175px;left:-28px;bottom:-30px;}
  .fb-food-burger{width:min(46vw,215px);height:190px;right:-34px;bottom:-35px;}
  .fb-garnish-left{width:120px;height:155px;left:-52px;top:145px;opacity:.62;}
  .fb-garnish-right{width:125px;height:155px;right:-55px;top:135px;opacity:.62;}
  .fb-wave{bottom:-112px;height:170px;}
  .fb-section{padding:54px 0;}
  .fb-section-head{margin-bottom:24px;padding-inline:4px;}
  .fb-section-head h2{font-size:clamp(27px,7vw,38px);line-height:1.1;}
  .fb-section-head p{font-size:13px;line-height:1.65;}
  .fb-category-row{grid-template-columns:repeat(2,minmax(0,1fr));gap:11px!important;}
  .fb-category{min-height:132px;padding:10px 8px 12px!important;border-radius:16px!important;}
  .fb-category-image{height:82px;}
  .fb-category b{font-size:12px;line-height:1.25;}
  .fb-menu-section{padding-top:30px;}
  .fb-menu-top{display:flex;flex-direction:column;align-items:stretch;gap:16px;margin-bottom:18px;}
  .fb-section-head.align-left{max-width:none;margin:0;text-align:left;}
  .fb-section-head.align-left h2{font-size:clamp(27px,7vw,38px);}
  .au-search{width:100%;height:48px;min-height:48px;}
  .fb-filters{display:flex;flex-wrap:nowrap;overflow-x:auto!important;gap:8px!important;padding:10px 0 12px!important;margin-inline:0;scroll-snap-type:x proximity;position:sticky;top:8px;z-index:25;background:color-mix(in srgb,var(--fb-menu-bg, var(--fb-cream)) 94%, transparent);}
  .au-root .au-chip{min-height:42px;padding:0 15px;font-size:12px;white-space:nowrap;scroll-snap-align:start;}
  .au-list{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;}
  .au-it,.fb-menu-card{min-width:0;border-radius:16px;}
  .au-art,.fb-menu-card-media{height:auto;aspect-ratio:1.45/1;}
  .fb-menu-card-name{font-size:18px;}
  .fb-menu-card-price{font-size:16px;}
  .au-d,.fb-menu-card-desc{font-size:13px;}
  .au-art{height:clamp(118px,34vw,165px);}
  .au-bd{padding:11px;}
  .au-t{font-size:13px;line-height:1.3;}
  .au-all{font-size:10px;}
  .au-d{margin:7px 0 10px;font-size:11px;line-height:1.5;}
  .au-ft{gap:6px;flex-wrap:wrap;}
  .au-pr{font-size:14px;}
  .au-kc{font-size:9px;}
  .au-add{width:42px;min-width:42px;height:42px;flex:0 0 42px;}
  .au-qty{gap:7px;padding:5px 8px;min-height:38px;}
  .au-qty button{width:28px;height:28px;min-width:28px;}
  .au-tabs{width:calc(100% - 20px);max-width:560px;bottom:calc(7px + env(safe-area-inset-bottom,0px));gap:5px;padding:8px 9px;border-radius:22px;}
  .au-tab{min-width:44px;min-height:46px;justify-content:center;gap:3px;font-size:9px;}
  .au-tab svg{width:19px;height:19px;}
  .au-root .au-pill{min-height:44px;padding:0 15px;gap:7px;font-size:12px;white-space:nowrap;}
  .au-root .au-pill svg{width:16px;height:16px;}
  .au-wa{right:14px;bottom:calc(82px + env(safe-area-inset-bottom,0px));width:46px;height:46px;}
  .au-ov{display:flex;align-items:flex-end;padding-top:18px;}
  .au-sheet{position:relative;left:auto;bottom:auto;transform:none;width:100%;max-width:560px;max-height:88dvh;margin:0 auto;border-radius:24px 24px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom,0px));}
  .au-sheet-h h3{font-size:21px;}
  .au-lines{max-height:28dvh;}
  .au-ln{gap:8px;font-size:12px;}
  .au-field input{height:48px;font-size:16px;}
  .au-go{min-height:50px;font-size:14px;}
  .au-toast{width:max-content;max-width:calc(100% - 32px);bottom:calc(100px + env(safe-area-inset-bottom,0px));text-align:center;}
}
@media (max-width:390px){
  .fb-hero{height:570px;min-height:550px;padding-top:126px;}
  .fb-hero h1{font-size:clamp(32px,9vw,43px);}
  .fb-food-main{width:74vw;height:225px;bottom:-42px;}
  .fb-food-pizza{width:40vw;height:150px;left:-24px;bottom:-24px;}
  .fb-food-burger{width:43vw;height:160px;right:-28px;bottom:-28px;}
  .fb-garnish-left,.fb-garnish-right{opacity:.42;}
  .au-in{padding-inline:13px;}
  .fb-category-row{gap:9px!important;}
  .fb-category{min-height:120px;}
  .fb-category-image{height:70px;}
  .au-list{gap:9px;}
  .au-art{height:118px;}
  .au-bd{padding:9px;}
  .au-t{font-size:12px;}
  .au-d{font-size:10px;}
  .au-pr{font-size:13px;}
  .au-add.fb-menu-card-add{width:auto;min-width:0;height:38px;flex:0 0 auto;padding:0 12px;font-size:12px;}
  .au-tabs{gap:2px;padding:7px 6px;}
  .au-root .au-pill{padding-inline:11px;font-size:11px;}
}
@media (max-width:340px){
  .fb-brand{max-width:50%;font-size:12px;}
  .fb-contact{padding-inline:11px;font-size:10px;}
  .au-list{grid-template-columns:minmax(0,1fr);}
  .au-art{height:190px;}
  .au-bd{padding:13px;}
  .au-t{font-size:15px;}
  .au-d{font-size:12px;}
  .au-pr{font-size:16px;}
  .au-tabs{width:calc(100% - 14px);}
}
@media (prefers-reduced-motion:reduce){
  .au-root *, .au-root *:before, .au-root *:after{scroll-behavior:auto!important;animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;}
}


/* Hero food carousel: three dishes continuously rotate through left / centre / right */
.fb-food-stage{position:absolute;inset:0;z-index:3;pointer-events:none;overflow:hidden}
.fb-food-stage .fb-food{position:absolute;left:50%;top:76%;bottom:auto;right:auto;height:auto;max-height:62%;object-fit:contain;filter:drop-shadow(0 24px 24px rgba(35,0,0,.24));will-change:left,top,width,transform,opacity;animation:fb-food-carousel 12s cubic-bezier(.45,0,.25,1) infinite}
.fb-food-stage .fb-food-pizza{animation-delay:-4s}
.fb-food-stage .fb-food-main{animation-delay:0s}
.fb-food-stage .fb-food-burger{animation-delay:-8s}
@keyframes fb-food-carousel{
  0%,24%{left:11%;top:72%;width:clamp(190px,26vw,340px);transform:translate(-50%,-50%) rotate(-7deg) scale(.92);opacity:.92}
  33%,57%{left:50%;top:77%;width:clamp(300px,43vw,540px);transform:translate(-50%,-50%) rotate(0deg) scale(1);opacity:1}
  66%,90%{left:89%;top:72%;width:clamp(190px,26vw,340px);transform:translate(-50%,-50%) rotate(7deg) scale(.92);opacity:.92}
  100%{left:11%;top:72%;width:clamp(190px,26vw,340px);transform:translate(-50%,-50%) rotate(-7deg) scale(.92);opacity:.92}
}
@media(max-width:760px){
  .fb-food-stage .fb-food{top:79%;max-height:48%}
  @keyframes fb-food-carousel{
    0%,24%{left:7%;top:78%;width:clamp(125px,34vw,205px);transform:translate(-50%,-50%) rotate(-6deg) scale(.9);opacity:.9}
    33%,57%{left:50%;top:80%;width:clamp(225px,60vw,330px);transform:translate(-50%,-50%) rotate(0deg) scale(1);opacity:1}
    66%,90%{left:93%;top:78%;width:clamp(125px,34vw,205px);transform:translate(-50%,-50%) rotate(6deg) scale(.9);opacity:.9}
    100%{left:7%;top:78%;width:clamp(125px,34vw,205px);transform:translate(-50%,-50%) rotate(-6deg) scale(.9);opacity:.9}
  }
}
@media(prefers-reduced-motion:reduce){
  .fb-food-stage .fb-food{animation:none!important}
  .fb-food-stage .fb-food-main{left:50%;top:78%;width:clamp(230px,48vw,420px);transform:translate(-50%,-50%)}
  .fb-food-stage .fb-food-pizza{left:9%;top:74%;width:clamp(130px,24vw,250px);transform:translate(-50%,-50%)}
  .fb-food-stage .fb-food-burger{left:91%;top:74%;width:clamp(130px,24vw,250px);transform:translate(-50%,-50%)}
}

/* Modern scroll reveals: content rises gently into view, with no harsh motion. */
.au-root .au-reveal{
  opacity:0;
  transform:translate3d(0,34px,0) scale(.988);
  filter:blur(3px);
  transition:opacity .72s cubic-bezier(.2,.7,.2,1),transform .72s cubic-bezier(.2,.7,.2,1),filter .72s ease;
  will-change:opacity,transform,filter;
}
.au-root .au-reveal.au-revealed{
  opacity:1;
  transform:translate3d(0,0,0) scale(1);
  filter:blur(0);
}
.au-root .au-menu-group.au-reveal{transition-delay:.04s}
.au-root .au-it.au-reveal:nth-child(3n + 1){transition-delay:0ms}
.au-root .au-it.au-reveal:nth-child(3n + 2){transition-delay:90ms}
.au-root .au-it.au-reveal:nth-child(3n){transition-delay:180ms}
.au-root .fb-category{transition:transform .32s cubic-bezier(.2,.75,.25,1),box-shadow .32s,border-color .32s}
.au-root .fb-category:hover .fb-category-image img{transform:scale(1.08) rotate(-2deg)}
.au-root .fb-category-image img{transition:transform .45s cubic-bezier(.2,.75,.25,1)}
.au-root .au-add,.au-root .fb-hero-cta,.au-root .fb-contact,.au-root .au-pill{
  position:relative;overflow:hidden;isolation:isolate;
  transition:transform .25s cubic-bezier(.2,.75,.25,1),box-shadow .25s,background-color .25s;
}
.au-root .au-add:hover,.au-root .fb-hero-cta:hover,.au-root .fb-contact:hover,.au-root .au-pill:hover{
  transform:translateY(-2px);
  box-shadow:0 12px 26px rgba(105,0,18,.2);
}
.au-root .au-add:active,.au-root .fb-hero-cta:active,.au-root .fb-contact:active,.au-root .au-pill:active{transform:scale(.97)}
.au-root .au-it:focus-within{outline:2px solid rgba(151,0,24,.24);outline-offset:3px}
@media(max-width:760px){
  .au-root .au-reveal{transform:translate3d(0,22px,0) scale(.994);filter:blur(1.5px);transition-duration:.58s}
  .au-root .au-it.au-reveal:nth-child(n){transition-delay:0ms}
}
@media(prefers-reduced-motion:reduce){
  .au-root .au-reveal,.au-root .au-reveal.au-revealed{opacity:1;transform:none;filter:none;transition:none;will-change:auto}
  .au-root .fb-category,.au-root .fb-category-image img,.au-root .au-add,.au-root .fb-hero-cta,.au-root .fb-contact,.au-root .au-pill{transition:none}
}

/* Live theme bridge: all palette-controlled surfaces follow the editor sidebar. */
.au-root{
  --fb-red:var(--fb-accent,#970018);
  --fb-red-dark:var(--fb-accent-dark,#970018);
  --fb-cream:var(--fb-bg,var(--fb-cream,#fff6e9));
  --fb-ink:var(--fb-text,var(--fb-ink,#42231e));
  background:var(--fb-cream)!important;
  color:var(--fb-ink)!important;
}
.au-root .fb-header,.au-root .fb-nav,.au-root .fb-section,.au-root .fb-menu-section{color:var(--fb-ink)}
.au-root .fb-brand,.au-root .fb-links a.active,.au-root .fb-kicker-dark,.au-root .au-pr{color:var(--fb-accent)!important}
.au-root .fb-brand-mark,.au-root .au-go,.au-root .au-chip.on{background:var(--fb-accent)!important}
.au-root .fb-contact{background:var(--fb-accent)!important;color:#fff!important}
.au-root .fb-hero{
  background:radial-gradient(ellipse at 50% 78%,color-mix(in srgb,var(--fb-accent) 82%,white 18%) 0%,var(--fb-accent) 48%,color-mix(in srgb,var(--fb-accent) 76%,black 24%) 100%)!important;
}
.au-root .fb-hero-cta{background:var(--fb-surface)!important;color:var(--fb-accent)!important}
.au-root .fb-section-head h2,.au-root .au-t,.au-root .au-empty b{color:var(--fb-text)!important}.au-root .fb-menu-zone,.au-root .fb-menu-section{background:var(--fb-menu-bg, var(--fb-cream))!important}
.au-root .fb-categories.fb-menu-zone .fb-section-head h2{color:var(--fb-ink)!important}
.au-root .fb-categories.fb-menu-zone .fb-section-head p{color:var(--fb-muted)!important}
.au-root .fb-categories.fb-menu-zone .fb-kicker-dark{color:var(--fb-accent)!important}
.au-root .fb-menu-section .fb-section-head h2,.au-root .fb-menu-section .au-sec,.au-root .fb-menu-section .au-empty b,.au-root .fb-menu-section .fb-menu-card-name{color:var(--fb-ink)!important}
.au-root .fb-menu-section .fb-menu-card-price{color:var(--fb-accent)!important}
.au-root .fb-menu-section .fb-menu-card-desc,.au-root .fb-menu-section .au-all,.au-root .fb-menu-section .au-kc,.au-root .fb-menu-section .fb-section-head p{color:var(--fb-muted)!important}
.au-root .fb-menu-section .fb-kicker-dark{color:var(--fb-accent)!important}
.au-root .fb-menu-section .au-add,.au-root .fb-menu-section .fb-menu-card-add,.au-root .fb-menu-section .au-qty,.au-root .fb-menu-section .au-del,.au-root .fb-menu-section .au-go{background:var(--fb-accent)!important;color:#fff!important;border-color:var(--fb-accent)!important}
.au-root .fb-menu-section .au-chip{background:var(--fb-surface)!important;color:var(--fb-ink)!important;border-color:var(--fb-border)!important}
.au-root .fb-menu-section .au-chip.on{background:var(--fb-accent)!important;color:#fff!important;border-color:var(--fb-accent)!important}
.au-root .fb-menu-section .au-search{background:var(--fb-surface)!important;border-color:var(--fb-border)!important;color:var(--fb-muted)!important}
.au-root .fb-menu-section .au-search input{color:var(--fb-ink)!important}
.au-root .fb-menu-zone,
.au-root .fb-menu-zone .au-in,
.au-root .fb-menu-zone .fb-section-head,
.au-root .fb-menu-zone .fb-menu-top,
.au-root .fb-menu-zone .fb-menu-head,
.au-root .fb-menu-zone main,
.au-root .fb-menu-zone .fb-filters,
.au-root .fb-menu-zone .fb-menu-group,
.au-root .fb-menu-zone .au-sec-row{background:transparent!important}
.au-root .fb-menu-zone .au-sec,
.au-root .fb-menu-zone .fb-menu-group h2,
.au-root .fb-menu-zone .fb-menu-group .au-sec{color:var(--fb-ink)!important}
.au-root .fb-menu-zone .fb-section-head h2,
.au-root .fb-menu-zone .au-additem{color:var(--fb-accent)!important}
.au-root .fb-menu-zone .fb-section-head p{color:var(--fb-muted)!important}

.au-root .fb-section-head p,.au-root .au-d,.au-root .au-all,.au-root .au-kc,.au-root .au-empty{color:var(--fb-muted)!important}
.au-root .fb-links a,.au-root .fb-category b,.au-root .au-chip,.au-root .au-search input{color:var(--fb-text)!important}
.au-root .fb-category{background:var(--fb-surface)!important}.au-root .fb-menu-zone .fb-category{background:var(--fb-surface)!important;color:var(--fb-ink)!important;border:1px solid var(--fb-border)!important;box-shadow:0 8px 20px rgba(0,0,0,.05)!important}.au-root .fb-menu-section .au-art,.au-root .fb-menu-section .fb-menu-card-media{background:rgba(0,0,0,.16)!important}
.au-root .au-root .au-search,.au-root .au-sheet,.au-root .au-field input,.au-root .au-tabs{
  background:var(--fb-surface)!important;
  border-color:var(--fb-border)!important;
}
.au-root .au-chip{background:var(--fb-surface)!important;border-color:var(--fb-border)!important}
.au-root .au-chip.on{color:#fff!important;border-color:var(--fb-accent)!important}
.au-root .au-additem{color:var(--fb-accent)!important;border-color:var(--fb-border)!important}
.au-root .au-tab.on,.au-root .au-tot,.au-root .au-sheet-h h3{color:var(--fb-accent)!important}
.au-root .au-x{background:var(--fb-cream)!important;color:var(--fb-text)!important}
.au-root .au-field span,.au-root .au-sheet-h,.au-root .au-ln{color:var(--fb-muted)}
.au-root .fb-wave{background:var(--fb-cream)!important}
.au-root .fb-open{background:var(--fb-surface)!important;color:var(--fb-text)!important}
.au-root .fb-menu-section .au-it,.au-root .fb-menu-section .fb-menu-card{box-shadow:0 10px 24px rgba(0,0,0,.08), 0 2px 6px rgba(0,0,0,.04)!important;background:var(--fb-surface)!important;border-color:var(--fb-border)!important}
.au-root .fb-menu-section .au-it:hover,.au-root .fb-menu-section .fb-menu-card:hover{box-shadow:0 18px 34px rgba(0,0,0,.12), 0 4px 10px rgba(0,0,0,.06)!important}
.au-root .rs-ed[data-active="true"]{outline-color:var(--fb-accent)!important}
.au-root :focus-visible{outline-color:var(--fb-accent)!important}

/* Mobile: categories become a static 2-column grid (matches the Framer
   reference phone view) instead of the desktop marquee ticker. */
@media(max-width:760px){
  .au-root .fb-category-slider{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;padding:4px 0 16px;mask-image:none;overflow:visible}
  .au-root .fb-category-track,.au-root .fb-category-set{display:contents}
  .au-root .fb-category-set-copy{display:none}
  .au-root .fb-category{width:auto;min-width:0;min-height:0;background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;gap:10px;transform:none!important;outline:none!important}
  .au-root .fb-category:hover,.au-root .fb-category:active{transform:none!important;box-shadow:none!important}
  .au-root .fb-category.selected{outline:none!important}
  .au-root .fb-category-image{height:clamp(118px,33vw,148px);padding:10px;background:var(--fb-surface,#ffedc8);border:1px solid var(--fb-border,#f0e1d2);border-radius:16px;overflow:hidden}
  .au-root .fb-category.selected .fb-category-image{outline:2px solid rgba(240,90,50,.55);outline-offset:2px}
  .au-root .fb-category b{font-size:14px;font-weight:500;white-space:normal;line-height:1.3}
}
`;