const express = require('express');
const router = express.Router();
const controller = require('./role.controller');

router.get('/roles', controller.getRoles);

module.exports = router;
