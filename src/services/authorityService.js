/**
 * Login-page authorities (leadership portraits).
 * Public read for login; system_admin CRUD + image upload.
 */
const fs = require('fs');
const path = require('path');
const { query } = require('../db/pool');

const FIXED_STATE = 'Uttar Pradesh';
const UPLOAD_ROOT = path.resolve(
  process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads')
);
const AUTHORITY_UPLOAD_DIR = path.join(UPLOAD_ROOT, 'authorities');

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function ensureUploadDir() {
  fs.mkdirSync(AUTHORITY_UPLOAD_DIR, { recursive: true });
}

function mapRow(r) {
  if (!r) return null;
  return {
    id: Number(r.id),
    name: r.name,
    designation: r.designation,
    title: r.designation,
    state: r.state || FIXED_STATE,
    region: r.state || FIXED_STATE,
    image_url: r.image_url || '',
    image: r.image_url || '',
    sort_order: Number(r.sort_order) || 0,
    is_active: Boolean(r.is_active),
    created_at: r.created_at,
    updated_at: r.updated_at,
  };
}

function normalizeText(value, field) {
  const text = String(value ?? '').trim();
  if (!text) throw httpError(400, `${field} is required`);
  return text;
}

function extensionFor(file) {
  const fromName = path.extname(String(file?.originalname || '')).toLowerCase();
  if (['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(fromName)) {
    return fromName === '.jpeg' ? '.jpg' : fromName;
  }
  const mime = String(file?.mimetype || '').toLowerCase();
  if (mime === 'image/png') return '.png';
  if (mime === 'image/webp') return '.webp';
  if (mime === 'image/gif') return '.gif';
  return '.jpg';
}

function saveImageFile(file) {
  if (!file?.buffer?.length) {
    throw httpError(400, 'Image file is required');
  }
  const mime = String(file.mimetype || '').toLowerCase();
  if (!mime.startsWith('image/')) {
    throw httpError(400, 'Only image uploads are allowed');
  }
  ensureUploadDir();
  const filename = `authority-${Date.now()}-${Math.round(Math.random() * 1e6)}${extensionFor(file)}`;
  const fullPath = path.join(AUTHORITY_UPLOAD_DIR, filename);
  fs.writeFileSync(fullPath, file.buffer);
  return `/uploads/authorities/${filename}`;
}

function tryDeleteUploadedImage(imageUrl) {
  const url = String(imageUrl || '');
  if (!url.startsWith('/uploads/authorities/')) return;
  const filename = path.basename(url);
  if (!filename || filename.includes('..')) return;
  const fullPath = path.join(AUTHORITY_UPLOAD_DIR, filename);
  try {
    if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
  } catch (_) {
    /* ignore */
  }
}

async function listAuthorities({ activeOnly = true } = {}) {
  const { rows } = await query(
    `
    SELECT id, name, designation, state, image_url, sort_order, is_active,
           created_at, updated_at
    FROM login_authority
    WHERE ($1::boolean IS FALSE OR is_active = TRUE)
    ORDER BY sort_order ASC, id ASC
    `,
    [activeOnly]
  );
  return rows.map(mapRow);
}

async function getAuthorityById(id) {
  const { rows } = await query(
    `
    SELECT id, name, designation, state, image_url, sort_order, is_active,
           created_at, updated_at
    FROM login_authority
    WHERE id = $1
    `,
    [Number(id)]
  );
  const row = mapRow(rows[0]);
  if (!row) throw httpError(404, 'Authority not found');
  return row;
}

async function nextSortOrder() {
  const { rows } = await query(
    `SELECT COALESCE(MAX(sort_order), 0) + 1 AS next_order FROM login_authority`
  );
  return Number(rows[0]?.next_order) || 1;
}

async function createAuthority(body = {}, file = null, userId = null) {
  const name = normalizeText(body.name, 'Name');
  const designation = normalizeText(
    body.designation || body.title,
    'Designation'
  );
  const sortOrder =
    body.sort_order != null && body.sort_order !== ''
      ? Number(body.sort_order)
      : await nextSortOrder();
  if (!Number.isFinite(sortOrder)) {
    throw httpError(400, 'Invalid sort_order');
  }

  let imageUrl = String(body.image_url || body.image || '').trim();
  if (file) {
    imageUrl = saveImageFile(file);
  }
  if (!imageUrl) {
    throw httpError(400, 'Image is required');
  }

  const { rows } = await query(
    `
    INSERT INTO login_authority (
      name, designation, state, image_url, sort_order, is_active, created_by, updated_by
    ) VALUES ($1, $2, $3, $4, $5, TRUE, $6, $6)
    RETURNING id, name, designation, state, image_url, sort_order, is_active,
              created_at, updated_at
    `,
    [name, designation, FIXED_STATE, imageUrl, sortOrder, userId || null]
  );
  return mapRow(rows[0]);
}

async function updateAuthority(id, body = {}, file = null, userId = null) {
  const existing = await getAuthorityById(id);
  const name = normalizeText(body.name ?? existing.name, 'Name');
  const designation = normalizeText(
    body.designation ?? body.title ?? existing.designation,
    'Designation'
  );
  const sortOrder =
    body.sort_order != null && body.sort_order !== ''
      ? Number(body.sort_order)
      : existing.sort_order;
  if (!Number.isFinite(sortOrder)) {
    throw httpError(400, 'Invalid sort_order');
  }

  let imageUrl = existing.image_url;
  if (file) {
    imageUrl = saveImageFile(file);
    if (imageUrl !== existing.image_url) {
      tryDeleteUploadedImage(existing.image_url);
    }
  } else if (body.image_url || body.image) {
    imageUrl = String(body.image_url || body.image).trim() || existing.image_url;
  }

  const isActive =
    body.is_active === undefined || body.is_active === null || body.is_active === ''
      ? existing.is_active
      : body.is_active === true ||
        body.is_active === 'true' ||
        body.is_active === 1 ||
        body.is_active === '1';

  const { rows } = await query(
    `
    UPDATE login_authority
    SET name = $2,
        designation = $3,
        state = $4,
        image_url = $5,
        sort_order = $6,
        is_active = $7,
        updated_by = $8,
        updated_at = NOW()
    WHERE id = $1
    RETURNING id, name, designation, state, image_url, sort_order, is_active,
              created_at, updated_at
    `,
    [
      Number(id),
      name,
      designation,
      FIXED_STATE,
      imageUrl,
      sortOrder,
      isActive,
      userId || null,
    ]
  );
  return mapRow(rows[0]);
}

async function deleteAuthority(id, { soft = true } = {}) {
  const existing = await getAuthorityById(id);
  if (soft) {
    await query(
      `
      UPDATE login_authority
      SET is_active = FALSE, updated_at = NOW()
      WHERE id = $1
      `,
      [Number(id)]
    );
    return { id: existing.id, soft: true };
  }
  await query(`DELETE FROM login_authority WHERE id = $1`, [Number(id)]);
  tryDeleteUploadedImage(existing.image_url);
  return { id: existing.id, soft: false };
}

module.exports = {
  FIXED_STATE,
  AUTHORITY_UPLOAD_DIR,
  listAuthorities,
  getAuthorityById,
  createAuthority,
  updateAuthority,
  deleteAuthority,
};
