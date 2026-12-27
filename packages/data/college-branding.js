/* ==========================================================================
   ECHO ECHO — COLLEGE-WISE BRANDING (display only)

   What the student site shows for the college a student has CHOSEN: the
   campus name on the hero chip, a short place line and, when one has been
   approved, a campus backdrop photograph. ECHO ECHO stays the product brand
   everywhere; nothing here is a college logo, and nothing implies that a
   college endorses or partners with ECHO ECHO.

   Rules:
   * This release launches at UPES Bidholi, so the campus every visitor
     browses (the server's first campus in service, until a student's own
     profile campus says otherwise) gets its branding, signed in or not.
     Another college gets its own entry here when it is onboarded.
   * `backdrop` is a campus photograph published under /media/campus/, or
     null, which draws the plain porcelain fallback.
   * A campus with no entry gets its own server-given name and the fallback.
     Never invent a logo or photo for a college.

   Entries are matched on the server's own campus fields (collegeName, name),
   so this file adds no API field and changes no request.
   ========================================================================== */

const PAGE = typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
const media = (name) => (PAGE ? `${location.origin}/media/${name}` : new URL(`../media/${name}`, import.meta.url).href);

const COLLEGES = [
  {
    key: 'upes',
    match: (c) => /\bUPES\b|Petroleum and Energy Studies/i.test(`${c.collegeName || ''} ${c.name || ''}`),
    short: 'UPES',
    campuses: {
      /* The owner-supplied hero picture "UPES Café with Mountain Views.png"
         (27 Dec 2026), copied unchanged; the sandwich and ECHO ECHO cup are
         part of it. Mountains on the left, the UPES building on the right. */
      bidholi: {
        label: 'UPES Bidholi Campus', place: 'Bidholi, Dehradun',
        backdrop: {
          approved: true,
          src: media('campus/upes-bidholi-hero.png'),
          srcset: `${media('campus/upes-bidholi-hero-960.webp')} 960w, ${media('campus/upes-bidholi-hero-1670.webp')} 1670w`,
          width: 1670, height: 941, position: '50% 50%', withFood: true,
          alt: 'A grilled sandwich and an ECHO ECHO iced coffee on a café table, with the UPES building and the mountains behind',
        },
        /* The Campus cafés page banner, cut from the owner-supplied "UPES
           Campus Cafés and Storefronts.png" (27 Dec 2026). */
        cafesBackdrop: { src: media('campus/upes-bidholi-cafes-banner.webp'), position: '72% 45%', alt: '' },
      },
      kandoli: { label: 'UPES Kandoli Campus', place: 'Kandoli, Dehradun', backdrop: null },
    },
  },
];

const slug = (s) => String(s || '').toLowerCase().replace(/campus/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ')[0] || '';

/* The branding for one campus row as the server described it, or null when
   there is no campus. Always returns a usable label. */
export function brandingFor(campus) {
  if (!campus) return null;
  const college = COLLEGES.find((c) => c.match(campus)) || null;
  const own = college?.campuses?.[slug(campus.name)] || null;
  const base = String(campus.name || 'Campus').replace(/\s+Campus$/i, '');
  return {
    college: college?.key || null,
    label: own?.label || (college ? `${college.short} ${base} Campus` : `${base} Campus`),
    shortLabel: `${base} Campus`,
    place: own?.place || '',
    backdrop: own?.backdrop?.approved ? own.backdrop : null,
    cafesBackdrop: own?.cafesBackdrop || null,
  };
}
