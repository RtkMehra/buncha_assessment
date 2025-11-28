const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');

router.post('/send', (req, res) => taskController.sendTask(req, res));

module.exports = router;
