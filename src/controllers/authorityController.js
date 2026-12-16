const authorityService = require('../services/authorityService');
const { asyncHandler } = require('../middleware/errorHandler');

/** Public: active authorities for the login page. */
const listPublic = asyncHandler(async (req, res) => {
  const authorities = await authorityService.listAuthorities({ activeOnly: true });
  res.json({
    success: true,
    count: authorities.length,
    authorities,
  });
});

/** Admin: list authorities (include inactive with ?include_inactive=1). */
const listAdmin = asyncHandler(async (req, res) => {
  const includeInactive =
    req.query.include_inactive === '1' ||
    req.query.include_inactive === 'true' ||
    req.query.all === '1' ||
    req.query.all === 'true';
  const authorities = await authorityService.listAuthorities({
    activeOnly: !includeInactive,
  });
  res.json({ success: true, count: authorities.length, authorities });
});

const getOne = asyncHandler(async (req, res) => {
  const authority = await authorityService.getAuthorityById(req.params.id);
  res.json({ success: true, authority });
});

const create = asyncHandler(async (req, res) => {
  const authority = await authorityService.createAuthority(
    req.body || {},
    req.file || null,
    req.user?.sub
  );
  res.status(201).json({ success: true, authority });
});

const update = asyncHandler(async (req, res) => {
  const authority = await authorityService.updateAuthority(
    req.params.id,
    req.body || {},
    req.file || null,
    req.user?.sub
  );
  res.json({ success: true, authority });
});

const remove = asyncHandler(async (req, res) => {
  const hard =
    req.query.hard === '1' ||
    req.query.hard === 'true' ||
    req.body?.hard === true;
  const result = await authorityService.deleteAuthority(req.params.id, {
    soft: !hard,
  });
  res.json({ success: true, ...result });
});

module.exports = {
  listPublic,
  listAdmin,
  getOne,
  create,
  update,
  remove,
};
