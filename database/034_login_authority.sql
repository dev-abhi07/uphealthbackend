-- Login page leadership / authorities (CM, DCM, etc.)

CREATE TABLE IF NOT EXISTS login_authority (
  id            BIGSERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  designation   TEXT NOT NULL,
  state         TEXT NOT NULL DEFAULT 'Uttar Pradesh',
  image_url     TEXT NOT NULL DEFAULT '',
  sort_order    INT NOT NULL DEFAULT 0,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_by    BIGINT NULL REFERENCES app_user(id) ON DELETE SET NULL,
  updated_by    BIGINT NULL REFERENCES app_user(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT login_authority_name_nonempty CHECK (length(trim(name)) > 0),
  CONSTRAINT login_authority_designation_nonempty CHECK (length(trim(designation)) > 0)
);

CREATE INDEX IF NOT EXISTS idx_login_authority_active_sort
  ON login_authority (is_active, sort_order, id);

-- Seed current leadership (FE public asset paths as defaults)
INSERT INTO login_authority (name, designation, state, image_url, sort_order)
SELECT v.name, v.designation, v.state, v.image_url, v.sort_order
FROM (
  VALUES
    (
      'Shri Yogi Adityanath',
      'Hon''ble Chief Minister',
      'Uttar Pradesh',
      '/assets/images/login-page/cm-yogi-adityanath.jpg',
      1
    ),
    (
      'Shri Brajesh Pathak',
      'Hon''ble Deputy Chief Minister',
      'Uttar Pradesh',
      '/assets/images/login-page/d_cm_brajesh_pathak.png',
      2
    )
) AS v(name, designation, state, image_url, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM login_authority LIMIT 1);
