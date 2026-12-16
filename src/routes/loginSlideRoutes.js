const express = require('express');
const loginSlideController = require('../controllers/loginSlideController');

const router = express.Router();

/** Public login-page showcase slides */
router.get('/', loginSlideController.listPublic);

module.exports = router;
