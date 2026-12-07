/**
 * Digital Menu Template — self-order kiosk renderer (template id: `kfc`).
 *
 * Five screens in one flow: dining type (EAT IN / TAKE OUT) → rewards →
 * OTP code → main menu (category sidebar + product grid) → product detail.
 * Prices in GBP, photos from the bundled /images/food library and a
 * text-style wordmark logo (Anton) — no external assets.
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

export const kfcDefinition: TemplateDefinition = {
  id: 'kfc',
  name: 'Digital Menu Template',
  category: 'Fast Food',
  tagline: 'A self-order kiosk — dining choice, rewards, code, menu and detail.',
  description:
    'A five-screen self-order kiosk for the public menu: pick EAT IN or TAKE OUT, collect rewards, confirm a code, then browse the BOOM MENU from a category sidebar and open any product detail. Bold red, Anton display type and GBP prices — built for counter screens and phones alike.',
  personality: 'Kiosk · Bold · Fast · Transactional',
  tags: ['chicken', 'kiosk', 'fast food', 'ordering', 'rewards'],
  featured: false,
  chips: ['#E4002B', '#FFFFFF', '#161616'],
  previewImage: IMG.grilledMeat,
  heroImage: IMG.burgersBoard,
  gallery: [IMG.grilledMeat, IMG.burgersBoard, IMG.ribs, IMG.doubleBurger, IMG.steakFrites, IMG.classicBurger],
  sample: {
    name: 'Digital Menu',
    slug: 'digital-menu',
    tagline: 'Fresh, fast and made to order',
    description: 'Fried chicken, burgers, buckets and sides — order at the kiosk and collect your rewards.',
    logoText: 'DIGITAL',
    logoStyle: 'wordmark' as LogoStyle,
    phone: '+44 20 7946 0400',
    email: 'hello@digitalmenu.demo',
    address: '214 Oxford St, London',
    hours: [{ day: 'Mon – Sun', hours: '10:00 – 23:00' }],
    socials: { instagram: '@digitalmenu', facebook: 'digitalmenu', website: 'digitalmenu.demo' },
  },
  sampleMenu: [
    mkCat('boom', 'BOOM MENU', 'Signature picks', [
      mkItem('kf1', 'Crispy Chicken Burger', 'Crispy chicken fillet, lettuce, burger sauce, soft bun', 3.99, IMG.classicBurger, { popular: true, featured: true }),
      mkItem('kf2', 'Tower Burger', 'Crispy fillet, cheese, lettuce, mayo and a hash brown', 5.49, IMG.doubleBurger, { popular: true }),
      mkItem('kf3', 'Hot Wings 6pc', 'Breaded wings tossed in a hot glaze', 3.29, IMG.ribs),
      mkItem('kf4', 'Chicken Bucket 12pc', 'Twelve pieces of signature recipe chicken to share', 14.99, IMG.grilledMeat, { featured: true }),
    ]),
    mkCat('chicken', 'Chicken', 'Fresh from the fryer', [
      mkItem('kf5', 'Signature Recipe 6pc', 'Six pieces of our signature recipe chicken', 10.99, IMG.porkPlate, { popular: true }),
      mkItem('kf6', 'Popcorn Chicken', 'Bite-sized pieces with a choice of dip', 4.29, IMG.grilledMeat),
      mkItem('kf7', 'Grilled Fillet', 'Flame-grilled chicken fillet, light and juicy', 5.99, IMG.slicedSteak),
    ]),
    mkCat('sides', 'Sides', 'Perfect on the side', [
      mkItem('kf8', 'Regular Fries', 'Skin-on fries, lightly salted', 2.19, IMG.steakFrites, { popular: true }),
      mkItem('kf9', 'Corn on the Cob', 'Sweet corn with a butter glaze', 2.49, IMG.healthyPlate),
      mkItem('kf10', 'Coleslaw', 'Crunchy cabbage slaw with a creamy dressing', 1.99, IMG.saladBowl),
      mkItem('kf11', 'Onion Rings', 'Crispy golden rings', 2.99, IMG.artisanBread),
    ]),
    mkCat('desserts', 'Desserts', 'Something sweet', [
      mkItem('kf12', 'Thick Shake', 'Thick milkshake topped with whip and sauce', 3.49, IMG.icedCoffee, { popular: true }),
      mkItem('kf13', 'Chocolate Chip Cookie', 'Warm, chewy, chocolate chip', 1.49, IMG.cookies),
    ]),
    mkCat('drinks', 'Drinks', 'Cold and refreshing', [
      mkItem('kf14', 'Cola 330ml', 'Ice cold cola', 1.79, IMG.icedCoffee),
      mkItem('kf15', 'Still Water 500ml', 'Chilled still water', 1.29, IMG.pourOver),
    ]),
  ],
  defaultDesign: {
    colors: {
      primary: '#E4002B',
      secondary: '#B00020',
      accent: '#FF4B8B',
      background: '#FFFFFF',
      text: '#161616',
      card: '#FFFFFF',
      button: '#E4002B',
      border: '#E9E9EC',
    },
    typography: {
      heading: 'anton',
      body: 'inter',
      menu: 'inter',
      headingScale: 1.1,
      bodyScale: 1,
      headingWeight: 700,
      lineHeight: 1.4,
    },
    layout: {
      header: 'minimal',
      hero: 'fullscreen',
      menuLayout: 'grid',
      card: 'elevated',
      radius: 14,
      spacing: 1,
      aspect: 'square',
      theme: 'light',
      variant: 'kfc',
      menuDisplay: 'tabs',
    },
    sections: SECTIONS,
  },
  usageCount: 0,
}
