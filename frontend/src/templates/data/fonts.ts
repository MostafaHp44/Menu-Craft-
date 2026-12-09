import type { FontId } from '../../shared/lib/types.ts'

export interface FontOption {
  id: FontId
  name: string
  stack: string
  category: 'Sans serif' | 'Serif'
  note: string
}

/** Every font below is loaded through the Google Fonts link in index.html. */
export const FONTS: FontOption[] = [
  {
    id: 'inter',
    name: 'Inter',
    stack: '"Inter", "Cairo", system-ui, sans-serif',
    category: 'Sans serif',
    note: 'Neutral, precise, screen-first',
  },
  {
    id: 'poppins',
    name: 'Poppins',
    stack: '"Poppins", "Cairo", system-ui, sans-serif',
    category: 'Sans serif',
    note: 'Geometric, friendly, rounded',
  },
  {
    id: 'dm-sans',
    name: 'DM Sans',
    stack: '"DM Sans", "Cairo", system-ui, sans-serif',
    category: 'Sans serif',
    note: 'Low contrast, quietly modern',
  },
  {
    id: 'playfair',
    name: 'Playfair Display',
    stack: '"Playfair Display", "Cairo", Georgia, serif',
    category: 'Serif',
    note: 'Editorial, elegant, high contrast',
  },
  {
    id: 'lora',
    name: 'Lora',
    stack: 'Lora, "Cairo", Georgia, serif',
    category: 'Serif',
    note: 'Warm, literary, hospitable',
  },
  {
    id: 'montserrat',
    name: 'Montserrat',
    stack: 'Montserrat, "Cairo", system-ui, sans-serif',
    category: 'Sans serif',
    note: 'Bold, structural, confident',
  },
  {
    id: 'cairo',
    name: 'Cairo',
    stack: '"Cairo", "Vazirmatn", "Noto Naskh Arabic", system-ui, sans-serif',
    category: 'Sans serif',
    note: 'Arabic & Kurdish native',
  },
  {
    id: 'anton',
    name: 'Anton',
    stack: 'Anton, "Cairo", system-ui, sans-serif',
    category: 'Sans serif',
    note: 'Condensed display, poster headlines',
  },
  {
    id: 'titan-one',
    name: 'Titan One',
    stack: '"Titan One", "Cairo", system-ui, sans-serif',
    category: 'Sans serif',
    note: 'Chunky rounded display, cartoon posters',
  },
  {
    id: 'archivo',
    name: 'Archivo',
    stack: '"Archivo", "Cairo", system-ui, sans-serif',
    category: 'Sans serif',
    note: 'Clean grotesk, strong UI/body text',
  },
]

export function fontStack(id: FontId): string {
  return FONTS.find((f) => f.id === id)?.stack ?? FONTS[0].stack
}

export function fontName(id: FontId): string {
  return FONTS.find((f) => f.id === id)?.name ?? FONTS[0].name
}
