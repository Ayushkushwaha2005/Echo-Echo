/* ==========================================================================
   ECHO ECHO — CAFÉ AND DISH PHOTOGRAPHS

   Two different kinds of picture, kept apart on purpose:

   * CAFÉ photos are the owner's own photographs of each kiosk, taken on
     campus on 16 Sep 2026 (the GPS Map Camera originals stay out of Git).
     tools/cafe-photos.py crops them: the camera's map/address overlay and
     every bystander's face are cut out, nothing is redrawn, and EXIF (with
     the GPS position) is not carried over.

   * DISH photos are the owner's own set, one per dish per café (MENU_PHOTOS,
     28 Dec 2026). They were made with Gemini, so they illustrate the dish and
     are not photographs of the café's own plate. A dish outside that set falls
     back to an openly licensed stock picture matched to its NAME; DISH_CREDITS
     records each one's source, creator and licence (the site does not display
     it, at the owner's direction, 26 Oct 2026). A photo the counter uploads
     for a dish (menu_item.photo_asset) is the real thing and wins.

   Lookups are pure functions of the slug or the dish name: the same dish
   gets the same photo on every load, and nothing here is written anywhere.
   In a browser, photos come from /media/, which the build publishes outside the
   content-hashed folder: a deploy retires the previous /_v/<build>/, so a page
   opened before a deploy asked for photos that now answered 404, and each one
   fell back to the café monogram or an empty tile. Elsewhere (Node, the tests)
   URLs resolve against this module, so they work in the source tree too.
   ========================================================================== */
import { PREVIEWS } from './previews.js';

const PAGE = typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
const asset = (name) => (PAGE ? `${location.origin}/media/${name}` : new URL(`./${name}`, import.meta.url).href);

/* Keyed by vendor slug, which survives renames (032 kept 'tulips').
   `position` is the object-position that keeps the sign and counter in a
   16:9 frame cut from each crop. */
const CAFES = {
  tulips: {
    file: 'tulips-cafe', widths: [480, 800, 1200], fallback: 800, width: 1940, height: 1907,
    position: '50% 8%',
    alt: 'The Tulips café kiosk on campus: its tulip-and-cup sign above a glass counter with hot dog, sandwich, speciality drink and dessert menu boards',
  },
  'chai-garam': {
    file: 'chai-garam-cafe', widths: [800, 1200, 1800], fallback: 1200, width: 3584, height: 1421,
    position: '45% 50%',
    alt: 'The Chai Garam kiosk on campus: a graffiti-painted wall beside the counter, its sign and hexagon lights under a striped awning',
  },
};

/* Café list cards and each café's own page header: the storefront picture, cut from the
   owner-supplied "UPES Campus Cafés and Storefronts.png" (27 Dec 2026). */
const STOREFRONTS = {
  'chai-garam': { file: 'cafes/chai-garam-storefront.webp', width: 753, height: 309, position: '50% 50%', headerPosition: '46% 18%', alt: 'The Chai Garam storefront with its lit sign, hanging lamps and a chalkboard' },
  tulips: { file: 'cafes/tulips-storefront.webp', width: 755, height: 309, position: '50% 50%', headerPosition: '50% 0%', alt: 'The Tulips café with its tulip sign, glass front and red umbrellas' },
};
export function cafeStorefront(slug) {
  const s = STOREFRONTS[slug];
  return s ? { src: asset(s.file), width: s.width, height: s.height, position: s.position, headerPosition: s.headerPosition, alt: s.alt } : null;
}

/* What a café card or header needs to draw the photo, or null. `slot` is the
   frame's aspect ratio (width / height): a photo wider than its frame is
   cropped at the sides, so the browser needs a proportionally wider file,
   and `scale` says how much wider. */
export function cafePhoto(slug, slot = 16 / 9) {
  const c = CAFES[slug];
  if (!c) return null;
  const srcset = c.widths.map((w) => `${asset(`cafes/${c.file}-${w}.webp`)} ${w}w`).join(', ');
  return {
    srcset, type: 'image/webp',
    src: asset(`cafes/${c.file}-${c.fallback}.jpg`),
    width: c.width, height: c.height, position: c.position, alt: c.alt,
    scale: Math.max(1, (c.width / c.height) / slot),
  };
}

/* ---------- hero food photos ------------------------------------------------
   Larger copies (1024 px, from Flickr's own "large" size) of the SAME openly
   licensed dish photos listed in DISH_CREDITS below, for the home hero where
   the 192 px menu tiles would be blurry. Same source, creator and licence;
   re-encoded to WebP, no EXIF. Vegetarian only. */
const HERO = [
  ['sandwich-grilled-cheese', 'Cheese Garlic Sandwich', '50% 60%', 'a toasted cheese sandwich'],
  ['fries-cheese', 'Cheese Fries', '50% 55%', 'fries with melted cheese'],
  ['pasta-corn', 'Cheese Corn Pasta', '50% 55%', 'creamy pasta with sweet corn'],
  ['wrap-paneer', 'Paneer Wrap', '50% 55%', 'a vegetarian wrap cut in half'],
  ['sandwich-veg-grilled', 'Veg Grilled Sandwich', '50% 50%', 'a grilled vegetable sandwich'],
  ['fries', 'Classic Fries', '50% 50%', 'a plate of French fries'],
];
/* The hero's food: the grilled sandwich and iced coffee cut out of the
   owner's approved reference design ("Echo Echo Campus Café App.png",
   27 Dec 2026), background removed so it stands in front of the campus. */
export function heroFood() {
  return {
    src: asset('hero/reference-food.webp'),
    srcset: `${asset('hero/reference-food-600.webp')} 598w, ${asset('hero/reference-food.webp')} 1196w`,
    alt: 'A grilled cheese sandwich on a plate beside an iced coffee, on a café table',
    position: '50% 100%',
  };
}

/* The three craving thumbnails, cut from the same approved reference. */
export function craveThumbs() {
  return [['thumb-sandwich', 'Grilled cheese sandwich'], ['thumb-fries', 'Loaded masala fries'], ['thumb-iced-coffee', 'Iced coffee']]
    .map(([f, name]) => ({ name, alt: name, src: asset(`hero/${f}.webp`), thumb: asset(`hero/${f}.webp`) }));
}

export function heroPhotos() {
  return HERO.map(([key, name, position, alt]) => ({
    key, name, position, alt,
    src: asset(`hero/${key}-1024.webp`),
    srcset: `${asset(`hero/${key}-480.webp`)} 480w, ${asset(`hero/${key}-1024.webp`)} 1024w`,
    thumb: asset(`hero/${key}-480.webp`),
  }));
}

/* ---------- dishes -------------------------------------------------------- */
const norm = (s) => String(s || '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();

/* The owner's own picture of every dish on both live menus (28 Dec 2026), by
   café and then by dish: the same dish name at two cafés is two pictures, and
   one café never shows the other's. Each entry says what the picture shows
   (the alt text), whether that includes meat, and, for a tall glass or cone,
   the object-position that keeps its top in a wide frame. The files are
   menu/<café>/<dish>-<width>.webp, built by tools/menu-photos.py. */
const TOP = '50% 12%';
export const MENU_PHOTOS = {
  'chai-garam': {
    'adrak-chai': { alt: 'milky ginger tea in a stoneware cup beside sliced ginger', meat: false },
    'adrak-elaichi': { alt: 'ginger and cardamom milk tea in a mug with butter biscuits', meat: false },
    'adrak-tulsi': { alt: 'ginger and holy basil milk tea in a cup with fresh tulsi', meat: false },
    'american-corn-sandwich': { alt: 'a grilled sandwich filled with sweet corn, capsicum and melted cheese', meat: false },
    'black-darjeeling': { alt: 'black Darjeeling tea in a white cup and saucer', meat: false },
    'black-darjeeling-with-lemon-honey': { alt: 'black tea with a lemon slice in a glass cup beside honey', meat: false },
    'chai-garam-special': { alt: 'spiced milk tea poured from a brass kettle into a cup', meat: false },
    'chamomile': { alt: 'pale chamomile tea in a white cup with chamomile flowers', meat: false },
    'cheese-corn-pasta': { alt: 'penne in a creamy cheese sauce with sweet corn', meat: false },
    'cheese-fries': { alt: 'French fries covered in melted cheese', meat: false },
    'cheese-garlic-sandwich': { alt: 'a grilled garlic bread sandwich with melted cheese', meat: false },
    'chicken-maggi': { alt: 'masala instant noodles with shredded chicken and peas', meat: true },
    'chicken-mix-pasta': { alt: 'penne in a pink sauce with grilled chicken, peppers and olives', meat: true },
    'chicken-nuggets-5-pcs': { alt: 'five golden chicken nuggets with two dips', meat: true },
    'chicken-pasta': { alt: 'penne in a white sauce topped with sliced grilled chicken', meat: true },
    'chicken-sandwich': { alt: 'a toasted chicken sandwich with lettuce and tomato', meat: true },
    'chicken-tandoori-pasta': { alt: 'penne in a tandoori sauce with charred chicken and peppers', meat: true },
    'chicken-wrap': { alt: 'a grilled chicken wrap cut in half', meat: true },
    'chilli-garlic-maggi': { alt: 'instant noodles with chilli flakes and fried garlic', meat: false },
    'classic-fries': { alt: 'French fries in a white dish with ketchup', meat: false },
    'cold-coffee': { alt: 'iced cold coffee with foam in a glass jar with a straw', meat: false, position: TOP },
    'cold-mocha-coffee': { alt: 'iced mocha topped with whipped cream and chocolate shavings', meat: false, position: TOP },
    'corn-chaat': { alt: 'sweet corn chaat with tomato, onion and lime', meat: false },
    'dalchini-adrak': { alt: 'cinnamon and ginger milk tea in a patterned cup', meat: false },
    'egg-wrap': { alt: 'two egg rolls with onion and green chutney', meat: true },
    'elaichi-chai': { alt: 'cardamom milk tea in a stoneware cup with cardamom pods', meat: false },
    'extra-strong-cold-coffee': { alt: 'dark iced coffee in a short glass among coffee beans', meat: false },
    'green-tea': { alt: 'green tea in white cups with fresh tea leaves', meat: false },
    'green-tea-with-lemon-honey': { alt: 'green tea with a lemon slice in a glass cup and a honey dipper', meat: false },
    'gur-elaichi': { alt: 'jaggery and cardamom milk tea in a clay-coloured mug', meat: false },
    'haldi-chai': { alt: 'golden turmeric milk tea with turmeric root and cinnamon', meat: false },
    'hot-and-sour-soup': { alt: 'a bowl of hot and sour soup with mushroom and vegetables', meat: false },
    'jasmine-green-tea': { alt: 'jasmine green tea blooming in a glass cup', meat: false },
    'kali-mirch-chai': { alt: 'black pepper milk tea in a cutting-chai glass', meat: false },
    'kulhad-double-flavour': { alt: 'two clay kulhads of spiced tea on a tray with biscuits', meat: false },
    'kulhad-tea': { alt: 'milk tea in two clay kulhads with biscuits', meat: false },
    'masala-oats': { alt: 'savoury masala oats with peas, carrot and tomato', meat: false },
    'mini-kulhad': { alt: 'a small clay kulhad of milk tea with a biscuit', meat: false },
    'mix-sauce-pasta': { alt: 'penne in a mixed red and white sauce with olives and peppers', meat: false },
    'paneer-sandwich': { alt: 'a grilled paneer sandwich with green chutney', meat: false },
    'paneer-twister': { alt: 'a grilled sandwich of spiced paneer, onion and creamy sauce', meat: false },
    'paneer-wrap': { alt: 'a wrap of spiced paneer and vegetables cut in half', meat: false },
    'peanut-butter-sandwich': { alt: 'a toasted peanut butter sandwich', meat: false },
    'peri-peri-fries': { alt: 'French fries dusted with peri peri spice and a dip', meat: false },
    'pink-pasta': { alt: 'penne in a creamy pink sauce with basil', meat: false },
    'plain-maggi': { alt: 'plain masala instant noodles lifted on a fork', meat: false },
    'punjabi-pasta': { alt: 'penne in a spiced Punjabi masala with capsicum, corn and cheese', meat: false },
    'saunf-elaichi': { alt: 'fennel and cardamom milk tea in a small glass', meat: false },
    'sweet-corn-soup': { alt: 'sweet corn soup with vegetables in a white bowl', meat: false },
    'tandoori-chicken-wrap': { alt: 'a tandoori chicken wrap in foil with green chutney', meat: true },
    'tandoori-maggi': { alt: 'instant noodles in a tandoori sauce with peppers and onion', meat: false },
    'tandoori-paneer-sandwich': { alt: 'a grilled sandwich filled with tandoori paneer', meat: false },
    'tandoori-sandwich': { alt: 'a grilled tandoori vegetable sandwich', meat: false },
    'tandoori-sauce-pasta': { alt: 'penne in a tandoori sauce with paneer and capsicum', meat: false },
    'tandoori-veg-wrap': { alt: 'a wrap of tandoori vegetables cut in half', meat: false },
    'thick-tomato-soup': { alt: 'thick tomato soup with croutons and basil', meat: false },
    'tomato-cheese-sandwich': { alt: 'toasted tomato and melted cheese sandwiches', meat: false },
    'tulsi-chai': { alt: 'holy basil milk tea in a cream cup with fresh tulsi', meat: false },
    'veg-corn-pasta': { alt: 'penne in a white sauce with corn, broccoli and peppers', meat: false },
    'veg-corn-wrap': { alt: 'a grilled wrap of sweet corn and vegetables cut in half', meat: false },
    'veg-fingers-5-pcs': { alt: 'five crumbed vegetable fingers with two dips', meat: false },
    'veg-maggi': { alt: 'masala instant noodles with peas, carrot and corn', meat: false },
    'veg-nuggets-5-pcs': { alt: 'five crumbed vegetable nuggets with two dips', meat: false },
    'veg-oats': { alt: 'creamy oats with peas, corn and carrot', meat: false },
    'veg-pasta-white-red': { alt: 'penne in red and white sauces with vegetables', meat: false },
    'veg-sandwich': { alt: 'a vegetable sandwich on white bread with green chutney', meat: false },
    'veg-wrap': { alt: 'a fresh vegetable wrap cut in half', meat: false },
  },
  tulips: {
    'batata-vada-sandwich': { alt: 'a toasted sandwich of spiced potato, onion and sev', meat: false },
    'blue-lagoon-slush': { alt: 'an icy blue lagoon slush with lemon and a cherry', meat: false, position: TOP },
    'blueberry-lassi': { alt: 'a purple blueberry lassi topped with blueberries', meat: false, position: TOP },
    'cheese-salad-sandwich': { alt: 'a cheese, tomato and cucumber salad sandwich', meat: false },
    'chicken-afghani-spread-sandwich': { alt: 'a toasted sandwich of chicken in a creamy Afghani spread', meat: true },
    'chicken-ham-n-cheese-sandwich': { alt: 'a grilled chicken ham and cheese sandwich', meat: true },
    'chicken-keema-rice-bowl': { alt: 'chicken keema with rice and a boiled egg in a bowl', meat: true },
    'chicken-salami-salad-hot-dog': { alt: 'a hot dog bun with chicken salami and salad', meat: true },
    'chicken-seekh-kebab-hot-dog': { alt: 'a hot dog bun with a chicken seekh kebab and chutney', meat: true },
    'chilly-paneer-hot-dog': { alt: 'a hot dog bun filled with chilli paneer and capsicum', meat: false },
    'choco-vanilla-softy': { alt: 'a chocolate and vanilla soft serve in a waffle bowl', meat: false, position: TOP },
    'chocolate-softy': { alt: 'a chocolate soft serve in a waffle cone', meat: false, position: TOP },
    'chocolate-sundae': { alt: 'a chocolate sundae with whipped cream and nuts', meat: false, position: TOP },
    'cold-coffee': { alt: 'cold coffee with chocolate sauce in a tall glass', meat: false, position: TOP },
    'hazelnut-coffee': { alt: 'iced hazelnut coffee topped with chopped hazelnuts', meat: false, position: TOP },
    'lemon-ice-tea': { alt: 'lemon iced tea with lemon slices and mint', meat: false, position: TOP },
    'mango-sundae': { alt: 'a mango sundae with whipped cream and mango cubes', meat: false, position: TOP },
    'mojito-green-slush': { alt: 'a green mint and lime slush in a glass', meat: false },
    'nimbupani-masala': { alt: 'masala lemonade with a spiced rim, lime and mint', meat: false, position: TOP },
    'pasta-bun-hot-dog': { alt: 'a hot dog bun filled with cheesy pasta', meat: false },
    'peach-ice-tea': { alt: 'peach iced tea with peach slices', meat: false, position: TOP },
    'rajma-masala-rice-bowl': { alt: 'rajma, a red kidney bean curry, with rice', meat: false },
    'strawberry-sundae': { alt: 'a strawberry sundae with whipped cream', meat: false, position: TOP },
    'vanilla-softy': { alt: 'a vanilla soft serve in a waffle cone', meat: false, position: TOP },
  },
};
export const MENU_WIDTHS = [320, 640, 1200];

/* Photos uploaded before the owner's own pictures arrived, which those
   pictures replace: the Blue Lagoon Slush stock cut-out. Any other upload,
   including a new one for the same dish, still wins over everything here. */
export const REPLACED_UPLOADS = new Set(['de4e6a2f-9327-41d5-93af-76c3015c30b4']);

/* Stock photos, only for a dish the owner has not supplied a picture of. */
export const DISH_PHOTOS = {
  'cold-coffee': { alt: 'cold coffee topped with froth in a tall glass', meat: false },
  'masala-chai': { alt: 'milky masala chai in a stoneware cup', meat: false },
  'green-tea': { alt: 'green tea in white cups', meat: false },
  'pasta-chicken': { alt: 'penne with chicken in a creamy sauce', meat: true },
  'pasta-red': { alt: 'penne in a red tomato sauce', meat: false },
  'wrap-veg': { alt: 'a vegetable wrap on a plate', meat: false },
  'noodles-masala': { alt: 'masala instant noodles', meat: false },
  'sandwich-chicken': { alt: 'a chicken sandwich', meat: true },
  'sandwich-veg': { alt: 'a vegetable sandwich on white bread', meat: false },
  'fries': { alt: 'a plate of French fries', meat: false },
  'hotdog': { alt: 'a hot dog on a plate', meat: true },
  'wrap-chicken-tandoori': { alt: 'a chicken tikka kathi roll wrapped in foil', meat: true },
  'noodles-chicken': { alt: 'curry instant noodles with chicken', meat: true },
  'hotdog-veg': { alt: 'a vegetarian hot dog', meat: false },
};

/* A dish added later that is not listed above still gets a stock photo when its
   name says plainly what it is: [pattern, vegetarian photo, meat photo].
   A dish whose name has meat in it gets the meat photo or none, and every
   other dish only ever gets a vegetarian one. Anything less certain keeps
   the monogram: a wrong picture is worse than none. */
const MEAT = /\b(chicken|egg|keema|mutton|fish|ham|salami|prawn|seekh)\b/;
const BY_WORD = [
  [/\b(wrap|roll)\b/, 'wrap-veg', 'wrap-chicken-tandoori'],
  [/\bsandwich\b/, 'sandwich-veg', 'sandwich-chicken'],
  [/\bpasta\b/, 'pasta-red', 'pasta-chicken'],
  [/\b(maggi|noodles?)\b/, 'noodles-masala', 'noodles-chicken'],
  [/\bhot dog\b/, 'hotdog-veg', 'hotdog'],
  [/\bfries\b/, 'fries', null],
  [/\b(cold|iced) coffee\b/, 'cold-coffee', null],
  [/\bgreen tea\b/, 'green-tea', null],
  [/\b(chai|kulhad)\b/, 'masala-chai', null],
];

export function dishPhotoKey(name) {
  const n = norm(name);
  if (!n) return null;
  const hit = BY_WORD.find(([re]) => re.test(n));
  if (!hit) return null;
  return (MEAT.test(n) ? hit[2] : hit[1]) || null;
}

/* Which café's picture a dish shows: { cafe, key }, or null. `cafe` is the
   café's slug or its name. Without one, a dish only one café sells is still
   certain; a name both sell is not, so it gets neither café's picture. */
const slugOf = (s) => norm(s).replace(/ /g, '-');
export function menuPhotoKey(name, cafe) {
  const key = slugOf(name);
  const cafes = cafe ? [slugOf(cafe)] : Object.keys(MENU_PHOTOS);
  const found = cafes.filter((c) => Object.hasOwn(MENU_PHOTOS, c) && Object.hasOwn(MENU_PHOTOS[c], key));
  return found.length === 1 ? { cafe: found[0], key } : null;
}

/* { key, src, thumb, alt } for a dish, or null; the owner's pictures also
   carry `srcset` (so a phone never downloads the large file) and `position`. */
export function dishPhoto(name, cafe) {
  const own = menuPhotoKey(name, cafe);
  if (own) {
    const p = MENU_PHOTOS[own.cafe][own.key];
    const file = (w) => asset(`menu/${own.cafe}/${own.key}-${w}.webp`);
    return { key: `${own.cafe}/${own.key}`, src: file(640), thumb: file(320), alt: p.alt, position: p.position || null,
             preview: `data:image/webp;base64,${PREVIEWS[own.cafe][own.key]}`,
             srcset: MENU_WIDTHS.map((w) => `${file(w)} ${w}w`).join(', ') };
  }
  const key = dishPhotoKey(name);
  if (!key || !DISH_PHOTOS[key]) return null;
  const src = asset(`dishes/${key}.webp`);
  return { key, src, thumb: src, alt: DISH_PHOTOS[key].alt };
}

/* photo key -> { title, creator, license, url }: the source and licence
   of each dish photo, kept as the record (not displayed on the site). */
export const DISH_CREDITS = {
  'cold-coffee': { title: 'Ice coffee', creator: 'Krabiman', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/40220273@N05/3723734332' },
  'masala-chai': { title: 'Masala Chai tea from Samovar', creator: 'karaemurphy', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/21222022@N03/4700888947' },
  'green-tea': { title: 'Free hot green tea cup', creator: 'rawpixel', license: 'cc0', version: '1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', url: 'https://www.rawpixel.com/image/5915419/image-public-domain-leaf-green' },
  'pasta-corn': { title: 'corn pasta', creator: 'stu_spivack', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/35034346243@N01/3798907551' },
  'pasta-chicken': { title: 'Chicken pasta with mango chutney', creator: 'hildgrim', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/22870477@N04/4166323334' },
  'pasta-red': { title: 'Penne all\'arrabbiata', creator: 'markhillary', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/56087830@N00/30055605121' },
  'wrap-veg': { title: 'Veggie Wrap with Eggplant Dip', creator: 'Vegan Feast Catering', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/25128194@N02/3309868881' },
  'noodles-masala': { title: 'Hostel staple food', creator: 'Devika_smile', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/75531279@N05/8409609300' },
  'sandwich-grilled-cheese': { title: 'Grilled cheese sandwich with sweet potato puree on a wood table next to a personalized lunch bag', creator: 'PersonalCreations.com', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/127294011@N07/16038437228' },
  'sandwich-chicken': { title: 'buffalo chicken sandwich', creator: 'ginnerobot', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/78011127@N00/2865868577' },
  'sandwich-veg': { title: 'holiday saturday brunch / cheese and vegetable sandwich', creator: '[puamelia]', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/26226522@N08/2973296243' },
  'fries': { title: 'Chips / French Fries / Frites / Pommes / Sglodion / Patatas Fritas', creator: 'Richard Allaway', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/16287002@N00/7433812616' },
  'hotdog': { title: 'Hot Dog with Fries', creator: 'TheCulinaryGeek', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/72949902@N00/5076896494' },
  'wrap-chicken-tandoori': { title: 'Chicken Tikka Masala Kati Roll from Kasa Indian Truck at Off the Grid:Upper Haight', creator: 'Gary Soup', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/87117631@N00/5938662189' },
  'noodles-chicken': { title: 'Maggi Noodles Perencah Kari (Curry Flavour) with Chicken', creator: 'inazakira', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/47573122@N05/5061638790' },
  'sandwich-veg-grilled': { title: 'Vegetable sandwich at That Deli! in Lake Mary, FL', creator: 'sylvar', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/44124401501@N01/8483492667' },
  'fries-cheese': { title: 'Cheese Fries', creator: 'CarbonNYC [in SF!]', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/15923063@N00/478864756' },
  'wrap-paneer': { title: 'Falafel wrap', creator: 'SaucyGlo', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/67238971@N04/6299900803' },
  'hotdog-veg': { title: 'Veggie Hot Dog in Vancouver', creator: 'Geoff Peters 604', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/54359128@N00/5201229576' },
};
