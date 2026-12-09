/**
 * HOTPRESS — smash-burger restaurant template definition.
 * Bold, editorial, phone-first restaurant experience for The Wild Buffalo.
 * The HotpressSite component consumes this definition through the template registry.
 */

import type {
  LogoStyle,
  MenuCategory,
  MenuItem,
  SectionState,
  TemplateDefinition,
} from "../../../shared/lib/types.ts";

import { IMG } from "../../../shared/lib/images.ts";

// --------------------------------------------------
// Helpers
// --------------------------------------------------

function mkItem(
  id: string,
  name: string,
  description: string,
  price: number,
  image: string,
  extra: Partial<MenuItem> = {},
): MenuItem {
  return {
    id,
    name,
    description,
    price,
    compareAt: null,
    image,
    featured: false,
    popular: false,
    available: true,
    ...extra,
  };
}

function mkCat(
  id: string,
  name: string,
  note: string,
  items: MenuItem[],
): MenuCategory {
  return { id, name, note, items };
}

// --------------------------------------------------
// Sections
// --------------------------------------------------

const SECTIONS: SectionState[] = [
  { id: "method" as SectionState["id"], enabled: true },
  { id: "menu", enabled: true },
  { id: "offers" as SectionState["id"], enabled: true },
  { id: "locations", enabled: true },
  { id: "reviews", enabled: true },
  { id: "faq", enabled: true },
  { id: "contact", enabled: true },
];

// --------------------------------------------------
// Template Definition
// --------------------------------------------------

export const hotDefinition: TemplateDefinition = {
  id: "hotpress",
  name: "HOTPRESS",
  category: "Restaurant",

  tagline: "Smash burgers pressed fresh, stacked high and served hot.",

  description:
    "A bold smash-burger experience with oversized editorial typography, a dramatic food-led hero, a distinctive Ball · Press · Stack story, photo-rich menu cards, and a punchy tray feature. Built as a responsive single-page restaurant site with editable copy, live theme colours, menu search and filters, and a GBP cart.",

  personality: "Bold · Playful · Editorial · Smash-burger · High contrast",

  tags: [
    "smash-burger",
    "burgers",
    "bbq",
    "restaurant",
    "bold",
    "editorial",
    "mobile",
  ],

  featured: true,

  chips: ["#171715", "#F2C230", "#F4F0E7"],

  previewImage: IMG.dramaticBurger,

  heroImage: IMG.doubleBurger,

  gallery: [
    IMG.doubleBurger,
    IMG.classicBurger,
    IMG.burgersBoard,
    IMG.steakFrites,
    IMG.ribs,
    IMG.grilledMeat,
  ],

  // ------------------------------------------------
  // Restaurant Sample Data
  // ------------------------------------------------

  sample: {
    name: "The Wild Buffalo",
    slug: "hotpress",

    tagline: "Burgers, BBQ & good vibes",

    description:
      "Smash burgers, flame-grilled BBQ and loaded sides — made fresh to order.",

    logoText: "HP",
    logoStyle: "monogram" as LogoStyle,

    phone: "+44 20 7946 0188",
    email: "hello@thewildbuffalo.demo",

    address: "48 Camden High St, London",

    hours: [
      {
        day: "Mon – Sun",
        hours: "12:00 – 23:00",
      },
    ],

    socials: {
      instagram: "@thewildbuffalo",
      facebook: "thewildbuffalo",
      website: "thewildbuffalo.demo",
    },
  },

  // ------------------------------------------------
  // Menu
  // ------------------------------------------------

  sampleMenu: [
    mkCat("burgers", "Smash Burgers", "Freshly pressed · stacked high", [
      mkItem(
        "hp-b1",
        "Classic Smash",
        "Double smashed beef, American cheese, pickles and house sauce.",
        12.95,
        IMG.classicBurger,
      ),

      mkItem(
        "hp-b2",
        "Double Trouble",
        "Two smashed beef patties, double cheese and signature sauce.",
        13.25,
        IMG.doubleBurger,
        { popular: true },
      ),

      mkItem(
        "hp-b3",
        "Buffalo BBQ Burger",
        "Smashed beef, smoky BBQ glaze, crispy onions, cheddar and house slaw.",
        13.95,
        IMG.dramaticBurger,
      ),

      mkItem(
        "hp-b4",
        "Crispy Chicken Stack",
        "Buttermilk fried chicken, crunchy slaw, pickles and spicy mayo in a toasted bun.",
        11.95,
        IMG.deliSandwich,
      ),
    ]),

    mkCat("bbq", "Smokehouse BBQ", "Low and slow · full of flavour", [
      mkItem(
        "hp-q1",
        "Sticky BBQ Beef Ribs",
        "Slow-cooked beef ribs glazed with smoky house BBQ sauce.",
        17.5,
        IMG.ribs,
        { popular: true },
      ),

      mkItem(
        "hp-q2",
        "The Smokehouse Platter",
        "A generous mix of BBQ meats with house seasoning and two sides.",
        19.95,
        IMG.grilledMeat,
      ),

      mkItem(
        "hp-q3",
        "Chargrilled Steak",
        "Sliced steak, herb butter, cracked pepper and house seasoning.",
        18.5,
        IMG.slicedSteak,
      ),
    ]),

    mkCat("sides", "Loaded Sides", "The perfect plus-one", [
      mkItem(
        "hp-s1",
        "Loaded Cheese Fries",
        "Golden fries topped with melted cheese, crispy onions and chives.",
        5.95,
        IMG.steakFrites,
        { popular: true },
      ),

      mkItem(
        "hp-s2",
        "House Garden Salad",
        "Fresh leaves, tomato, cucumber and our house dressing.",
        4.95,
        IMG.saladBowl,
        { isVeg: true },
      ),

      mkItem(
        "hp-s3",
        "Garlic Butter Bread",
        "Toasted artisan bread with garlic butter and fresh herbs.",
        3.95,
        IMG.artisanBread,
        { isVeg: true },
      ),
    ]),
  ],

  // ------------------------------------------------
  // Default Design
  // ------------------------------------------------

  defaultDesign: {
    colors: {
      primary: "#171715",
      secondary: "#77736A",
      accent: "#F2C230",
      background: "#F4F0E7",
      text: "#171715",
      card: "#FFFDF7",
      button: "#F2C230",
      border: "#DED9CC",
    },

    typography: {
      heading: "titan",
      body: "inter",
      menu: "inter",
      headingScale: 1,
      bodyScale: 1,
      headingWeight: 400,
      lineHeight: 1.5,
    },

    layout: {
      header: "minimal",
      hero: "split",
      menuLayout: "list",
      card: "flat",
      radius: 4,
      spacing: 1,
      aspect: "square",
      theme: "light",
      variant: "hotpress",
      menuDisplay: "tabs",
    },

    sections: SECTIONS,
  },

  usageCount: 0,
} as unknown as TemplateDefinition;

// --------------------------------------------------
// Export
// --------------------------------------------------

export default hotDefinition;