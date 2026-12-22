/*
 * Single source of truth for Glimmer Coffee Bar real data & media.
 * Business details & reviews are strictly grounded in user-provided facts
 * and the verified Google Maps listing (Glimmer Speciality Coffee, Pune).
 */

export interface MenuPoster {
  id: string;
  src: string;
  title: string;
  caption: string;
  alt: string;
  width: number;
  height: number;
}

export interface PosterMenuEntry {
  id: string;
  name: string;
  category: 'Signature Coffees' | 'Manual Brews';
  note: string;
}

export interface ReelVideo {
  id: string;
  src: string;
  poster: string;
  title: string;
  caption: string;
  ariaLabel: string;
}

export interface GoogleReview {
  id: string;
  author: string;
  meta?: string;
  rating: number;
  date: string;
  quote: string;
}

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
}

export const CAFE_INFO = {
  brandName: 'Glimmer Coffee Bar',
  mapsListingName: 'Glimmer Speciality Coffee',
  tagline: 'A little of this. A little of that. A lot of Glimmer.',
  city: 'Pune',
  neighborhood: 'Koregaon Park Annexe',
  address:
    'Landmark: Lane, Koregaon Park Annexe, Koregaon Park, Pune, Maharashtra 411036',
  addressShort: 'Koregaon Park Annexe, Pune',
  plusCode: 'GWQ5+3P Pune, Maharashtra',
  coordinates: {
    lat: 18.537683,
    lng: 73.9092676,
  },
  /* TODO: Add official phone number & WhatsApp number when available (not listed on Google Maps) */
  phone: '',
  whatsappUrl: '',
  email: '',
  /* TODO: Add official FSSAI licence number once registered/provided */
  fssaiNumber: '',
  instagramHandle: '@glimmerpune',
  instagramUrl: 'https://www.instagram.com/glimmerpune/',
  googleMapsUrl:
    'https://www.google.com/maps/place/Glimmer+Speciality+Coffee/@18.537683,73.9092676,17z/data=!3m1!4b1!4m6!3m5!1s0x3bc2c1909824d327:0x530a54ee0c3c5012!8m2!3d18.537683!4d73.9092676!16s%2Fg%2F11p34knr96',
  googleReviewsUrl:
    'https://www.google.com/maps/place/Glimmer+Speciality+Coffee/@18.537683,73.9092676,17z/data=!4m8!3m7!1s0x3bc2c1909824d327:0x530a54ee0c3c5012!8m2!3d18.537683!4d73.9092676!9m1!1b1!16s%2Fg%2F11p34knr96',
  googleDirectionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=18.537683,73.9092676',
  googleMapsEmbedUrl:
    'https://maps.google.com/maps?q=18.537683,73.9092676+(Glimmer+Speciality+Coffee)&t=&z=16&ie=UTF8&iwloc=B&output=embed',
  rating: 5.0,
  reviewCount: 29,
  services: ['Dine-in', 'Drive-through', 'No-contact delivery'],
  /* Authoritative hours provided by owner: 8:00 AM – 11:00 PM daily */
  openHour: 8,
  openMinute: 0,
  closeHour: 23,
  closeMinute: 0,
  hoursSummary: 'Open daily · 8:00 AM – 11:00 PM',
  hours: [
    { day: 'Monday', time: '8:00 AM – 11:00 PM' },
    { day: 'Tuesday', time: '8:00 AM – 11:00 PM' },
    { day: 'Wednesday', time: '8:00 AM – 11:00 PM' },
    { day: 'Thursday', time: '8:00 AM – 11:00 PM' },
    { day: 'Friday', time: '8:00 AM – 11:00 PM' },
    { day: 'Saturday', time: '8:00 AM – 11:00 PM' },
    { day: 'Sunday', time: '8:00 AM – 11:00 PM' },
  ],
};

export const MEDIA_ASSETS = {
  logo: '/media/logo.png',
  heroVideoDesktop: '/media/herovideo.mp4',
  heroVideoMobile: '/media/herovideo2.mp4',
  heroPoster: '/media/coverpage.jpg',
  interiorVideo: '/media/interior1.mp4',
  coverPage: '/media/coverpage.jpg',
  displayImage1: '/media/displayimage.jpg',
  displayImage2: '/media/displayimage2.jpg',
  reviewVideos: [
    {
      id: 'rev-vid-1',
      src: '/media/reviewvideo1.mp4',
      poster: '/media/menu11.jpg',
      title: 'Afternoon Table',
      caption: 'Koregaon Park Annexe',
      ariaLabel: 'Guest visit video at Glimmer Coffee Bar in Koregaon Park Annexe',
    },
    {
      id: 'rev-vid-2',
      src: '/media/reviewvideo2.mp4',
      poster: '/media/menu12.jpg',
      title: 'Courtside Evenings',
      caption: 'Outdoor seating & coffee',
      ariaLabel: 'Evening outdoor atmosphere video at Glimmer Coffee Bar',
    },
  ] satisfies ReelVideo[],
};

export const HERO_LOOP_WORDS = [
  'a lot of Glimmer.',
  'quiet mornings.',
  'courtside pours.',
  'warm evenings.',
];

export const MARQUEE_PHRASES = [
  'Glimmer Coffee Bar',
  'A little of this. A little of that. A lot of Glimmer.',
  'Koregaon Park Annexe, Pune',
  'Open Daily · 8:00 AM – 11:00 PM',
  '@glimmerpune',
];

/*
 * Menu items extracted strictly from what is printed on Glimmer's official posters.
 * No prices or unprinted items are invented.
 */
export const POSTER_MENU_ITEMS: PosterMenuEntry[] = [
  {
    id: 'item-mont-blanc',
    name: 'Mont Blanc',
    category: 'Signature Coffees',
    note: 'A little out of the ordinary',
  },
  {
    id: 'item-cookie-pie',
    name: 'Cookie Pie Latte',
    category: 'Signature Coffees',
    note: 'Your cookie cravings, caffeinated.',
  },
  {
    id: 'item-black-forest',
    name: 'Black Forest in a Cup',
    category: 'Signature Coffees',
    note: 'When coffee meets dessert',
  },
  {
    id: 'item-creamy-baileys',
    name: 'Creamy Baileys',
    category: 'Signature Coffees',
    note: 'Smooth, creamy and worth coming back for.',
  },
  {
    id: 'item-strawbs-jam',
    name: 'Strawbs Jam',
    category: 'Manual Brews',
    note: 'Manual Brew · Pourover',
  },
  {
    id: 'item-jasmine-rose',
    name: 'Jasmine – Rose',
    category: 'Manual Brews',
    note: 'Manual Brew · Pourover',
  },
];

/*
 * Official designed posters from Glimmer Coffee Bar.
 * Rendered whole and un-cropped with zero text overlays or recolouring.
 */
export const MENU_POSTERS: MenuPoster[] = [
  {
    id: 'poster-menu1',
    src: '/media/menu1.jpg',
    title: 'December Specials',
    caption: 'Four coffees, four reasons to stop by.',
    alt: 'Glimmer December Specials poster showing four specialty coffees on a padel racket.',
    width: 1080,
    height: 1350,
  },
  {
    id: 'poster-menu7',
    src: '/media/menu7.jpg',
    title: 'Coffee Specials & Manual Brew',
    caption: 'Signature seasonal drinks alongside Strawbs Jam and Jasmine – Rose pourovers.',
    alt: 'Glimmer Coffee Specials menu poster listing Mont Blanc, Cookie Pie Latte, Black Forest in a Cup, Creamy Baileys, and Manual Brew pourovers.',
    width: 1080,
    height: 1350,
  },
  {
    id: 'poster-menu2',
    src: '/media/menu2.jpg',
    title: 'Black Forest in a Cup',
    caption: 'When coffee meets dessert.',
    alt: 'Black Forest in a Cup poster: When coffee meets dessert.',
    width: 1080,
    height: 1350,
  },
  {
    id: 'poster-menu3',
    src: '/media/menu3.jpg',
    title: 'Cookie Pie Latte',
    caption: 'Your cookie cravings, caffeinated.',
    alt: 'Cookie Pie Latte poster: Your cookie cravings, caffeinated.',
    width: 1080,
    height: 1350,
  },
  {
    id: 'poster-menu4',
    src: '/media/menu4.jpg',
    title: 'Creamy Baileys',
    caption: 'Smooth, creamy and worth coming back for.',
    alt: 'Creamy Baileys poster: Smooth, creamy and worth coming back for.',
    width: 1080,
    height: 1350,
  },
  {
    id: 'poster-menu5',
    src: '/media/menu5.jpg',
    title: 'Mont Blanc',
    caption: 'A little out of the ordinary.',
    alt: 'Mont Blanc poster: A little out of the ordinary.',
    width: 1080,
    height: 1350,
  },
  {
    id: 'poster-menu8',
    src: '/media/menu8.jpg',
    title: 'Trials in Progress',
    caption: 'A little fine-tuning before we open our doors.',
    alt: 'Trials in Progress poster featuring a Glimmer cup in front of the glowing café counter.',
    width: 1080,
    height: 1350,
  },
  {
    id: 'poster-menu9',
    src: '/media/menu9.jpg',
    title: 'Pour, Taste, Repeat',
    caption: 'Every drink got its moment before making it to the menu.',
    alt: 'Pour, Taste, Repeat poster showing two glass pour-over drippers side by side.',
    width: 1080,
    height: 1350,
  },
  {
    id: 'poster-menu10',
    src: '/media/menu10.jpg',
    title: 'Sip. Test. Repeat.',
    caption: 'Getting things just right before we welcome you in.',
    alt: 'Sip. Test. Repeat. poster showing two iced coffee drinks courtside.',
    width: 1080,
    height: 1350,
  },
  {
    id: 'poster-menu11',
    src: '/media/menu11.jpg',
    title: 'One More Hour?',
    caption: 'Lattes, iced coffee and toast around the table.',
    alt: 'One More Hour? poster showing coffee cups, iced latte, and topped toast plates.',
    width: 1080,
    height: 1350,
  },
  {
    id: 'poster-menu12',
    src: '/media/menu12.jpg',
    title: 'Meet You Courtside',
    caption: 'Specialty coffee right beside the court.',
    alt: 'Meet You Courtside poster with a Glimmer takeaway cup resting on a padel racket.',
    width: 1080,
    height: 1350,
  },
  {
    id: 'poster-menu13',
    src: '/media/menu13.jpg',
    title: 'Out & About',
    caption: 'Coffee for brighter days · Brew happier.',
    alt: 'Out & About poster showing a Glimmer takeaway two-cup carrier.',
    width: 1080,
    height: 1350,
  },
  {
    id: 'poster-menu14',
    src: '/media/menu14.jpg',
    title: 'Worth Every Bite',
    caption: 'Toasted sourdough sandwiches, made fresh.',
    alt: 'Worth Every Bite poster showing a toasted sourdough sandwich.',
    width: 1080,
    height: 1350,
  },
];

export const POUR_VIDEOS: ReelVideo[] = [
  {
    id: 'pour-menu6',
    src: '/media/menu6.mp4',
    poster: '/media/menu2.jpg',
    title: 'The Best of Everything',
    caption: 'Barista craft',
    ariaLabel: 'Video showing specialty coffee preparation at Glimmer Coffee Bar',
  },
  {
    id: 'pour-menu15',
    src: '/media/menu15.mp4',
    poster: '/media/menu3.jpg',
    title: 'Courtside Companion',
    caption: 'Chilled & layered',
    ariaLabel: 'Video of chilled coffee drink served at Glimmer Coffee Bar',
  },
  {
    id: 'pour-menu16',
    src: '/media/menu16.mp4',
    poster: '/media/menu4.jpg',
    title: 'Velvet Finish',
    caption: 'Creamy pours',
    ariaLabel: 'Video of creamy signature coffee pour at Glimmer Coffee Bar',
  },
  {
    id: 'pour-menuvideo',
    src: '/media/menuvideo.mp4',
    poster: '/media/menu5.jpg',
    title: 'Tasted & Dialled In',
    caption: 'Seasonal menu',
    ariaLabel: 'Video showcasing Glimmer Coffee Bar seasonal drinks',
  },
];

/*
 * Verbatim Google Maps reviews (extracted live from Google Maps).
 */
export const GOOGLE_REVIEWS: GoogleReview[] = [
  {
    id: 'rev-1',
    author: 'Krunal Dilip Taksale',
    meta: 'Local Guide · 97 reviews',
    rating: 5,
    date: 'a week ago',
    quote:
      'This exceptional new coffee destination has recently opened in town, offering an extensive selection of both cold and hot brew coffees featuring premium beans imported. Among their diverse beverage offerings, my personal favorite is the refreshing mulberry candy drink, which provides a delightful respite during the intense heat of a hot afternoon. When it comes to the bakery section, a truly standout item that comes highly recommended is the exquisite chocolate-topped cinnamon bread. This delightful open-air space is nestled within a pleasant, tree-surrounded environment that is further enhanced by wonderful ambient lighting during the evening hours.',
  },
  {
    id: 'rev-2',
    author: 'Sumaiya Mujawar',
    meta: '5 reviews',
    rating: 5,
    date: '3 days ago',
    quote:
      'Excellent place delicious food. Good coffee option available here. Nice calm environment with cozy outdoor sitting. Tried their coffee pie latte.',
  },
  {
    id: 'rev-3',
    author: 'shubham kumbhar',
    meta: '4 reviews',
    rating: 5,
    date: 'a week ago',
    quote:
      'A perfect place for coffee enthusiasts. They have variety of coffee options and all are a must try.',
  },
  {
    id: 'rev-4',
    author: 'Sanjana Gurnani',
    meta: 'Local Guide · 21 reviews',
    rating: 5,
    date: '3 days ago',
    quote: 'Excellent sandwiches and coffee',
  },
  {
    id: 'rev-5',
    author: 'tejas kore',
    meta: '6 reviews',
    rating: 5,
    date: '2 days ago',
    quote: 'Great place for speciality coffee and quick bites',
  },
  {
    id: 'rev-6',
    author: 'Swarup Raikwar',
    meta: '4 reviews',
    rating: 5,
    date: '4 days ago',
    quote: 'Really nice place with unique drinks',
  },
  {
    id: 'rev-7',
    author: 'Rishabh',
    meta: 'Local Guide · 20 reviews',
    rating: 5,
    date: '3 days ago',
    quote: 'Coffee plans just got better',
  },
  {
    id: 'rev-8',
    author: 'Siddesh Deshmukh',
    meta: '2 reviews',
    rating: 5,
    date: '3 days ago',
    quote: 'Same love for coffee. A whole different experience…',
  },
  {
    id: 'rev-9',
    author: 'Srushant Wankhede',
    meta: 'Local Guide · 16 reviews',
    rating: 4,
    date: 'a day ago',
    quote: 'best place to hangout.',
  },
];

/*
 * Verifiable FAQs only — no unverified claims about parking, Wi-Fi, or reservations.
 */
export const FAQ_ITEMS: FaqEntry[] = [
  {
    id: 'faq-hours',
    question: 'What are Glimmer Coffee Bar’s opening hours?',
    answer:
      'We are open daily from 8:00 AM to 11:00 PM in Koregaon Park Annexe, Pune.',
  },
  {
    id: 'faq-location',
    question: 'Where in Pune are you located?',
    answer:
      'Find us at Landmark: Lane, Koregaon Park Annexe, Koregaon Park, Pune, Maharashtra 411036 — right beside the courts.',
  },
  {
    id: 'faq-services',
    question: 'Do you offer dine-in, drive-through, or delivery?',
    answer:
      'Yes — Glimmer offers dine-in seating (indoor and open-air outdoor), drive-through, and no-contact delivery.',
  },
  {
    id: 'faq-specials',
    question: 'What signature specials and manual brews are featured?',
    answer:
      'Our featured seasonal lineup includes Mont Blanc, Cookie Pie Latte, Black Forest in a Cup, and Creamy Baileys, alongside manual pourovers (Strawbs Jam and Jasmine – Rose).',
  },
];
