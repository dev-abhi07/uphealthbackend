const express = require('express');
const authorityController = require('../controllers/authorityController');

const router = express.Router();

/** Public login-page leadership list */
router.get('/', authorityController.listPublic);

module.exports = router;
