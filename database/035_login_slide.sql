-- Login page showcase slides (uploaded images + caption)

CREATE TABLE IF NOT EXISTS login_slide (
  id            BIGSERIAL PRIMARY KEY,
  caption       TEXT NOT NULL DEFAULT '',
  image_url     TEXT NOT NULL DEFAULT '',
  sort_order    INT NOT NULL DEFAULT 0,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_by    BIGINT NULL REFERENCES app_user(id) ON DELETE SET NULL,
  updated_by    BIGINT NULL REFERENCES app_user(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT login_slide_image_nonempty CHECK (length(trim(image_url)) > 0)
);

CREATE INDEX IF NOT EXISTS idx_login_slide_active_sort
  ON login_slide (is_active, sort_order, id);
