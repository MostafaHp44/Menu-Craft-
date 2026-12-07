/**
 * GENZ — "THE WILD BUFFALO" style app menu.
 *
 * A bright, phone-first menu: sticky glass header (back · circular logo ·
 * name ▾ info popover · search · filter), scrollable category pills and
 * photo-first list rows — Popular badge, truncated description, GBP price
 * under the description and a square food photo on the right.
 *
 * Structure: TemplateDefinition (id, name, category, tagline, description,
 * personality, tags, chips, previewImage, heroImage, gallery, sample,
 * sampleMenu, defaultDesign).
 */
import type { LogoStyle, MenuCategory, MenuItem, SectionState, TemplateDefinition } from '../../../shared/lib/types.ts'
import { IMG } from '../../../shared/lib/images.ts'

function mkItem(id: string, name: string, description: string, price: number, image: string, extra: Partial<MenuItem> = {}): MenuItem {
  return { id, name, description, price, compareAt: null, image, featured: false, popular: false, available: true, ...extra }
}

function mkCat(id: string, name: string, note: string, items: MenuItem[]): MenuCategory {
  return { id, name, note, items }
}

const SECTIONS: SectionState[] = [
  { id: 'featured', enabled: true },
  { id: 'menu', enabled: true },
  { id: 'about', enabled: true },
  { id: 'gallery', enabled: true },
  { id: 'hours', enabled: true },
  { id: 'contact', enabled: true },
]

export const genzDefinition: TemplateDefinition = {
  id: 'genz',
  name: 'GENZ',
  category: 'Restaurant',
  tagline: 'An app-like pocket menu — pills, search and photo-first rows.',
  description:
    'GENZ wraps your menu in a bright, mobile-first interface: a sticky header with search and filters, scrollable category pills, and photo-first list rows with Popular badges. White canvas, rose accents and GBP prices — built for phones and stretched gracefully to desktop.',
  personality: 'Youthful · App-like · Photo-first · Clean',
  tags: ['burgers', 'bbq', 'mobile', 'app-like', 'search'],
  featured: true,
  chips: ['#FFFFFF', '#E8385A', '#1C1C1E'],
  previewImage: IMG.dramaticBurger,
  heroImage: IMG.burgersBoard,
  gallery: [IMG.burgersBoard, IMG.dramaticBurger, IMG.ribs, IMG.deliSandwich, IMG.grilledMeat, IMG.steakFrites],
  sample: {
    name: 'The Wild Buffalo',
    slug: 'genz',
    tagline: 'Burgers, BBQ & good vibes',
    description: 'Smash burgers, flame-grilled BBQ and loaded sides — made fresh to order.',
    logoText: 'WB',
    logoStyle: 'monogram' as LogoStyle,
    phone: '+44 20 7946 0188',
    email: 'hello@thewildbuffalo.demo',
    address: '48 Camden High St, London',
    hours: [{ day: 'Mon – Sun', hours: '12:00 – 23:00' }],
    socials: { instagram: '@thewildbuffalo', facebook: 'thewildbuffalo', website: 'thewildbuffalo.demo' },
  },
  sampleMenu: [
    mkCat('burgers', 'Sandwiches and Burgers', 'Hand-pressed daily', [
      mkItem('gb1', 'Classic Cheeseburger', 'Beef patty, cheddar, lettuce, tomato, house sauce', 11.5, IMG.classicBurger, { popular: true }),
      mkItem('gb2', 'Double Smash Burger', 'Two smashed patties, double cheddar, pickles, burger sauce', 12.95, IMG.doubleBurger, { popular: true }),
      mkItem('gb3', 'Crispy Chicken Sandwich', 'Buttermilk chicken, slaw, spicy mayo, brioche bun', 11.95, IMG.deliSandwich),
      mkItem('gb4', 'BBQ Bacon Burger', 'Beef patty, streaky bacon, BBQ glaze, crispy onions', 13.5, IMG.dramaticBurger),
    ]),
    mkCat('bbq', 'BBQ Meals', 'Smoked low & slow', [
      mkItem('bq1', 'BBQ Beef Ribs', 'Slow-cooked beef ribs, smoky BBQ glaze, corn', 16.95, IMG.ribs, { popular: true }),
      mkItem('bq2', 'Smokehouse Platter', 'Ribs, grilled chicken, brisket and two sides', 18.5, IMG.grilledMeat),
      mkItem('bq3', 'Sliced Steak Plate', 'Chargrilled steak, herb butter, house seasoning', 17.95, IMG.slicedSteak),
      mkItem('bq4', 'Herb Pork Chop', 'Herb-crusted pork chop, roast potatoes', 15.5, IMG.porkPlate),
    ]),
    mkCat('sides', 'Sides', 'Perfect on the side', [
      mkItem('sd1', 'Loaded Cheese Fries', 'Skin-on fries, melted cheese, chives', 5.5, IMG.steakFrites, { popular: true }),
      mkItem('sd2', 'Garden Salad', 'Leaves, tomato, cucumber, house dressing', 4.95, IMG.saladBowl),
      mkItem('sd3', 'Soup of the Day', 'Ask your server — served with bread', 4.5, IMG.soupBowl),
      mkItem('sd4', 'Garlic Bread', 'Toasted sourdough, garlic butter, herbs', 3.95, IMG.artisanBread),
    ]),
  ],
  defaultDesign: {
    colors: {
      primary: '#E8385A',
      secondary: '#C81E45',
      accent: '#E8385A',
      background: '#FFFFFF',
      text: '#1C1C1E',
      card: '#FFFFFF',
      button: '#E8385A',
      border: '#EDEDEF',
    },
    typography: {
      heading: 'poppins',
      body: 'inter',
      menu: 'poppins',
      headingScale: 1,
      bodyScale: 1,
      headingWeight: 700,
      lineHeight: 1.5,
    },
    layout: {
      header: 'minimal',
      hero: 'split',
      menuLayout: 'list',
      card: 'flat',
      radius: 14,
      spacing: 1,
      aspect: 'square',
      theme: 'light',
      variant: 'genz',
      menuDisplay: 'tabs',
    },
    sections: SECTIONS,
  },
  usageCount: 0,
}
