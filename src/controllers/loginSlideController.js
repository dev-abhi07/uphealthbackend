const loginSlideService = require('../services/loginSlideService');
const { asyncHandler } = require('../middleware/errorHandler');

/** Public: active slides for the login page. */
const listPublic = asyncHandler(async (req, res) => {
  const slides = await loginSlideService.listSlides({ activeOnly: true });
  res.json({
    success: true,
    count: slides.length,
    slides,
  });
});

/** Admin: list slides (include inactive with ?include_inactive=1). */
const listAdmin = asyncHandler(async (req, res) => {
  const includeInactive =
    req.query.include_inactive === '1' ||
    req.query.include_inactive === 'true' ||
    req.query.all === '1' ||
    req.query.all === 'true';
  const slides = await loginSlideService.listSlides({
    activeOnly: !includeInactive,
  });
  res.json({ success: true, count: slides.length, slides });
});

const getOne = asyncHandler(async (req, res) => {
  const slide = await loginSlideService.getSlideById(req.params.id);
  res.json({ success: true, slide });
});

const create = asyncHandler(async (req, res) => {
  const slide = await loginSlideService.createSlide(
    req.body || {},
    req.file || null,
    req.user?.sub
  );
  res.status(201).json({ success: true, slide });
});

const update = asyncHandler(async (req, res) => {
  const slide = await loginSlideService.updateSlide(
    req.params.id,
    req.body || {},
    req.file || null,
    req.user?.sub
  );
  res.json({ success: true, slide });
});

const remove = asyncHandler(async (req, res) => {
  const hard =
    req.query.hard === '1' ||
    req.query.hard === 'true' ||
    req.body?.hard === true;
  const result = await loginSlideService.deleteSlide(req.params.id, {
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
