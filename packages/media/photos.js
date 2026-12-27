/* ==========================================================================
   ECHO ECHO — CAFÉ AND DISH PHOTOGRAPHS

   Two different kinds of picture, kept apart on purpose:

   * CAFÉ photos are the owner's own photographs of each kiosk, taken on
     campus on 16 Sep 2026 (the GPS Map Camera originals stay out of Git).
     tools/cafe-photos.py crops them: the camera's map/address overlay and
     every bystander's face are cut out, nothing is redrawn, and EXIF (with
     the GPS position) is not carried over.

   * DISH photos are openly licensed stock pictures matched to the dish's
     NAME. They are not pictures of the café's own food; DISH_CREDITS records
     each one's source, creator and licence (the site does not display it,
     at the owner's direction, 26 Oct 2026). A photo the counter uploads for
     a dish (menu_item.photo_asset) is the real thing and always wins.

   Lookups are pure functions of the slug or the dish name: the same dish
   gets the same photo on every load, and nothing here is written anywhere.
   In a browser, photos come from /media/, which the build publishes outside the
   content-hashed folder: a deploy retires the previous /_v/<build>/, so a page
   opened before a deploy asked for photos that now answered 404, and each one
   fell back to the café monogram or an empty tile. Elsewhere (Node, the tests)
   URLs resolve against this module, so they work in the source tree too.
   ========================================================================== */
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
  ['sandwich-grilled-cheese', 'Cheese Garlic Sandwich', '50% 60%'],
  ['fries-cheese', 'Cheese Fries', '50% 55%'],
  ['pasta-corn', 'Cheese Corn Pasta', '50% 55%'],
  ['wrap-paneer', 'Paneer Wrap', '50% 55%'],
  ['sandwich-veg-grilled', 'Veg Grilled Sandwich', '50% 50%'],
  ['fries', 'Classic Fries', '50% 50%'],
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
  return HERO.map(([key, name, position]) => ({
    key, name, position, alt: DISH_PHOTOS[key]?.alt || name,
    src: asset(`hero/${key}-1024.webp`),
    srcset: `${asset(`hero/${key}-480.webp`)} 480w, ${asset(`hero/${key}-1024.webp`)} 1024w`,
    thumb: asset(`hero/${key}-480.webp`),
  }));
}

/* ---------- dishes -------------------------------------------------------- */
const norm = (s) => String(s || '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();

/* photo key -> what it shows (the alt text), and whether the source photo
   has meat in it: a vegetarian dish is never mapped to one that does. */
export const DISH_PHOTOS = {
  'cold-coffee': { alt: 'cold coffee topped with froth in a tall glass', meat: false },
  'cold-mocha': { alt: 'chocolatey iced mocha in a tall glass with a straw', meat: false },
  'iced-latte': { alt: 'iced coffee with milk in a glass', meat: false },
  'iced-latte-2': { alt: 'iced milk coffee in a tall glass', meat: false },
  'masala-chai': { alt: 'milky masala chai in a stoneware cup', meat: false },
  'chai-spices': { alt: 'a cup of ginger and cardamom milk tea with whole spices', meat: false },
  'turmeric-tea': { alt: 'a cup of turmeric milk tea dusted with spice', meat: false },
  'cutting-chai': { alt: 'a small glass of cutting chai', meat: false },
  'kulhad-chai': { alt: 'chai in clay cups with biscuits', meat: false },
  'chai-cookies': { alt: 'a cup of milky tea with cookies', meat: false },
  'chai-cup': { alt: 'a cup of milky tea on a saucer', meat: false },
  'chai-pot': { alt: 'spiced milk tea being ladled from the pot', meat: false },
  'chai-mug': { alt: 'milky tea in a patterned cup', meat: false },
  'black-tea': { alt: 'black tea in a white cup and saucer', meat: false },
  'lemon-tea': { alt: 'golden tea in a glass cup', meat: false },
  'chamomile-tea': { alt: 'pale chamomile tea in a white cup', meat: false },
  'green-tea': { alt: 'green tea in white cups', meat: false },
  'green-tea-lemon': { alt: 'tea with a slice of lemon in a glass', meat: false },
  'jasmine-tea': { alt: 'a jasmine flower tea blooming in a glass', meat: false },
  'pasta-corn': { alt: 'creamy pasta with sweet corn', meat: false },
  'pasta-chicken': { alt: 'penne with chicken in a creamy sauce', meat: true },
  'pasta-chicken-spicy': { alt: 'spiced pasta with chicken and vegetables', meat: true },
  'pasta-red': { alt: 'penne in a red tomato sauce', meat: false },
  'pasta-arrabbiata': { alt: 'penne in a spicy tomato sauce', meat: false },
  'wrap-chicken': { alt: 'a chicken wrap cut in half', meat: true },
  'wrap-veg': { alt: 'a vegetable wrap on a plate', meat: false },
  'noodles-masala': { alt: 'masala instant noodles', meat: false },
  'sandwich-grilled-cheese': { alt: 'a toasted cheese sandwich', meat: false },
  'sandwich-chicken': { alt: 'a chicken sandwich', meat: true },
  'sandwich-chicken-sub': { alt: 'a chicken sandwich with greens', meat: true },
  'sandwich-ham-cheese': { alt: 'a toasted ham and cheese sandwich', meat: true },
  'sandwich-paneer': { alt: 'a grilled paneer and vegetable sandwich', meat: false },
  'sandwich-grilled': { alt: 'a toasted sandwich with a spiced filling', meat: false },
  'sandwich-bombay': { alt: 'an Indian-style toasted sandwich topped with sev', meat: false },
  'sandwich-pb': { alt: 'a peanut butter sandwich', meat: false },
  'sandwich-veg': { alt: 'a vegetable sandwich on white bread', meat: false },
  'soup-tomato': { alt: 'a bowl of tomato soup', meat: false },
  'fries': { alt: 'a plate of French fries', meat: false },
  'fries-peri': { alt: 'seasoned fries', meat: false },
  'iced-tea-lemon': { alt: 'lemon iced tea with straws', meat: false },
  'iced-tea-peach': { alt: 'iced tea over ice', meat: false },
  'softy-swirl': { alt: 'chocolate and vanilla soft serve in a cup', meat: false },
  'softy-vanilla': { alt: 'vanilla soft serve in a cone', meat: false },
  'sundae-chocolate': { alt: 'a chocolate sundae', meat: false },
  'sundae-mango': { alt: 'a mango sundae', meat: false },
  'sundae-strawberry': { alt: 'a strawberry sundae in a glass', meat: false },
  'mojito': { alt: 'a mint and lime mojito', meat: false },
  'hotdog': { alt: 'a hot dog on a plate', meat: true },
  'hotdog-saucy': { alt: 'a hot dog with sauce and peppers', meat: true },
  'keema-rice': { alt: 'minced keema with rice', meat: true },
  'wrap-chicken-tandoori': { alt: 'a chicken tikka kathi roll wrapped in foil', meat: true },
  'wrap-veg-wholewheat': { alt: 'a whole wheat vegetable wrap with sprouts and greens', meat: false },
  'wrap-veg-greens': { alt: 'a vegetable wrap', meat: false },
  'noodles-chicken': { alt: 'curry instant noodles with chicken', meat: true },
  'noodles-veg': { alt: 'spicy vegetarian noodles', meat: false },
  'noodles-spicy': { alt: 'spicy vegetarian noodles with lime', meat: false },
  'pasta-chicken-cajun': { alt: 'penne with grilled chicken and peppers', meat: true },
  'pasta-rose': { alt: 'penne in a tomato sauce with basil', meat: false },
  'sandwich-veg-grilled': { alt: 'a grilled vegetable sandwich', meat: false },
  'sandwich-veg-cheese': { alt: 'a cheese and vegetable sandwich', meat: false },
  'sandwich-tomato-cheese': { alt: 'stacked tomato and cheese sandwiches', meat: false },
  'nuggets-chicken': { alt: 'chicken nuggets', meat: true },
  'fries-cheese': { alt: 'fries with melted cheese', meat: false },
  'wrap-paneer': { alt: 'a vegetarian wrap cut in half', meat: false },
  'wrap-egg': { alt: 'egg parathas topped with ketchup at a Kolkata roll stall', meat: true },
  'pasta-gnocchi': { alt: 'gnocchi in tomato sauce with melted mozzarella and basil', meat: false },
  'corn-bun': { alt: 'a bun filled with corn', meat: false },
  'veg-croquettes': { alt: 'golden vegetable croquettes', meat: false },
  'tofu-croquettes': { alt: 'vegetable croquettes on salad', meat: false },
  'blueberry-lassi': { alt: 'a blueberry smoothie with fresh blueberries', meat: false },
  'nimbu-pani': { alt: 'lemonade with a slice of lemon', meat: false },
  'softy-chocolate': { alt: 'a chocolate ice cream cone', meat: false },
  'slush-blue': { alt: 'blue and green slushies in cups', meat: false },
  'rajma-chawal': { alt: 'rajma, a red kidney bean curry, with rice', meat: false },
  'hotdog-veg': { alt: 'a vegetarian hot dog', meat: false },
  'hotdog-veg-cheese': { alt: 'a vegetarian hot dog topped with cheese', meat: false },
  'corn-chaat': { alt: 'sweet corn tossed with peppers', meat: false },
  'soup-hot-sour': { alt: 'a spicy and sour vegetable soup', meat: false },
  'soup-sweetcorn': { alt: 'a bowl of corn soup', meat: false },
  'oats-porridge': { alt: 'a bowl of savoury porridge with greens', meat: false },
};

/* Every dish on the live menus (both cafés, read 2026-10-25), by name. */
const BY_NAME = {
  'adrak chai': 'chai-spices',
  'adrak elaichi': 'chai-cookies',
  'adrak tulsi': 'chai-cup',
  'american corn sandwich': 'corn-bun',
  'batata vada sandwich': 'sandwich-bombay',
  'black darjeeling': 'black-tea',
  'black darjeeling with lemon honey': 'lemon-tea',
  'blue lagoon slush': 'slush-blue',
  'blueberry lassi': 'blueberry-lassi',
  'chai garam special': 'chai-pot',
  'chamomile': 'chamomile-tea',
  'cheese corn pasta': 'pasta-corn',
  'cheese fries': 'fries-cheese',
  'cheese garlic sandwich': 'sandwich-grilled-cheese',
  'cheese salad sandwich': 'sandwich-veg-cheese',
  'chicken afghani spread sandwich': 'sandwich-chicken-sub',
  'chicken ham n cheese sandwich': 'sandwich-ham-cheese',
  'chicken keema rice bowl': 'keema-rice',
  'chicken maggi': 'noodles-chicken',
  'chicken mix pasta': 'pasta-chicken-cajun',
  'chicken nuggets 5 pcs': 'nuggets-chicken',
  'chicken pasta': 'pasta-chicken',
  'chicken salami salad hot dog': 'hotdog',
  'chicken sandwich': 'sandwich-chicken',
  'chicken seekh kebab hot dog': 'hotdog-saucy',
  'chicken tandoori pasta': 'pasta-chicken-spicy',
  'chicken wrap': 'wrap-chicken',
  'chilli garlic maggi': 'noodles-spicy',
  'chilly paneer hot dog': 'hotdog-veg',
  'choco vanilla softy': 'softy-swirl',
  'chocolate softy': 'softy-chocolate',
  'chocolate sundae': 'sundae-chocolate',
  'classic fries': 'fries',
  'cold coffee': 'cold-coffee',
  'cold mocha coffee': 'cold-mocha',
  'corn chaat': 'corn-chaat',
  'dalchini adrak': 'chai-mug',
  'egg wrap': 'wrap-egg',
  'elaichi chai': 'masala-chai',
  'extra strong cold coffee': 'iced-latte',
  'green tea': 'green-tea',
  'green tea with lemon honey': 'green-tea-lemon',
  'gur elaichi': 'masala-chai',
  'haldi chai': 'turmeric-tea',
  'hazelnut coffee': 'iced-latte-2',
  'hot and sour soup': 'soup-hot-sour',
  'jasmine green tea': 'jasmine-tea',
  'kali mirch chai': 'cutting-chai',
  'kulhad double flavour': 'kulhad-chai',
  'kulhad tea': 'kulhad-chai',
  'lemon ice tea': 'iced-tea-lemon',
  'mango sundae': 'sundae-mango',
  'masala oats': 'oats-porridge',
  'mini kulhad': 'kulhad-chai',
  'mix sauce pasta': 'pasta-gnocchi',
  'mojito green slush': 'mojito',
  'nimbupani masala': 'nimbu-pani',
  'paneer sandwich': 'sandwich-paneer',
  'paneer twister': 'sandwich-grilled',
  'paneer wrap': 'wrap-paneer',
  'pasta bun hot dog': 'hotdog-veg-cheese',
  'peach ice tea': 'iced-tea-peach',
  'peanut butter sandwich': 'sandwich-pb',
  'peri peri fries': 'fries-peri',
  'pink pasta': 'pasta-rose',
  'plain maggi': 'noodles-masala',
  'punjabi pasta': 'pasta-red',
  'rajma masala rice bowl': 'rajma-chawal',
  'saunf elaichi': 'cutting-chai',
  'strawberry sundae': 'sundae-strawberry',
  'sweet corn soup': 'soup-sweetcorn',
  'tandoori chicken wrap': 'wrap-chicken-tandoori',
  'tandoori maggi': 'noodles-spicy',
  'tandoori paneer sandwich': 'sandwich-paneer',
  'tandoori sandwich': 'sandwich-veg-grilled',
  'tandoori sauce pasta': 'pasta-arrabbiata',
  'tandoori veg wrap': 'wrap-veg-wholewheat',
  'thick tomato soup': 'soup-tomato',
  'tomato cheese sandwich': 'sandwich-tomato-cheese',
  'tulsi chai': 'chai-cup',
  'vanilla softy': 'softy-vanilla',
  'veg corn pasta': 'pasta-corn',
  'veg corn wrap': 'wrap-veg-greens',
  'veg fingers 5 pcs': 'veg-croquettes',
  'veg maggi': 'noodles-veg',
  'veg nuggets 5 pcs': 'tofu-croquettes',
  'veg oats': 'oats-porridge',
  'veg pasta white red': 'pasta-red',
  'veg sandwich': 'sandwich-veg',
  'veg wrap': 'wrap-veg',
};

/* A dish added later that is not listed above still gets a photo when its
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
  if (BY_NAME[n]) return BY_NAME[n];
  const hit = BY_WORD.find(([re]) => re.test(n));
  if (!hit) return null;
  return (MEAT.test(n) ? hit[2] : hit[1]) || null;
}

/* { src, alt, key } for a dish name, or null. */
export function dishPhoto(name) {
  const key = dishPhotoKey(name);
  if (!key || !DISH_PHOTOS[key]) return null;
  return { key, src: asset(`dishes/${key}.webp`), alt: DISH_PHOTOS[key].alt };
}

/* photo key -> { title, creator, license, url }: the source and licence
   of each dish photo, kept as the record (not displayed on the site). */
export const DISH_CREDITS = {
  'cold-coffee': { title: 'Ice coffee', creator: 'Krabiman', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/40220273@N05/3723734332' },
  'cold-mocha': { title: 'iced mocha', creator: '>littleyiye<', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/9438227@N06/4434506851' },
  'iced-latte': { title: 'Iced Coffee - Chocolate Buddha', creator: 'avlxyz', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/10559879@N00/3128040082' },
  'iced-latte-2': { title: 'Iced Coffee - Healesville Harvest AUD4.50', creator: 'avlxyz', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/10559879@N00/2166920105' },
  'masala-chai': { title: 'Masala Chai tea from Samovar', creator: 'karaemurphy', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/21222022@N03/4700888947' },
  'chai-spices': { title: 'Ginger-Cardamom Tea', creator: 'easycooking', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/63585301@N08/8704716012' },
  'turmeric-tea': { title: 'Turmeric Latte', creator: 'ella.o', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/155807330@N05/43134398655' },
  'cutting-chai': { title: 'Of fallen flowers, cutting chai, and the thirst for water.', creator: 'Unlisted Sightings', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/8804814@N08/5738737612' },
  'kulhad-chai': { title: 'Cutting chai, Kullad and biskut', creator: 'h0lydevil', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/45516485@N00/5375408057' },
  'chai-cookies': { title: 'Chai Spiced Sugar Cookies', creator: 'thelazydba', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/71832042@N00/11436663785' },
  'chai-cup': { title: 'Two tone breakfast', creator: 'JuliaC2006', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/81269484@N00/54158919323' },
  'chai-pot': { title: 'Ning\'s Masala Chai poured by Meng Hui - close-up', creator: 'avlxyz', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/10559879@N00/4906822909' },
  'chai-mug': { title: 'Masala Chai @ Indian Garden, Chicago', creator: 'Marit & Toomas Hinnosaar', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/27519540@N04/8220602305' },
  'black-tea': { title: 'Jack Sprat tea', creator: 'moonlightbulb', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/24532534@N02/4036551568' },
  'lemon-tea': { title: 'White Tea', creator: 'Forban300', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/64277901@N08/5872068364' },
  'chamomile-tea': { title: 'Chamomile Tea', creator: 'psd', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/45581782@N00/8237797' },
  'green-tea': { title: 'Free hot green tea cup', creator: 'rawpixel', license: 'cc0', version: '1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', url: 'https://www.rawpixel.com/image/5915419/image-public-domain-leaf-green' },
  'green-tea-lemon': { title: 'Mint Tea', creator: 'basheertome', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/10019047@N05/10183302616' },
  'jasmine-tea': { title: 'Jasmine tea in a glass', creator: 'Ruth and Dave', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/95142644@N00/8658148091' },
  'pasta-corn': { title: 'corn pasta', creator: 'stu_spivack', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/35034346243@N01/3798907551' },
  'pasta-chicken': { title: 'Chicken pasta with mango chutney', creator: 'hildgrim', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/22870477@N04/4166323334' },
  'pasta-chicken-spicy': { title: 'Spicy Chicken Chipotle Pasta', creator: 'vagueonthehow', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/22017657@N05/14858341422' },
  'pasta-red': { title: 'Penne all\'arrabbiata', creator: 'markhillary', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/56087830@N00/30055605121' },
  'pasta-arrabbiata': { title: 'Penne all\'arrabbiata', creator: 'markhillary', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/56087830@N00/9791369713' },
  'wrap-chicken': { title: 'chicken wrap', creator: 'stu_spivack', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/35034346243@N01/170634165' },
  'wrap-veg': { title: 'Veggie Wrap with Eggplant Dip', creator: 'Vegan Feast Catering', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/25128194@N02/3309868881' },
  'noodles-masala': { title: 'Hostel staple food', creator: 'Devika_smile', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/75531279@N05/8409609300' },
  'sandwich-grilled-cheese': { title: 'Grilled cheese sandwich with sweet potato puree on a wood table next to a personalized lunch bag', creator: 'PersonalCreations.com', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/127294011@N07/16038437228' },
  'sandwich-chicken': { title: 'buffalo chicken sandwich', creator: 'ginnerobot', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/78011127@N00/2865868577' },
  'sandwich-chicken-sub': { title: 'chicken sandwich', creator: 'stu_spivack', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/35034346243@N01/8712425260' },
  'sandwich-ham-cheese': { title: 'Ham and cheese sandwich', creator: 'Leonid Mamchenkov', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/37165469@N00/16622360570' },
  'sandwich-paneer': { title: 'Grilled Veggie Tofu Paneer Sandwich with Mango Chutney Number 2', creator: 'Vegan Feast Catering', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/25128194@N02/4918261643' },
  'sandwich-grilled': { title: 'Day 246: Vegetarian Shooter Sandwich', creator: 'SodanieChea', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/41942551@N02/8045308361' },
  'sandwich-bombay': { title: 'Indian Vegetable Grill Sandwich', creator: 'MyStockPhotos', license: 'cc0', version: '1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', url: 'https://www.flickr.com/photos/136375272@N05/33388821968' },
  'sandwich-pb': { title: 'Peanut Butter Sandwiches', creator: 'yaybiscuits123', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/33755808@N08/3547611451' },
  'sandwich-veg': { title: 'holiday saturday brunch / cheese and vegetable sandwich', creator: '[puamelia]', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/26226522@N08/2973296243' },
  'soup-tomato': { title: 'tomato soup', creator: 'stu_spivack', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/35034346243@N01/2235570691' },
  'fries': { title: 'Chips / French Fries / Frites / Pommes / Sglodion / Patatas Fritas', creator: 'Richard Allaway', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/16287002@N00/7433812616' },
  'fries-peri': { title: 'Oven roasted french fries', creator: 'Gudlyf', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/80093862@N00/3862654181' },
  'iced-tea-lemon': { title: 'Lemon Ice Tea', creator: 'Earls37a', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/36319610@N04/5969421728' },
  'iced-tea-peach': { title: 'Peach iced tea with lime', creator: 'Marinate Me Baby', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/93586105@N07/9294638713' },
  'softy-swirl': { title: 'soft serve', creator: 'stu_spivack', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/35034346243@N01/9457599021' },
  'softy-vanilla': { title: 'Free vanilla soft serve cone', creator: 'rawpixel', license: 'cc0', version: '1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', url: 'https://www.rawpixel.com/image/5907246/photo-image-public-domain-summer-food' },
  'sundae-chocolate': { title: 'Chocolate Sundae', creator: 'TheCulinaryGeek', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/72949902@N00/5076304491' },
  'sundae-mango': { title: 'IMG_5191', creator: 'xuhulk', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/86353974@N00/5251537399' },
  'sundae-strawberry': { title: 'Strawberry sundaes with chocolate caramel sauce!', creator: 'cbb4104', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/68552389@N00/5717108648' },
  'mojito': { title: 'A closeup shot of virgin mojito. It contains lemon, mint, ice and soda.', creator: 'KafleG', license: 'cc0', version: '1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', url: 'https://wordpress.org/photos/photo/309651c2cf/' },
  'hotdog': { title: 'Hot Dog with Fries', creator: 'TheCulinaryGeek', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/72949902@N00/5076896494' },
  'hotdog-saucy': { title: 'Mmm... Home made hot dog buns', creator: 'jeffreyw', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/7927684@N03/5509285701' },
  'keema-rice': { title: 'Keema', creator: 'mdid', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/58246614@N00/3278866512' },
  'wrap-chicken-tandoori': { title: 'Chicken Tikka Masala Kati Roll from Kasa Indian Truck at Off the Grid:Upper Haight', creator: 'Gary Soup', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/87117631@N00/5938662189' },
  'wrap-veg-wholewheat': { title: 'Whole Wheat Veggie Wrap! Red Amaranth, Pea Shoots, Bean Sprouts, Cilantro, Tomatoes, Onion & Garlic...', creator: 'sthane', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/32748795@N00/19739274558' },
  'wrap-veg-greens': { title: 'Veggie Wrap', creator: '@joefoodie', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/98178986@N00/4756144239' },
  'noodles-chicken': { title: 'Maggi Noodles Perencah Kari (Curry Flavour) with Chicken', creator: 'inazakira', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/47573122@N05/5061638790' },
  'noodles-veg': { title: 'Pad Thai Vegetarian - Spicy Noodle', creator: 'avlxyz', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/10559879@N00/2366413316' },
  'noodles-spicy': { title: 'Pad Thai Vegetarian - Spicy Noodle', creator: 'avlxyz', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/10559879@N00/2387448684' },
  'pasta-chicken-cajun': { title: 'Penne Cajun Chicken Grilled chicken, red and yellow pepper, sun-dried tomato, cream and cajun spice.', creator: 'debbietingzon', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/32031278@N03/14727338352' },
  'pasta-rose': { title: 'Penne arrabbiata (vegan)', creator: 'LoopZilla', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/24987280@N00/26431343563' },
  'sandwich-veg-grilled': { title: 'Vegetable sandwich at That Deli! in Lake Mary, FL', creator: 'sylvar', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/44124401501@N01/8483492667' },
  'sandwich-veg-cheese': { title: 'holiday saturday brunch / cheese and vegetable sandwich', creator: '[puamelia]', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/26226522@N08/2973296453' },
  'sandwich-tomato-cheese': { title: 'Tomato Cheese Sandwich Display', creator: 'Tracy Hunter', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/11121785@N00/3683834565' },
  'nuggets-chicken': { title: 'Mmm... chicken nuggets', creator: 'jeffreyw', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/7927684@N03/5723474825' },
  'fries-cheese': { title: 'Cheese Fries', creator: 'CarbonNYC [in SF!]', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/15923063@N00/478864756' },
  'wrap-paneer': { title: 'Falafel wrap', creator: 'SaucyGlo', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/67238971@N04/6299900803' },
  'wrap-egg': { title: 'Egg Roll 1414', creator: 'Biswarup Ganguly', license: 'by-sa', version: '3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', url: 'https://commons.wikimedia.org/wiki/File:Egg_Roll_1414.JPG' },
  'pasta-gnocchi': { title: 'Gnocchi Napoli oven-baked with Mozzarella - Solarino AUD18.90', creator: 'avlxyz', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/10559879@N00/3241991271' },
  'corn-bun': { title: 'corn salad bun', creator: 'stu_spivack', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/35034346243@N01/115012722' },
  'veg-croquettes': { title: 'Vegan croquettes / Croquetas veganas con patatas', creator: 'Lablascovegmenu', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/35022955@N06/5223934809' },
  'tofu-croquettes': { title: 'Tofu croquettes from rice leftovers on salad w/ moustard vinaigrette', creator: 'Lablascovegmenu', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/35022955@N06/8076910023' },
  'blueberry-lassi': { title: 'Blueberry Smoothie', creator: 'MuckeInPivo', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/147499272@N05/33712023126' },
  'nimbu-pani': { title: 'Lemonade', creator: 'wwarby', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/26782864@N00/11782417484' },
  'softy-chocolate': { title: 'QR 1.50 Chocolate Ice Cream Cone', creator: 'debbietingzon', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/32031278@N03/9401018359' },
  'slush-blue': { title: 'Slushie Brain Freeze', creator: 'Chris Yarzab', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/10957255@N08/4765230501' },
  'rajma-chawal': { title: 'Rajma (Indian bean curry)', creator: 'rovingI', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/70522326@N00/304486705' },
  'hotdog-veg': { title: 'Veggie Hot Dog in Vancouver', creator: 'Geoff Peters 604', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/54359128@N00/5201229576' },
  'hotdog-veg-cheese': { title: 'Veggie hot dog', creator: '0uT$!d£r', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/32094077@N06/6977049376' },
  'corn-chaat': { title: 'Corn Relish', creator: 'Vegan Feast Catering', license: 'by', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', url: 'https://www.flickr.com/photos/25128194@N02/3997173234' },
  'soup-hot-sour': { title: 'Vegetable Tom Yum Soup - i Spicy AUD6', creator: 'avlxyz', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/10559879@N00/4389731194' },
  'soup-sweetcorn': { title: 'Corn soup', creator: 'stu_spivack', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/35034346243@N01/1055495631' },
  'oats-porridge': { title: 'Grandma\'s Porridge', creator: 'jonolist', license: 'by-sa', version: '2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', url: 'https://www.flickr.com/photos/46635911@N00/2085293615' },
};
