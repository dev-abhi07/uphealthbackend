# Login Slides API

Showcase images shown on the left side of the login page.

## Schema

Apply `database/035_login_slide.sql` (included in `npm run db:schema` / `applyPendingSchema.js`).

## Public

- `GET /api/login-slides` — active slides for the login page (no auth).

## Admin (`system_admin`)

- `GET /api/admin/login-slides?include_inactive=1`
- `POST /api/admin/login-slides` — `multipart/form-data` fields: `image` (file, required), optional `caption`, optional `sort_order`.
- `PUT /api/admin/login-slides/:id` — same fields; image optional on update; optional `is_active`.
- `DELETE /api/admin/login-slides/:id` — soft deactivate (`?hard=1` for hard delete).

Uploaded images are stored under `uploads/login-slides/` and served at `/uploads/login-slides/...`.
