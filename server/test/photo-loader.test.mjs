/* The order a long menu's photos are fetched in (packages/ui/photo-loader.js),
   and the tile markup that hands them to it. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { nextPhotos, pickFile, MAX_ON_SCREEN, MAX_AHEAD } from '../../packages/ui/photo-loader.js';
import { DishTile } from '../../packages/ui/photo-tiles.js';
import { dishPhoto } from '../../packages/media/photos.js';
import { LIVE_MENU_BY_CAFE } from './fixtures/live-menu.mjs';

/* A phone's menu: one 92 px photo every 180 px, scrolled to `y`. */
const menu = (y, n = 67) => Array.from({ length: n }, (_, i) => ({ src: `p${i}`, top: i * 180 - y, bottom: i * 180 - y + 92 }));

test('after a fling the photos on screen go first, not the ones flown past', () => {
  const order = nextPhotos(menu(9000), 844);
  assert.deepEqual(order.slice(0, 5), ['p50', 'p51', 'p52', 'p53', 'p54']);
  assert.equal(order.length, MAX_AHEAD);
});

test('while scrolling only photos on screen are started', () => {
  assert.deepEqual(nextPhotos(menu(9000), 844, 0, true), ['p50', 'p51', 'p52', 'p53', 'p54']);
});

test('a full screen loads together; what is further off is limited', () => {
  assert.equal(nextPhotos(menu(0), 5000).length, MAX_ON_SCREEN);
  assert.deepEqual(nextPhotos(menu(0), 844, MAX_ON_SCREEN), []);
  assert.deepEqual(nextPhotos(menu(-5000), 844, MAX_AHEAD), []);
});

test('two tiles of one photo ask for it once', () => {
  assert.deepEqual(nextPhotos([{ src: 'a', top: 0, bottom: 9 }, { src: 'a', top: 20, bottom: 29 }], 844), ['a']);
});

test('all 91 menu tiles start as their own preview, never blank, and name their own photo', () => {
  const previews = new Set();
  for (const [cafe, name] of LIVE_MENU_BY_CAFE) {
    const html = DishTile({ name }, (id) => id, { cafe, defer: true });
    const p = dishPhoto(name, cafe);
    assert.match(html, /<img class="thumb-photo" src="data:image\/webp;base64,[A-Za-z0-9+/=]+"/, name);
    assert.ok(html.includes(`data-photo="${p.src}"`) && html.includes(`data-srcset="${p.srcset}"`), name);
    assert.ok(p.preview.length < 500, `${name}: preview is ${p.preview.length} characters`);
    previews.add(p.preview);
  }
  assert.equal(previews.size, 91);
});

test('an upload or a stock photo keeps the browser\'s own lazy loading', () => {
  const html = DishTile({ name: 'Adrak Chai', photo_asset: 'x' }, (id) => `/api/assets/${id}`, { cafe: 'chai-garam', defer: true });
  assert.ok(html.includes('src="/api/assets/x"') && html.includes('loading="lazy"') && !html.includes('data-photo'));
});

test('recovery asks for the same file the browser would have drawn', () => {
  const set = 'a-320.webp 320w, a-640.webp 640w, a-1200.webp 1200w';
  const sizes = '(max-width: 1023px) 92px, 320px';
  const at = (density, narrow) => pickFile(set, sizes, { density, matches: () => narrow });
  assert.equal(at(3, true), 'a-320.webp');
  assert.equal(at(1, false), 'a-320.webp');
  assert.equal(at(2, false), 'a-640.webp');
  assert.equal(at(3, false), 'a-1200.webp');
  assert.equal(pickFile(set, '100vw'), 'a-1200.webp');
});
