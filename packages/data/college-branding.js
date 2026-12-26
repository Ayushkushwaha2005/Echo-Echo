/* ==========================================================================
   ECHO ECHO — COLLEGE-WISE BRANDING (display only)

   What the student site shows for the college a student has CHOSEN: the
   campus name on the hero chip, a short place line and, when one has been
   approved, a campus backdrop photograph. ECHO ECHO stays the product brand
   everywhere; nothing here is a college logo, and nothing implies that a
   college endorses or partners with ECHO ECHO.

   Rules:
   * Branding appears only for a campus the student actually picked (their
     profile campus, or the one chosen during sign-up). The default campus a
     signed-out visitor browses is NOT a choice, so it gets the neutral look.
   * `backdrop` is null until the owner approves a photograph for publication.
     The Bidholi field photos (campus-field/, git-ignored) are still marked
     "awaiting redaction review", so UPES has no backdrop yet and draws the
     clean fallback wash. Add `{ src, position, alt }` here once one is approved
     and published under /media/campus/.
   * A campus with no entry gets its own server-given name and the fallback.
     Never invent a logo or photo for a college.

   Entries are matched on the server's own campus fields (collegeName, name),
   so this file adds no API field and changes no request.
   ========================================================================== */

const COLLEGES = [
  {
    key: 'upes',
    match: (c) => /\bUPES\b|Petroleum and Energy Studies/i.test(`${c.collegeName || ''} ${c.name || ''}`),
    short: 'UPES',
    campuses: {
      bidholi: { label: 'UPES Bidholi Campus', place: 'Bidholi, Dehradun', backdrop: null },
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
    backdrop: own?.backdrop || null,
  };
}
