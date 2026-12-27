/* ==========================================================================
   QUAD — CATALOG

   Vendors, menus, prices, photos and ratings.

   Two things worth knowing:

   * Ratings are computed from the review table with COUNT alongside AVG,
     and the API returns `rating: null` when there are none. There is no
     seeded 4.8 anywhere. Surfaces render "No ratings yet" from that null.
   * A price change writes menu_price_history and updates menu_item, but
     never touches order_item — historical orders carry their own snapshot.
   ========================================================================== */
import { hoursOf, statusOf, parseWeeklyHours, legacyColumns } from '../services/hours.js';

/* What a student is told about a café's hours, computed on the server. */
const withStatus = (v, now = new Date()) => {
  const status = statusOf(v, now);
  return { hours: hoursOf(v, now), open_now: status.open, status };
};
import { q, one, tx } from '../db/index.js';
import { authorize, can, BadRequest, NotFound, HttpError } from '../auth/rbac.js';
import { audit, auditTx } from '../audit.js';
import { needsApproval, requestApproval } from '../services/approvals.js';
import { removeImage } from '../services/storage.js';

/* The owning vendor of a resource is always re-read from the database.
   Trusting a vendorId from the request body would defeat the scope check. */
async function vendorOfItem(id) {
  const r = await one(`SELECT vendor_id FROM menu_item WHERE id = $1`, [id]);
  if (!r) throw NotFound('No such menu item');
  return r.vendor_id;
}

const RATING = `
  (SELECT json_build_object(
     'average', round(avg(stars)::numeric, 2),
     'count', count(*)::int,
     'distribution', json_build_object(
        '1', count(*) FILTER (WHERE stars = 1), '2', count(*) FILTER (WHERE stars = 2),
        '3', count(*) FILTER (WHERE stars = 3), '4', count(*) FILTER (WHERE stars = 4),
        '5', count(*) FILTER (WHERE stars = 5)))
     FROM review r WHERE `;

/* A form that names the revision it loaded is refused if the record has moved
   on. Instant actions (open, close, sold out) send none and never conflict. */
function assertRevision(sent, current) {
  if (sent === undefined || sent === null) return;
  if (Number(sent) !== current) {
    throw new HttpError(409, 'stale_edit', 'Someone else changed this while you were editing',
      `This form is on revision ${sent}; the current one is ${current}. Reload to see their change. Nothing was saved.`);
  }
}
/* Who the change_event and version-history triggers record. Local to the transaction. */
const setActor = (c, req) => c.query(`SELECT set_config('app.actor_id', $1, true)`, [req.actor?.id || '']);

export default async function catalogRoutes(app) {
  /* ---------- vendors ---------------------------------------------------- */
  app.get('/vendors', async (req) => {
    const all = req.query?.includeArchived === 'true';
    if (all) authorize(req.actor, 'vendor.update');
    /* Outlets are listed per campus. A signed-in student sees their own
       campus unless they ask for another one explicitly; a campus that is
       not in service lists its outlets with ordering closed. */
    const campusId = req.query?.campusId || null;
    const { rows } = await q(
      `SELECT v.id, v.revision, v.slug, v.name, v.kind, v.description, v.photo_asset,
              v.campus_node_id, v.opens_at, v.closes_at, v.open_days, v.weekly_hours, v.timezone, v.is_open, v.accepting, v.manual_availability,
              v.delivery_enabled, v.prep_minutes, v.active, v.campus_site_id,
              cs.name AS campus_name, cs.service_status AS campus_service_status,
              ${RATING} r.vendor_id = v.id AND NOT r.hidden) AS rating
         FROM vendor v LEFT JOIN campus_site cs ON cs.id = v.campus_site_id
        WHERE ($1::boolean OR v.active)
          AND ($2::uuid IS NULL OR v.campus_site_id = $2)
        ORDER BY v.active DESC, v.name`, [all, campusId]);
    /* open_now: the weekly hours in campus time, unless the café has paused. */
    return { vendors: rows.map((v) => ({ ...shapeRating(v), ...withStatus(v) })) };
  });

  app.get('/vendors/:id/menu', async (req) => {
    /* Staff see unavailable and archived rows; customers do not. The café and
       its items are asked for together: one database round trip, not two. */
    const privileged = !!req.actor && (
      req.actor.vendorIds.includes(String(req.params.id).toLowerCase()) ||
      can(req.actor, 'menu.read'));
    const [v, { rows }] = await Promise.all([one(`SELECT * FROM vendor WHERE id = $1`, [req.params.id]), q(
      `SELECT i.id, i.revision, i.name, i.description, i.price_paise, i.veg, i.prep_minutes,
              i.tags, i.aliases, i.available, i.active, i.photo_asset,
              i.category_id, c.name AS category,
              ${RATING} r.item_id = i.id AND NOT r.hidden) AS rating
         FROM menu_item i LEFT JOIN category c ON c.id = i.category_id
        WHERE i.vendor_id = $1 AND ($2::boolean OR i.active)
        ORDER BY c.sort NULLS LAST, i.name`, [req.params.id, privileged])]);
    if (!v) throw NotFound('No such cafeteria');
    return { vendor: { ...v, ...withStatus(v) }, items: rows.map(shapeRating) };
  });

  app.post('/vendors', async (req) => {
    authorize(req.actor, 'vendor.create');
    const b = req.body || {};
    if (!b.name) throw BadRequest('Cafeteria name is required');
    const slug = String(b.slug || b.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    /* Every outlet belongs to a campus. With exactly one campus in service,
       that is the default; otherwise the administrator must say which. */
    let campusSiteId = b.campusSiteId || null;
    if (!campusSiteId) {
      const live = (await q(`SELECT id FROM campus_site WHERE service_status = 'active'`)).rows;
      if (live.length !== 1) throw BadRequest('Choose the campus this cafeteria is on');
      campusSiteId = live[0].id;
    } else if (!(await one(`SELECT 1 FROM campus_site WHERE id = $1`, [campusSiteId]))) {
      throw BadRequest('No such campus');
    }
    const row = await one(
      `INSERT INTO vendor (slug, name, kind, description, campus_node_id,
                           opens_at, closes_at, prep_minutes, staff_can_deliver, delivery_enabled,
                           campus_site_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [slug, b.name, b.kind || 'Campus outlet', b.description || null, b.campusNodeId || null,
       b.opensAt || null, b.closesAt || null, b.prepMinutes || 10,
       !!b.staffCanDeliver, b.deliveryEnabled !== false, campusSiteId]);
    await audit(req, { action: 'vendor.create', resource: 'vendor', resourceId: row.id,
                       outcome: 'ok', detail: { name: row.name } });
    /* Created closed. The owner opens it — the platform does not decide
       that an outlet is trading. */
    return row;
  });

  app.patch('/vendors/:id', async (req) => {
    const b = req.body || {};
    /* Opening, closing and pausing orders is its own capability, so it can be
       held without the right to rename the outlet or move its pickup point. */
    const TOGGLES = ['isOpen', 'accepting'];
    const keys = Object.keys(b).filter((k) => b[k] !== undefined);
    if (keys.length && keys.every((k) => TOGGLES.includes(k))) {
      authorize(req.actor, 'vendor.toggle', { vendorId: req.params.id });
    } else {
      authorize(req.actor, 'vendor.update', { vendorId: req.params.id });
    }
    const map = { name: b.name, kind: b.kind, description: b.description,
                  campus_node_id: b.campusNodeId, opens_at: b.opensAt, closes_at: b.closesAt,
                  is_open: b.isOpen, accepting: b.accepting, prep_minutes: b.prepMinutes,
                  delivery_enabled: b.deliveryEnabled, staff_can_deliver: b.staffCanDeliver };
    /* Manual availability override: when on, the café's hours are ignored and
       is_open is the whole answer (services/hours.js). Must be a boolean. */
    if (b.manualAvailability !== undefined) {
      if (typeof b.manualAvailability !== 'boolean') throw BadRequest('manualAvailability must be true or false');
      map.manual_availability = b.manualAvailability;
    }
    /* The weekly schedule (migration 046): seven days, Monday first, each open
       or closed with its own hours. null removes the schedule, leaving the
       café's own Open/Closed switches in charge. The older open_days /
       opens_at / closes_at follow it. Nothing here touches is_open,
       accepting or the manual override. */
    if (b.weeklyHours !== undefined) {
      let week;
      try { week = parseWeeklyHours(b.weeklyHours); } catch (m) { if (typeof m === 'string') throw BadRequest(m); throw m; }
      map.weekly_hours = week === null ? null : JSON.stringify(week);
      Object.assign(map, legacyColumns(week));
    }
    if (b.timezone !== undefined) {
      const z = String(b.timezone || '');
      try { new Intl.DateTimeFormat('en-GB', { timeZone: z }); } catch { throw BadRequest(`"${z}" is not a timezone this server recognises`); }
      if (!z) throw BadRequest('Choose a timezone');
      map.timezone = z;
    }
    /* Archiving is a separate, admin-only action — an owner cannot make
       their outlet vanish from the platform's records. */
    if (b.active !== undefined) authorize(req.actor, 'vendor.archive');
    if (b.active !== undefined) map.active = b.active;
    /* The business contact shown to customers. Personal numbers do not
       belong here; the counter owner decides whether it is public. */
    if (b.contactPhone !== undefined) {
      const raw = String(b.contactPhone || '').trim();
      if (raw && !/^\+?[0-9 ()-]{8,16}$/.test(raw)) throw BadRequest('Enter a valid business phone number');
      map.contact_phone = raw || null;
    }
    if (b.contactPublic !== undefined) map.contact_public = !!b.contactPublic;
    /* The café's photograph: an uploaded vendor_photo, set by someone who may
       change this café's photos (its owner, or menus.manage). null removes it. */
    let oldPhoto = null;
    if (b.photoAsset !== undefined) {
      authorize(req.actor, 'menu.photo', { vendorId: req.params.id });
      if (b.photoAsset !== null) {
        if (!/^[0-9a-f-]{36}$/i.test(String(b.photoAsset))) throw BadRequest('photoAsset must be an uploaded image');
        const a = await one(`SELECT kind, owner_id FROM asset WHERE id = $1`, [b.photoAsset]);
        if (!a || a.kind !== 'vendor_photo') throw BadRequest('Upload the café photo first');
        /* Only an image this person uploaded (or, for platform staff, any
           uploaded café photo), and one no other café or dish already uses:
           replacing it later deletes it from storage. */
        if (a.owner_id !== req.actor.id && !can(req.actor, 'menu.photo')) throw BadRequest('Upload the café photo first');
        const used = await one(`SELECT 1 FROM vendor WHERE photo_asset = $1 AND id <> $2
                                UNION ALL SELECT 1 FROM menu_item WHERE photo_asset = $1 LIMIT 1`, [b.photoAsset, req.params.id]);
        if (used) throw BadRequest('That image is already used elsewhere; upload a new one');
      }
      oldPhoto = (await one(`SELECT photo_asset FROM vendor WHERE id = $1`, [req.params.id]))?.photo_asset || null;
      map.photo_asset = b.photoAsset;
    }
    /* Where orders are collected from: a location on the outlet's own campus. */
    if (b.campusNodeId) {
      const node = await one(
        `SELECT n.id FROM campus_node n JOIN vendor v ON v.campus_site_id = n.campus_site_id
          WHERE n.id = $1 AND v.id = $2 AND n.active`, [b.campusNodeId, req.params.id]);
      if (!node) throw BadRequest('Choose a pickup point on this cafeteria\'s campus');
    }
    /* Moving an outlet to another campus is a platform decision. */
    if (b.campusSiteId !== undefined) {
      authorize(req.actor, 'vendor.create');
      if (!(await one(`SELECT 1 FROM campus_site WHERE id = $1`, [b.campusSiteId]))) throw BadRequest('No such campus');
      map.campus_site_id = b.campusSiteId;
    }

    /* Archiving queues if the owner turned that policy on and this is not the
       owner: the frozen request runs later, after a decision, or not at all. */
    if (b.active === false && await needsApproval(req.actor, 'vendor.archive')) {
      const v = await one(`SELECT name FROM vendor WHERE id = $1`, [req.params.id]);
      if (!v) throw NotFound('No such cafeteria');
      const request = await requestApproval(req, {
        actionType: 'vendor.archive', payload: { vendorId: req.params.id }, summary: `Archive ${v.name}`,
        reason: b.reason, idempotencyKey: req.headers['idempotency-key'],
      });
      return { pendingApproval: true, requestId: request.id, status: request.status };
    }

    const set = [], vals = [];
    for (const [k, v] of Object.entries(map)) {
      if (v !== undefined) { vals.push(v); set.push(`${k} = $${vals.length}`); }
    }
    if (!set.length) throw BadRequest('Nothing to update');
    const row = await tx(async (c) => {
      await setActor(c, req);
      const cur = (await c.query(`SELECT revision, weekly_hours, to_char(opens_at, 'HH24:MI') AS opens, to_char(closes_at, 'HH24:MI') AS closes
                                    FROM vendor WHERE id = $1 FOR UPDATE`, [req.params.id])).rows[0];
      if (!cur) throw NotFound('No such cafeteria');
      assertRevision(b.revision, cur.revision);
      /* A form that still edits one pair of hours (the counter app) changes
         that pair on every day of a weekly schedule, as it always did. The
         same pair sent back unchanged leaves each day's own hours alone. */
      if (b.weeklyHours === undefined && Array.isArray(cur.weekly_hours)) {
        const o = b.opensAt ? String(b.opensAt).slice(0, 5) : null, cl = b.closesAt ? String(b.closesAt).slice(0, 5) : null;
        const newO = o && o !== cur.opens ? o : null, newC = cl && cl !== cur.closes ? cl : null;
        if (newO || newC) {
          const week = cur.weekly_hours.map((e) => ({ ...e, opens: newO || e.opens, closes: newC || e.closes }));
          if (week.some((e) => e.open && e.opens === e.closes)) throw BadRequest('Opening and closing times are the same');
          vals.push(JSON.stringify(week)); set.push(`weekly_hours = $${vals.length}`);
          map.weekly_hours = week;
        }
      }
      vals.push(req.params.id);
      return (await c.query(`UPDATE vendor SET ${set.join(', ')} WHERE id = $${vals.length} RETURNING *`, vals)).rows[0];
    });
    /* A replaced or removed café photo is deleted from storage. */
    if (oldPhoto && oldPhoto !== row.photo_asset) await removeImage(oldPhoto).catch(() => {});
    await audit(req, { action: 'vendor.update', resource: 'vendor', resourceId: row.id, outcome: 'ok',
                       detail: { changed: Object.keys(map).filter((k) => map[k] !== undefined),
                                 /* Availability changes are recorded with their values. */
                                 ...(['manual_availability', 'is_open', 'accepting'].some((k) => map[k] !== undefined)
                                   ? { availability: { manual: row.manual_availability, isOpen: row.is_open,
                                                       accepting: row.accepting, effective: statusOf(row).state } } : {}),
                                 /* Schedule changes are recorded with the week that was saved. */
                                 ...(map.weekly_hours !== undefined || map.timezone !== undefined
                                   ? { schedule: { week: row.weekly_hours, timezone: row.timezone } } : {}) } });
    return { ...row, ...withStatus(row) };
  });

  /* ---------- menu items -------------------------------------------------- */
  app.post('/vendors/:id/menu', async (req) => {
    authorize(req.actor, 'menu.create', { vendorId: req.params.id });
    const b = req.body || {};
    if (!String(b.name || '').trim()) throw BadRequest('Item name is required');
    const paise = toPaise(b.price);
    await assertCategoryOf(b.categoryId, req.params.id);
    const row = await one(
      `INSERT INTO menu_item (vendor_id, category_id, name, description, price_paise,
                              veg, prep_minutes, tags, aliases, available, photo_asset)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [req.params.id, b.categoryId || null, String(b.name).trim(), b.description || null, paise,
       b.veg ?? null, b.prepMinutes || null, b.tags || [], b.aliases || [],
       b.available !== false, b.photoAsset || null]);
    await q(`INSERT INTO menu_price_history (item_id, old_paise, new_paise, changed_by)
             VALUES ($1, NULL, $2, $3)`, [row.id, paise, req.actor.id]);
    await audit(req, { action: 'menu.create', resource: 'menu_item', resourceId: row.id,
                       outcome: 'ok', detail: { name: row.name, vendor: req.params.id } });
    return row;
  });

  app.patch('/menu/:id', async (req) => {
    const vendorId = await vendorOfItem(req.params.id);
    const b = req.body || {};

    /* Distinct capabilities: staff may flip availability but not price. */
    if (b.price !== undefined) authorize(req.actor, 'menu.price', { vendorId });
    if (b.available !== undefined) authorize(req.actor, 'menu.availability', { vendorId });
    if (b.photoAsset !== undefined) authorize(req.actor, 'menu.photo', { vendorId });
    if (b.active !== undefined) authorize(req.actor, 'menu.archive', { vendorId });
    const other = ['name', 'description', 'veg', 'prepMinutes', 'tags', 'aliases', 'categoryId']
      .some((k) => b[k] !== undefined);
    if (other) authorize(req.actor, 'menu.update', { vendorId });
    if (b.name !== undefined && !String(b.name || '').trim()) throw BadRequest('Item name is required');
    await assertCategoryOf(b.categoryId, vendorId);

    return tx(async (c) => {
      await setActor(c, req);
      const cur = (await c.query(`SELECT * FROM menu_item WHERE id = $1 FOR UPDATE`, [req.params.id])).rows[0];
      if (!cur) throw NotFound('No such menu item');
      assertRevision(b.revision, cur.revision);

      const map = { name: b.name, description: b.description, veg: b.veg,
                    prep_minutes: b.prepMinutes, tags: b.tags, aliases: b.aliases,
                    category_id: b.categoryId === '' ? null : b.categoryId,
                    available: b.available, active: b.active,
                    photo_asset: b.photoAsset };
      if (b.price !== undefined) map.price_paise = toPaise(b.price);

      const set = [], vals = [];
      for (const [k, v] of Object.entries(map)) {
        if (v !== undefined) { vals.push(v); set.push(`${k} = $${vals.length}`); }
      }
      if (!set.length) throw BadRequest('Nothing to update');
      vals.push(req.params.id);
      const row = (await c.query(
        `UPDATE menu_item SET ${set.join(', ')} WHERE id = $${vals.length} RETURNING *`, vals)).rows[0];

      if (map.price_paise !== undefined && map.price_paise !== cur.price_paise) {
        await c.query(
          `INSERT INTO menu_price_history (item_id, old_paise, new_paise, changed_by)
           VALUES ($1,$2,$3,$4)`, [row.id, cur.price_paise, map.price_paise, req.actor.id]);
        await audit(req, { action: 'menu.price', resource: 'menu_item', resourceId: row.id,
                           outcome: 'ok', detail: { from: cur.price_paise, to: map.price_paise } });
      }
      await audit(req, { action: 'menu.update', resource: 'menu_item', resourceId: row.id, outcome: 'ok' });
      return row;
    });
  });

  /* Deleting is for a mistake: an item nobody has ever ordered. Anything that
     appears on an order stays, because the order, its receipt and any review
     point at it; that item is archived instead, which hides it from students
     and keeps the history whole. The database enforces this too: order_item
     references menu_item with no cascade. */
  app.delete('/menu/:id', async (req) => {
    const vendorId = await vendorOfItem(req.params.id);
    authorize(req.actor, 'menu.archive', { vendorId });
    return tx(async (c) => {
      const cur = (await c.query(`SELECT id, name, photo_asset FROM menu_item WHERE id = $1 FOR UPDATE`,
        [req.params.id])).rows[0];
      if (!cur) throw NotFound('No such menu item');
      const used = (await c.query(
        `SELECT (SELECT count(*) FROM order_item WHERE item_id = $1)
              + (SELECT count(*) FROM review WHERE item_id = $1) AS n`, [cur.id])).rows[0];
      if (Number(used.n) > 0) {
        throw new HttpError(409, 'item_has_orders', 'This item has been ordered, so it cannot be deleted',
          'Archive it instead: it disappears from the menu and its order history stays intact.');
      }
      await c.query(`DELETE FROM menu_price_history WHERE item_id = $1`, [cur.id]);
      await c.query(`DELETE FROM menu_item WHERE id = $1`, [cur.id]);
      await audit(req, { action: 'menu.delete', resource: 'menu_item', resourceId: cur.id,
                         outcome: 'ok', detail: { name: cur.name, vendor: vendorId } });
      return { deleted: true, id: cur.id };
    });
  });

  /* ---------- bulk changes ---------------------------------------------------
     Preview first: it changes nothing and reports every problem. Apply takes
     the same list, re-validates it and writes all of it in one transaction, or
     none of it, so one bad row cannot leave a half-updated menu live. */
  async function checkBulk(c, vendorId, req, changes) {
    if (!Array.isArray(changes) || !changes.length) throw BadRequest('List the items to change');
    if (changes.length > 500) throw BadRequest('At most 500 items at a time');
    const ids = changes.map((x) => String(x?.id ?? ''));
    if (new Set(ids).size !== ids.length) throw BadRequest('The same item appears twice');
    const { rows } = await c.query(`SELECT * FROM menu_item WHERE vendor_id = $1 AND id = ANY($2::uuid[]) FOR UPDATE`, [vendorId, ids]);
    const byId = new Map(rows.map((r) => [r.id, r]));
    return changes.map((ch) => {
      const cur = byId.get(String(ch?.id));
      const problems = [];
      const to = {};
      if (!cur) return { id: ch?.id ?? null, problems: ['This item is not on this cafe\'s menu'], before: null, after: null };
      if (ch.revision !== undefined && Number(ch.revision) !== cur.revision) problems.push('Someone else changed this item since you loaded it');
      if (ch.price !== undefined) {
        if (!can(req.actor, 'menu.price', { vendorId })) problems.push('You cannot change prices');
        else {
          try {
            to.price_paise = toPaise(ch.price);
          } catch (e) { problems.push(e.message); }
        }
      }
      if (ch.available !== undefined) {
        if (typeof ch.available !== 'boolean') problems.push('Availability must be yes or no');
        else if (!can(req.actor, 'menu.availability', { vendorId })) problems.push('You cannot change availability');
        else to.available = ch.available;
      }
      if (ch.name !== undefined) {
        if (!String(ch.name).trim()) problems.push('A name cannot be empty');
        else if (!can(req.actor, 'menu.update', { vendorId })) problems.push('You cannot rename items');
        else to.name = String(ch.name).trim();
      }
      if (!Object.keys(to).length && !problems.length) problems.push('Nothing to change on this row');
      const pick = (r) => ({ name: r.name, price_paise: r.price_paise, available: r.available });
      return { id: cur.id, problems, before: pick(cur), after: { ...pick(cur), ...to }, to, oldPrice: cur.price_paise };
    });
  }
  const bulkPublic = ({ to, oldPrice, ...r }) => r;

  /* Anyone who can change anything on this menu may try; each row then checks
     the exact capability it needs. */
  const assertBulk = (req) => {
    const v = { vendorId: req.params.id };
    if (!['menu.update', 'menu.price', 'menu.availability'].some((cap) => can(req.actor, cap, v))) authorize(req.actor, 'menu.update', v);
  };

  app.post('/vendors/:id/menu/bulk/preview', async (req) => {
    assertBulk(req);
    const rows = await tx(async (c) => checkBulk(c, req.params.id, req, req.body?.changes));
    return { ok: rows.every((r) => !r.problems.length), rows: rows.map(bulkPublic) };
  });

  app.post('/vendors/:id/menu/bulk/apply', async (req) => {
    assertBulk(req);
    return tx(async (c) => {
      await setActor(c, req);
      const rows = await checkBulk(c, req.params.id, req, req.body?.changes);
      if (rows.some((r) => r.problems.length)) {
        throw new HttpError(422, 'bulk_invalid', 'Nothing was changed: fix these rows first', rows.filter((r) => r.problems.length).map((r) => `${r.before?.name || r.id}: ${r.problems.join('; ')}`).join(' | '));
      }
      for (const r of rows) {
        const set = [], vals = [r.id];
        for (const [k, v] of Object.entries(r.to)) { vals.push(v); set.push(`${k} = $${vals.length}`); }
        await c.query(`UPDATE menu_item SET ${set.join(', ')} WHERE id = $1`, vals);
        if (r.to.price_paise !== undefined && r.to.price_paise !== r.oldPrice) {
          await c.query(`INSERT INTO menu_price_history (item_id, old_paise, new_paise, changed_by) VALUES ($1,$2,$3,$4)`, [r.id, r.oldPrice, r.to.price_paise, req.actor.id]);
        }
      }
      await auditTx(c, req, { action: 'menu.bulk', resource: 'vendor', resourceId: req.params.id, detail: { items: rows.length, priceChanges: rows.filter((r) => r.to.price_paise !== undefined).length } });
      return { applied: rows.length };
    });
  });

  /* What this item or cafe looked like at each saved revision, and who saved it. */
  app.get('/catalog/:entity/:id/versions', async (req) => {
    const entity = { vendor: 'vendor', menu: 'menu_item' }[req.params.entity];
    if (!entity) throw BadRequest('Versions exist for vendor and menu');
    const vendorId = entity === 'vendor' ? req.params.id : await vendorOfItem(req.params.id);
    authorize(req.actor, entity === 'vendor' ? 'vendor.read' : 'menu.read', { vendorId });
    const { rows } = await q(
      `SELECT v.revision, v.snapshot, v.at, u.name AS actor_name FROM catalog_version v LEFT JOIN app_user u ON u.id = v.actor_id
        WHERE v.entity = $1 AND v.entity_id = $2 ORDER BY v.revision DESC LIMIT 50`, [entity, req.params.id]);
    return { versions: rows };
  });

  /* Puts a record back as it was at an earlier revision. This is a new edit, so it
     gets its own revision and history row, and a form that is out of date is refused
     like any other. Being archived or live is not restored: that has its own controls,
     and archiving a cafe can need approval. */
  const RESTORABLE = {
    vendor: { table: 'vendor', fields: ['name', 'kind', 'description', 'prep_minutes', 'opens_at', 'closes_at', 'contact_phone', 'contact_public', 'photo_asset'] },
    menu_item: { table: 'menu_item', fields: ['name', 'description', 'price_paise', 'veg', 'prep_minutes', 'tags', 'aliases', 'category_id', 'photo_asset'] },
  };
  app.post('/catalog/:entity/:id/restore', async (req) => {
    const entity = { vendor: 'vendor', menu: 'menu_item' }[req.params.entity];
    if (!entity) throw BadRequest('Only a cafe or a menu item can be restored');
    const vendorId = entity === 'vendor' ? req.params.id : await vendorOfItem(req.params.id);
    authorize(req.actor, entity === 'vendor' ? 'vendor.update' : 'menu.update', { vendorId });
    const toRevision = Number(req.body?.toRevision);
    if (!Number.isInteger(toRevision) || toRevision < 1) throw BadRequest('Say which revision to restore');
    const { table, fields } = RESTORABLE[entity];
    return tx(async (c) => {
      await setActor(c, req);
      const cur = (await c.query(`SELECT * FROM ${table} WHERE id = $1 FOR UPDATE`, [req.params.id])).rows[0];
      if (!cur) throw NotFound('No such record');
      assertRevision(req.body?.revision, cur.revision);
      const version = (await c.query(
        `SELECT snapshot FROM catalog_version WHERE entity = $1 AND entity_id = $2 AND revision = $3 ORDER BY id DESC LIMIT 1`,
        [entity, req.params.id, toRevision])).rows[0];
      if (!version) throw NotFound('No saved copy of that revision');
      const present = fields.filter((f) => f in version.snapshot);
      const was = (await c.query(`SELECT * FROM jsonb_populate_record(NULL::${table}, $1)`, [version.snapshot])).rows[0];
      if (entity === 'menu_item' && was.price_paise !== cur.price_paise) authorize(req.actor, 'menu.price', { vendorId });
      let row;
      try {
        row = (await c.query(
          `UPDATE ${table} t SET ${present.map((f) => `${f} = r.${f}`).join(', ')}
             FROM jsonb_populate_record(NULL::${table}, $2) r WHERE t.id = $1 RETURNING t.id, t.revision`,
          [req.params.id, version.snapshot])).rows[0];
      } catch (e) {
        if (e.code === '23503') throw new HttpError(409, 'restore_reference_gone', 'That version points at a photo or category that no longer exists', 'Nothing was changed.');
        throw e;
      }
      if (entity === 'menu_item' && was.price_paise !== cur.price_paise) {
        await c.query(`INSERT INTO menu_price_history (item_id, old_paise, new_paise, changed_by) VALUES ($1,$2,$3,$4)`,
          [cur.id, cur.price_paise, was.price_paise, req.actor.id]);
      }
      await auditTx(c, req, { action: 'catalog.restore', resource: table, resourceId: cur.id, detail: { fromRevision: cur.revision, toRevision, newRevision: row.revision } });
      return { id: row.id, revision: row.revision, restoredFrom: toRevision };
    });
  });

  /* ---------- categories ------------------------------------------------------
     A cafeteria's own sections ("Chai", "Snacks"). They belong to one outlet,
     are named by its owner, and are never shared across outlets. */
  app.get('/vendors/:id/categories', async (req) => {
    if (!(await one(`SELECT 1 FROM vendor WHERE id = $1`, [req.params.id]))) throw NotFound('No such cafeteria');
    const { rows } = await q(
      `SELECT c.id, c.name, c.sort,
              (SELECT count(*)::int FROM menu_item i WHERE i.category_id = c.id AND i.active) AS items
         FROM category c WHERE c.vendor_id = $1 ORDER BY c.sort, c.name`, [req.params.id]);
    return { categories: rows };
  });

  app.post('/vendors/:id/categories', async (req) => {
    authorize(req.actor, 'menu.update', { vendorId: req.params.id });
    const name = categoryName(req.body?.name);
    if (!(await one(`SELECT 1 FROM vendor WHERE id = $1`, [req.params.id]))) throw NotFound('No such cafeteria');
    if (await one(`SELECT 1 FROM category WHERE vendor_id = $1 AND lower(name) = lower($2)`, [req.params.id, name])) {
      throw BadRequest('This cafeteria already has a category with that name');
    }
    const sort = Number.isInteger(req.body?.sort) ? req.body.sort
      : (await one(`SELECT coalesce(max(sort), -1) + 1 AS n FROM category WHERE vendor_id = $1`, [req.params.id])).n;
    const row = await one(`INSERT INTO category (vendor_id, name, sort) VALUES ($1,$2,$3) RETURNING *`,
      [req.params.id, name, sort]);
    await audit(req, { action: 'menu.category.create', resource: 'category', resourceId: row.id,
                       outcome: 'ok', detail: { name, vendor: req.params.id } });
    return row;
  });

  app.patch('/categories/:id', async (req) => {
    const cat = await categoryById(req.params.id);
    authorize(req.actor, 'menu.update', { vendorId: cat.vendor_id });
    const b = req.body || {};
    const name = b.name !== undefined ? categoryName(b.name) : cat.name;
    if (await one(
      `SELECT 1 FROM category WHERE vendor_id = $1 AND lower(name) = lower($2) AND id <> $3`,
      [cat.vendor_id, name, cat.id])) {
      throw BadRequest('This cafeteria already has a category with that name');
    }
    const sort = Number.isInteger(b.sort) ? b.sort : cat.sort;
    const row = await one(`UPDATE category SET name = $1, sort = $2 WHERE id = $3 RETURNING *`, [name, sort, cat.id]);
    await audit(req, { action: 'menu.category.update', resource: 'category', resourceId: cat.id, outcome: 'ok' });
    return row;
  });

  /* Removing a category never removes food: its items become uncategorised. */
  app.delete('/categories/:id', async (req) => {
    const cat = await categoryById(req.params.id);
    authorize(req.actor, 'menu.update', { vendorId: cat.vendor_id });
    const moved = await tx(async (c) => {
      const r = await c.query(`UPDATE menu_item SET category_id = NULL WHERE category_id = $1`, [cat.id]);
      await c.query(`DELETE FROM category WHERE id = $1`, [cat.id]);
      return r.rowCount;
    });
    await audit(req, { action: 'menu.category.delete', resource: 'category', resourceId: cat.id,
                       outcome: 'ok', detail: { name: cat.name, itemsUncategorised: moved } });
    return { deleted: true, itemsUncategorised: moved };
  });

  app.get('/menu/:id/price-history', async (req) => {
    const vendorId = await vendorOfItem(req.params.id);
    authorize(req.actor, 'menu.update', { vendorId });
    const { rows } = await q(
      `SELECT h.old_paise, h.new_paise, h.changed_at, u.name AS changed_by
         FROM menu_price_history h LEFT JOIN app_user u ON u.id = h.changed_by
        WHERE h.item_id = $1 ORDER BY h.changed_at DESC`, [req.params.id]);
    return { history: rows };
  });

  /* ---------- search (also the AI's search_menu tool) --------------------- */
  app.get('/menu/search', async (req) => {
    const term = String(req.query?.q || '').trim();
    const maxPaise = req.query?.maxPrice ? toPaise(req.query.maxPrice) : null;
    if (term.length < 2 && !maxPaise) return { items: [] };
    const { rows } = await q(
      `SELECT i.id, i.name, i.description, i.price_paise, i.veg, i.available,
              i.tags, i.prep_minutes, v.id AS vendor_id, v.name AS vendor_name,
              v.is_open, v.accepting, v.active AS vendor_active, v.open_days, v.weekly_hours, v.timezone, v.opens_at, v.closes_at, v.manual_availability,
              ${RATING} r.item_id = i.id AND NOT r.hidden) AS rating
         FROM menu_item i JOIN vendor v ON v.id = i.vendor_id
        WHERE i.active AND v.active
          AND ($1 = '' OR i.name ILIKE $2 OR EXISTS (
                SELECT 1 FROM unnest(i.aliases) a WHERE a ILIKE $2)
              OR EXISTS (SELECT 1 FROM unnest(i.tags) t WHERE t ILIKE $2))
          AND ($3::int IS NULL OR i.price_paise <= $3)
        ORDER BY i.available DESC, i.price_paise
        LIMIT 40`, [term, `%${term}%`, maxPaise]);
    return { items: rows.map((r) => ({ ...shapeRating(r), open_now: statusOf({ ...r, active: r.vendor_active }).open })) };
  });
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function categoryById(id) {
  const cat = UUID.test(String(id)) ? await one(`SELECT * FROM category WHERE id = $1`, [id]) : null;
  if (!cat) throw NotFound('No such category');
  return cat;
}

/* A category named on an item must belong to that item's own cafeteria.
   Without this, an owner could file their dish under another outlet's
   category id: a cross-tenant write that the FK alone would allow. */
async function assertCategoryOf(categoryId, vendorId) {
  if (categoryId === undefined || categoryId === null || categoryId === '') return;
  const ok = UUID.test(String(categoryId))
    && await one(`SELECT 1 FROM category WHERE id = $1 AND vendor_id = $2`, [categoryId, vendorId]);
  if (!ok) throw BadRequest("Choose one of this cafeteria's own categories");
}

function categoryName(v) {
  const name = String(v ?? '').trim().replace(/\s+/g, ' ');
  if (!name) throw BadRequest('Category name is required');
  if (name.length > 40) throw BadRequest('Keep the category name under 40 characters');
  return name;
}

/* ₹ to paise, via integers only — no float ever holds money. */
export function toPaise(v) {
  const s = String(v ?? '').trim();
  if (!/^\d+(\.\d{1,2})?$/.test(s)) throw BadRequest('Enter a price like 95 or 95.50');
  const [r, p = ''] = s.split('.');
  return Number(r) * 100 + Number(p.padEnd(2, '0'));
}

/* count 0 → rating null. The surfaces key "No ratings yet" off this. */
function shapeRating(row) {
  const r = row.rating;
  row.rating = r && r.count > 0
    ? { average: Number(r.average), count: r.count, distribution: r.distribution }
    : null;
  return row;
}
