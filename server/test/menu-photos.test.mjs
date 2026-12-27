/* ==========================================================================
   ECHO ECHO — CAFÉ AND DISH PHOTOS

   What the photo lookups promise, checked against the real menus:

   * every dish on the live menus (read from the production API) has its own
     picture, from its own café's folder, at every width, and no two dishes
     share one: Cold Coffee is on both menus and is two pictures
   * a vegetarian dish never shows a picture of meat, whether the owner's
     picture or the stock photo a later dish falls back to
   * the same dish always gets the same photo
   * every stock photo is openly licensed and credited
   * the café photographs carry no EXIF, so no GPS position is published
   ========================================================================== */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cafePhoto, dishPhoto, dishPhotoKey, menuPhotoKey, MENU_PHOTOS, MENU_WIDTHS, DISH_PHOTOS, DISH_CREDITS } from '../../packages/media/photos.js';
import { LIVE_MENU, LIVE_MENU_BY_CAFE } from './fixtures/live-menu.mjs';

const MEDIA = fileURLToPath(new URL('../../packages/media/', import.meta.url));
const fileOf = (url) => fileURLToPath(url);

const MEAT_WORDS = /\b(chicken|egg|keema|mutton|fish|ham|salami|prawn|seekh)\b/i;
const isVeg = ([, name, veg]) => veg !== false && !MEAT_WORDS.test(name);

test('the fixture is the whole live menu: 91 dishes across both cafés', () => {
  assert.equal(LIVE_MENU.length, 91);
});

test('every live dish has its own picture, from its own café, at every width', () => {
  const seen = new Map();
  for (const [cafe, name] of LIVE_MENU_BY_CAFE) {
    const p = dishPhoto(name, cafe);
    assert.ok(p, `${cafe}: ${name} has no picture`);
    assert.ok(p.alt.length > 8, `${name}: alt text`);
    const urls = p.srcset.split(', ').map((x) => x.split(' ')[0]);
    assert.equal(urls.length, MENU_WIDTHS.length);
    assert.ok(urls.includes(p.src) && urls.includes(p.thumb));
    for (const u of urls) {
      assert.ok(u.includes(`/menu/${cafe}/`), `${name}: ${u} is not ${cafe}'s`);
      assert.ok(existsSync(fileOf(u)), `${name}: ${u} is not on disk`);
      const digest = createHash('sha256').update(readFileSync(fileOf(u))).digest('hex');
      assert.ok(!seen.has(digest), `${cafe}/${name} shows the same picture as ${seen.get(digest)}`);
      seen.set(digest, `${cafe}/${name}`);
    }
  }
});

test('the pictures on disk are exactly the ones the menus use', () => {
  const wanted = LIVE_MENU_BY_CAFE.map(([cafe, name]) => dishPhoto(name, cafe).key).sort();
  const listed = Object.entries(MENU_PHOTOS).flatMap(([c, d]) => Object.keys(d).map((k) => `${c}/${k}`)).sort();
  assert.deepEqual(listed, wanted);
  const files = readdirSync(`${MEDIA}menu`).flatMap((c) => readdirSync(`${MEDIA}menu/${c}`).map((f) => `${c}/${f}`)).sort();
  assert.deepEqual(files, listed.flatMap((k) => MENU_WIDTHS.map((w) => `${k}-${w}.webp`)).sort());
});

test('one café never shows the other café\'s picture', () => {
  assert.notEqual(dishPhoto('Cold Coffee', 'chai-garam').src, dishPhoto('Cold Coffee', 'tulips').src);
  assert.equal(menuPhotoKey('Adrak Chai', 'tulips'), null);
  assert.equal(menuPhotoKey('Mango Sundae', 'chai-garam'), null);
  /* The café's name does as well as its slug; an unknown café has no pictures. */
  assert.deepEqual(menuPhotoKey('Cold Coffee', 'Chai Garam'), { cafe: 'chai-garam', key: 'cold-coffee' });
  assert.equal(menuPhotoKey('Cold Coffee', 'frisco'), null);
  /* With no café named, only a dish that one café alone sells is certain. */
  assert.equal(menuPhotoKey('Cold Coffee'), null);
  assert.equal(menuPhotoKey('Mango Sundae').cafe, 'tulips');
});

test('a vegetarian dish never shows meat, and a meat dish is marked', () => {
  const wrong = LIVE_MENU_BY_CAFE.filter((d) => {
    const { cafe, key } = menuPhotoKey(d[1], d[0]);
    return MENU_PHOTOS[cafe][key].meat === isVeg(d);
  });
  assert.deepEqual(wrong, []);
  const named = Object.values(MENU_PHOTOS).flatMap((d) => Object.values(d)).filter((p) => !p.meat && MEAT_WORDS.test(p.alt));
  assert.deepEqual(named, []);
});

test("a stock photo's source never shows a different meat than its key names", () => {
  const MEATS = /\b(chicken|egg|keema|mutton|lamb|beef|pork|fish|ham|salami|bacon|sausage|prawn|shrimp|crab|turkey|chorizo|seekh)\b/i;
  for (const [key, p] of Object.entries(DISH_PHOTOS)) if (!p.meat) assert.doesNotMatch(DISH_CREDITS[key].title, MEATS, key);
});

test('lookups are deterministic and ignore case and punctuation', () => {
  for (const [cafe, name] of LIVE_MENU_BY_CAFE) assert.equal(dishPhoto(name, cafe).src, dishPhoto(name, cafe).src);
  assert.deepEqual(menuPhotoKey('chicken nuggets (5 PCS)'), menuPhotoKey('Chicken Nuggets (5 pcs)'));
  assert.deepEqual(menuPhotoKey('  Veg Pasta (White/Red) '), menuPhotoKey('Veg Pasta (White/Red)'));
});

test('a new dish gets a photo only when its name says plainly what it is, veg-safe', () => {
  assert.equal(dishPhotoKey('Mystery Box'), null);
  assert.equal(dishPhotoKey(''), null);
  assert.equal(dishPhotoKey('Masala Fries'), 'fries');
  assert.equal(DISH_PHOTOS[dishPhotoKey('Paneer Tikka Roll')].meat, false);
  assert.equal(DISH_PHOTOS[dishPhotoKey('Corn Cheese Sandwich')].meat, false);
  assert.equal(DISH_PHOTOS[dishPhotoKey('Chicken Tikka Roll')].meat, true);
  /* A meat dish with no meat photo for its kind gets none, not a veg one. */
  assert.equal(dishPhotoKey('Chicken Soup'), null);
});

test('every stock photo is openly licensed and credited', () => {
  const OPEN = ['cc0', 'pdm', 'by', 'by-sa'];
  for (const key of Object.keys(DISH_PHOTOS)) {
    const c = DISH_CREDITS[key];
    assert.ok(c, `${key}: no credit`);
    assert.ok(OPEN.includes(c.license), `${key}: licence ${c.license}`);
    assert.match(c.url, /^https:\/\//, `${key}: source link`);
    assert.match(c.licenseUrl, /^https:\/\/creativecommons\.org\//, `${key}: licence link`);
    assert.ok(c.title && c.creator, `${key}: title and creator`);
  }
  const files = readdirSync(`${MEDIA}dishes`).map((f) => f.replace(/\.webp$/, ''));
  assert.deepEqual(files.sort(), Object.keys(DISH_PHOTOS).sort(), 'files on disk = photos listed');
});

test('both cafés have their own photograph; an unknown café has none', () => {
  for (const slug of ['tulips', 'chai-garam']) {
    const p = cafePhoto(slug);
    assert.ok(p, slug);
    assert.ok(existsSync(fileOf(p.src)), `${slug} fallback jpg`);
    for (const part of p.srcset.split(', ')) {
      const [url, w] = part.split(' ');
      assert.match(w, /^\d+w$/);
      assert.ok(existsSync(fileOf(url)), `${slug}: ${url}`);
    }
    assert.ok(p.alt.includes(slug === 'tulips' ? 'Tulips' : 'Chai Garam'));
    assert.ok(p.scale >= 1);
  }
  assert.notEqual(cafePhoto('tulips').src, cafePhoto('chai-garam').src);
  assert.equal(cafePhoto('frisco'), null);
  assert.equal(cafePhoto(undefined), null);
});

test('no published café or menu photo carries EXIF (the originals hold a GPS fix)', () => {
  for (const c of readdirSync(`${MEDIA}menu`)) for (const f of readdirSync(`${MEDIA}menu/${c}`)) {
    assert.equal(readFileSync(`${MEDIA}menu/${c}/${f}`).indexOf('EXIF', 12), -1, `${f}: EXIF chunk`);
  }
  for (const f of readdirSync(`${MEDIA}cafes`)) {
    const b = readFileSync(`${MEDIA}cafes/${f}`);
    if (f.endsWith('.webp')) assert.equal(b.indexOf('EXIF', 12), -1, `${f}: EXIF chunk`);
    else assert.equal(b.indexOf('Exif\0'), -1, `${f}: Exif APP1`);
  }
});
