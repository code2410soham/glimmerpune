/*
 * Single source of truth for Glimmer Coffee Bar drinks & food.
 * Transcribed STRICTLY from what is legibly printed on Glimmer's official posters (menu1–menu14).
 * Unknown fields (such as price) stay empty and are hidden in the UI.
 * Never invent items, prices, or ingredients.
 */

export type TimeOfDay = 'morning' | 'afternoon' | 'evening';

export interface MenuEntry {
  id: string;
  name: string;
  category: 'Signature Coffees' | 'Manual Brews' | 'Food & Bites';
  base: 'Coffee' | 'Manual Brew' | 'Sourdough & Bites';
  flavourTags: string[];
  toppingTags: string[];
  timeOfDay: TimeOfDay[];
  poster: string;
  posterAlt: string;
  shortDescription: string;
  /* TODO: Add official menu prices when available */
  price?: string;
}

export const MENU_ITEMS: MenuEntry[] = [
  {
    id: 'mont-blanc',
    name: 'Mont Blanc',
    category: 'Signature Coffees',
    base: 'Coffee',
    flavourTags: ['Citrus Zest', 'Layered'],
    toppingTags: ['Cold Foam', 'Citrus Dust'],
    timeOfDay: ['morning', 'afternoon'],
    poster: '/media/menu5.jpg',
    posterAlt: 'Mont Blanc poster: A little out of the ordinary.',
    shortDescription: 'A little out of the ordinary — layered iced coffee topped with light foam and citrus zest.',
  },
  {
    id: 'cookie-pie-latte',
    name: 'Cookie Pie Latte',
    category: 'Signature Coffees',
    base: 'Coffee',
    flavourTags: ['Cookie', 'Creamy', 'Sweet'],
    toppingTags: ['Biscuit Wafer', 'Crumb'],
    timeOfDay: ['afternoon', 'evening'],
    poster: '/media/menu3.jpg',
    posterAlt: 'Cookie Pie Latte poster: Your cookie cravings, caffeinated.',
    shortDescription: 'Your cookie cravings, caffeinated — topped with a crisp layered biscuit.',
  },
  {
    id: 'black-forest-in-a-cup',
    name: 'Black Forest in a Cup',
    category: 'Signature Coffees',
    base: 'Coffee',
    flavourTags: ['Chocolate', 'Cherry', 'Dessert-Style'],
    toppingTags: ['Chocolate Shavings', 'Cherry'],
    timeOfDay: ['afternoon', 'evening'],
    poster: '/media/menu2.jpg',
    posterAlt: 'Black Forest in a Cup poster: When coffee meets dessert.',
    shortDescription: 'When coffee meets dessert — rich cocoa layers crowned with shaved chocolate and a cherry.',
  },
  {
    id: 'creamy-baileys',
    name: 'Creamy Baileys',
    category: 'Signature Coffees',
    base: 'Coffee',
    flavourTags: ['Creamy', 'Smooth'],
    toppingTags: ['Velvet Cream'],
    timeOfDay: ['evening', 'afternoon'],
    poster: '/media/menu4.jpg',
    posterAlt: 'Creamy Baileys poster: Smooth, creamy and worth coming back for.',
    shortDescription: 'Smooth, creamy and worth coming back for — chilled coffee with a thick cream cap.',
  },
  {
    id: 'strawbs-jam-pourover',
    name: 'Strawbs Jam (Manual Brew)',
    category: 'Manual Brews',
    base: 'Manual Brew',
    flavourTags: ['Berry', 'Fruity', 'Clean'],
    toppingTags: ['None (Black Filter)'],
    timeOfDay: ['morning', 'afternoon'],
    poster: '/media/menu7.jpg',
    posterAlt: 'Glimmer Coffee Specials poster featuring Manual Brew Pourovers: Strawbs Jam.',
    shortDescription: 'Manual pourover featuring bright Strawbs Jam tasting notes.',
  },
  {
    id: 'jasmine-rose-pourover',
    name: 'Jasmine – Rose (Manual Brew)',
    category: 'Manual Brews',
    base: 'Manual Brew',
    flavourTags: ['Floral', 'Aromatic', 'Clean'],
    toppingTags: ['None (Black Filter)'],
    timeOfDay: ['morning', 'evening'],
    poster: '/media/menu7.jpg',
    posterAlt: 'Glimmer Coffee Specials poster featuring Manual Brew Pourovers: Jasmine – Rose.',
    shortDescription: 'Manual pourover with delicate Jasmine and Rose floral notes.',
  },
  {
    id: 'sourdough-sandwich',
    name: 'Toasted Sourdough Sandwich',
    category: 'Food & Bites',
    base: 'Sourdough & Bites',
    flavourTags: ['Savoury', 'Toasted'],
    toppingTags: ['Greens & Herbs'],
    timeOfDay: ['morning', 'afternoon'],
    poster: '/media/menu14.jpg',
    posterAlt: 'Worth Every Bite poster showing a toasted sourdough sandwich.',
    shortDescription: 'Worth every bite — toasted crusty sourdough layered with fresh fillings.',
  },
];

/* Maps each poster filename to its matching MenuEntry (if it is a specific item poster) */
export const POSTER_DETAILS_MAP: Record<string, MenuEntry | undefined> = {
  '/media/menu2.jpg': MENU_ITEMS.find((m) => m.id === 'black-forest-in-a-cup'),
  '/media/menu3.jpg': MENU_ITEMS.find((m) => m.id === 'cookie-pie-latte'),
  '/media/menu4.jpg': MENU_ITEMS.find((m) => m.id === 'creamy-baileys'),
  '/media/menu5.jpg': MENU_ITEMS.find((m) => m.id === 'mont-blanc'),
  '/media/menu14.jpg': MENU_ITEMS.find((m) => m.id === 'sourdough-sandwich'),
};
