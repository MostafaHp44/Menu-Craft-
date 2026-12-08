import type {
  DesignConfiguration,
  TemplateCategory,
  TemplateDefinition,
} from "../../shared/lib/types.ts";

import { aurumLoungeDefinition } from "../designs/aurum/data.ts";
import { genzDefinition } from "../designs/genz/data.ts";
import { hotDefinition } from "../designs/HotpressSite/data.ts";
import { kfcDefinition } from "../designs/kfc/data.ts";

/* ------------------------------------------------------------------ *
 * Stock template definitions
 * ------------------------------------------------------------------ */

export const TEMPLATES: TemplateDefinition[] = [
  genzDefinition,
  aurumLoungeDefinition,
  kfcDefinition,
  hotDefinition,
];

/* ------------------------------------------------------------------ *
 * Super-admin duplicated designs live in the platform store (they are
 * user data, not stock data), so this module never imports the store.
 * The store injects a read-only provider instead — see usePlatform.ts.
 * ------------------------------------------------------------------ */

export interface CustomTemplateSeed {
  /** stock template the super admin duplicated */
  baseTemplateId: string;
  name: string;
  category?: string;
}

let customTemplatesProvider: (() => CustomTemplateSeed[]) | null = null;
let templateOverridesProvider:
  | (() => Record<string, import("../../shared/lib/types.ts").TemplateOverride>)
  | null = null;

/** Called once at startup with a reader for the platform store's duplicates. */
export function registerCustomTemplates(
  provider: () => CustomTemplateSeed[],
): void {
  customTemplatesProvider = provider;
}

/** Overrides from DB (TemplateOverrides) keyed by base_template_id — images, hero texts, videos, design. */
export function registerTemplateOverrides(
  provider: () => Record<
    string,
    import("../../shared/lib/types.ts").TemplateOverride
  >,
): void {
  templateOverridesProvider = provider;
}

function getOverrideFor(baseId: string) {
  const map = templateOverridesProvider?.() || {};
  return map[baseId] || null;
}

function applyTemplateOverride(tpl: TemplateDefinition): TemplateDefinition {
  const override = getOverrideFor(tpl.id);
  if (!override) return tpl;

  const merged: TemplateDefinition = { ...tpl };

  if (override.previewImage) merged.previewImage = override.previewImage;
  if (override.heroImage) merged.heroImage = override.heroImage;
  if (override.heroImageMobile)
    merged.heroImageMobile = override.heroImageMobile;
  if (override.heroVideoDesktop)
    merged.heroVideoDesktop = override.heroVideoDesktop;
  if (override.heroVideoMobile)
    merged.heroVideoMobile = override.heroVideoMobile;

  if (override.heroVideoDesktop && !merged.heroVideo) {
    merged.heroVideo = override.heroVideoDesktop;
  }

  if (Array.isArray(override.gallery) && override.gallery.length) {
    merged.gallery = [...override.gallery];
  }

  if (override.heroTitle || override.heroSubtitle) {
    merged.sample = {
      ...merged.sample,
      tagline: override.heroSubtitle || merged.sample.tagline,
      description: override.heroTitle
        ? override.heroSubtitle || merged.sample.description
        : merged.sample.description,
    };

    if (override.heroTitle) merged.tagline = override.heroTitle;
    if (override.heroSubtitle) merged.description = override.heroSubtitle;
  }

  if (override.design) {
    const d = override.design as Partial<DesignConfiguration>;

    merged.defaultDesign = {
      ...merged.defaultDesign,
      ...(d.colors
        ? { colors: { ...merged.defaultDesign.colors, ...d.colors } }
        : {}),
      ...(d.typography
        ? {
            typography: { ...merged.defaultDesign.typography, ...d.typography },
          }
        : {}),
      ...(d.layout
        ? { layout: { ...merged.defaultDesign.layout, ...d.layout } }
        : {}),
    };
  }

  return merged;
}

/** Stable public id for a duplicated design ("My Café" → "custom-my-café"). */
export function customTemplateId(name: string): string {
  const slug =
    name
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "") || "template";

  return `custom-${slug}`;
}

function resolveCategory(
  value: string | undefined,
  fallback: TemplateCategory,
): TemplateCategory {
  const match = TEMPLATE_CATEGORIES.find(
    (c) => c !== "All" && c.toLowerCase() === value?.toLowerCase(),
  );

  return (match as TemplateCategory) ?? fallback;
}

/** Duplicated designs rendered as full template definitions (design of the base). */
function customTemplateDefinitions(): TemplateDefinition[] {
  if (!customTemplatesProvider) return [];

  return customTemplatesProvider().map((custom) => {
    const base =
      TEMPLATES.find((t) => t.id === custom.baseTemplateId) ?? TEMPLATES[0];
    const merged = applyTemplateOverride(base);

    return {
      ...merged,
      id: customTemplateId(custom.name),
      name: custom.name,
      category: resolveCategory(custom.category, base.category),
      featured: false,
      usageCount: 0,
      custom: true,
    };
  });
}

/** Every design a visitor can pick — super-admin duplicates first, then stock (with overrides merged). */
export function allTemplates(): TemplateDefinition[] {
  const customs = customTemplateDefinitions();
  const stock = TEMPLATES.map(applyTemplateOverride);

  return customs.length ? [...customs, ...stock] : stock;
}

export function hasTemplate(id: string): boolean {
  return allTemplates().some((t) => t.id === id);
}

export function getTemplate(id: string): TemplateDefinition {
  return allTemplates().find((t) => t.id === id) ?? TEMPLATES[0];
}

export const TEMPLATE_CATEGORIES = [
  "All",
  "Fine Dining",
  "Restaurant",
  "Fast Food",
  "Cafe",
  "Coffee",
  "Bakery",
  "Dessert",
  "Healthy",
] as const;

/** Deep-cloned sample restaurant used by the template preview experience. */
export function buildTemplatePreviewRestaurant(templateId: string) {
  const t = getTemplate(templateId);
  const now = new Date().toISOString();

  return {
    id: `preview-${t.id}`,
    name: t.sample.name,
    slug: t.sample.slug,
    tagline: t.sample.tagline,
    description: t.sample.description,
    logoText: t.sample.logoText,
    logoStyle: t.sample.logoStyle,
    heroImage: t.heroImage,
    heroImageMobile: t.heroImageMobile || t.heroImage,
    heroVideo: t.heroVideo || t.heroVideoDesktop || "",
    heroVideoDesktop: t.heroVideoDesktop || t.heroVideo || "",
    heroVideoMobile: t.heroVideoMobile || "",
    gallery: [...t.gallery],
    phone: t.sample.phone,
    email: t.sample.email,
    address: t.sample.address,
    hours: structuredClone(t.sample.hours),
    socials: { ...t.sample.socials },
    templateId: t.id,
    design: structuredClone(t.defaultDesign),
    menu: structuredClone(t.sampleMenu),
    status: "published" as const,
    plan: "professional" as const,
    stats: { views: 0, qrScans: 0, trend: [0, 0, 0, 0, 0, 0, 0] },
    updatedAt: now,
  };
}
