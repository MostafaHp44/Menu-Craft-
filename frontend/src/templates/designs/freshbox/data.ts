/**
 * Fresh Box — template definition + sample data for the dedicated
 * 'freshbox' variant renderer (templates/designs/freshbox/index.tsx).
 *
 * Warm cream + tomato-red fast-food palette, bold display headings
 * (anton), and a self-contained sample menu (Burger / Pizza / Pasta /
 * Salads) with real price, image, dietary-flag and allergen data.
 */
import type {
  LogoStyle,
  MenuCategory,
  MenuItem,
  SectionState,
  TemplateDefinition,
} from '../../../shared/lib/types.ts'
import { IMG } from '../../../shared/lib/images.ts'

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
  }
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

export const freshBoxDefinition: TemplateDefinition = {
  id: "fresh-box",
  name: "Fresh Box",
  category: "Fast Food",
  tagline: "Fresh • Fast • Flavorful",
  description:
    "Discover a variety of freshly prepared meals, crafted to satisfy every craving with rich flavors, premium ingredients, and delightful taste experience for everyone.",
  personality: "Warm · Bold · Appetizing · Friendly",
  tags: ["burger", "pizza", "fast food", "restaurant", "menu"],
  featured: true,
  chips: ["#750019", "#FFF6E9", "#F05A32"],
  previewImage: IMG.burgersBoard,
  heroImage: IMG.burgersBoard,
  gallery: [
    IMG.burgersBoard,
    IMG.margherita,
    IMG.doubleBurger,
    IMG.pastaSalad,
  ],
  sample: {
    name: "Fresh Box",
    slug: "fresh-box",
    tagline: "Crafted for Cravings Served with Perfection",
    description:
      "We bring together premium ingredients, expert craftsmanship, and a passion for flavor — creating unforgettable dining experiences in every bite.",
    logoText: "FB",
    logoStyle: "badge" as LogoStyle,
    phone: "+1 (234) 567-890",
    email: "hello@freshbox.demo",
    address: "123 Main Street, New York, NY 10001",
    hours: [
      { day: "Monday – Thursday", hours: "10:00 – 01:00" },
      { day: "Friday – Saturday", hours: "11:00 – 02:00" },
      { day: "Sunday", hours: "12:00 – 23:00" },
    ],
    socials: {
      instagram: "https://instagram.com/",
      facebook: "https://facebook.com/",
      website: "https://freshbox.example.com",
    },
  },
  sampleMenu: [
    mkCat("burgers", "Burger", "", [
      mkItem(
        "fb1",
        "Signature Burger",
        "Juicy beef patty with melted cheddar, fresh lettuce and house-made sauce.",
        18,
        IMG.classicBurger,
        { featured: true, popular: true, allergens: ["gluten", "dairy"] },
      ),
      mkItem(
        "fb2",
        "Double Smash Burger",
        "Two smashed patties, double cheddar, pickles and burger sauce.",
        22,
        IMG.doubleBurger,
        { allergens: ["gluten", "dairy"] },
      ),
      mkItem(
        "fb3",
        "Crispy Chicken Burger",
        "Buttermilk chicken, crunchy slaw, spicy mayo, brioche bun.",
        16,
        IMG.deliSandwich,
        { isSpicy: true, allergens: ["gluten", "egg"] },
      ),
    ]),
    mkCat("pizza", "Pizza", "", [
      mkItem(
        "fb4",
        "Margherita",
        "Tomato, mozzarella, basil and olive oil on stone-baked dough.",
        14,
        IMG.margherita,
        { isVeg: true, allergens: ["gluten", "dairy"] },
      ),
      mkItem(
        "fb5",
        "Pepperoni Pizza",
        "Spicy pepperoni slices with melted mozzarella and rich tomato sauce.",
        16,
        IMG.pizzaSlice,
        { featured: true, isSpicy: true, allergens: ["gluten", "dairy"] },
      ),
      mkItem(
        "fb6",
        "Garden Mushroom Pizza",
        "Wild mushrooms, mozzarella, herbs and a touch of truffle oil.",
        17,
        IMG.pizzaBoard,
        { isVeg: true, allergens: ["gluten", "dairy"] },
      ),
    ]),
    mkCat("pasta", "Pasta", "", [
      mkItem(
        "fb7",
        "Creamy Mushroom Pasta",
        "Tagliatelle in a creamy forest-mushroom sauce with parmesan.",
        21,
        IMG.mushroomPasta,
        { featured: true, isVeg: true, allergens: ["gluten", "dairy"] },
      ),
      mkItem(
        "fb8",
        "Penne Arrabbiata",
        "Spicy tomato sauce with chili, garlic and fresh basil.",
        13,
        IMG.penneArrabbiata,
        { isSpicy: true, isVeg: true, allergens: ["gluten"] },
      ),
      mkItem(
        "fb9",
        "Seafood Linguine",
        "Prawns and mussels in a light white-wine and chili sauce.",
        29,
        IMG.seafoodPasta,
        { allergens: ["shellfish", "gluten"] },
      ),
    ]),
    mkCat("salads", "Salads", "", [
      mkItem(
        "fb10",
        "Garden Salad Bowl",
        "Mixed leaves, cherry tomatoes, cucumber and house vinaigrette.",
        12,
        IMG.saladBowl,
        { isVeg: true, isGf: true },
      ),
      mkItem(
        "fb11",
        "Avocado Fresh Plate",
        "Avocado, greens, seeds and lemon-olive oil dressing.",
        14,
        IMG.healthyPlate,
        { isVeg: true, isGf: true },
      ),
    ]),
  ],
  defaultDesign: {
    colors: {
      primary: "#750019",
      secondary: "#80675E",
      accent: "#8F001B",
      background: "#FFF6E9",
      text: "#40201D",
      card: "#FFECC8",
      button: "#750019",
      border: "#EBD8C5",
    },
    typography: {
      heading: "anton",
      body: "inter",
      menu: "inter",
      headingScale: 1.05,
      bodyScale: 1,
      headingWeight: 700,
      lineHeight: 1.6,
    },
    layout: {
      header: "split",
      hero: "magazine",
      menuLayout: "grid",
      card: "bordered",
      radius: 16,
      spacing: 2,
      aspect: "square",
      theme: "light",
      variant: "freshbox",
    },
    sections: SECTIONS,
  },
  usageCount: 0,
};
