# Login Authorities API

Leadership portraits shown on the login page (image, name, designation, state).

## Schema

Apply `database/034_login_authority.sql` (included in `npm run db:schema`).

## Public

- `GET /api/authorities` — active authorities for the login page (no auth).

## Admin (`system_admin`)

- `GET /api/admin/authorities?include_inactive=1`
- `POST /api/admin/authorities` — `multipart/form-data` fields: `name`, `designation`, `image` (file), optional `sort_order`. State is always `Uttar Pradesh`.
- `PUT /api/admin/authorities/:id` — same fields; image optional on update.
- `DELETE /api/admin/authorities/:id` — soft deactivate (`?hard=1` for hard delete).

Uploaded images are stored under `uploads/authorities/` and served at `/uploads/authorities/...`.
