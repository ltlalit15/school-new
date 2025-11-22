const express = require('express');
const router = express.Router();
const LoginCtrl = require('../Controller/Loginctrl');

router.post('/login',LoginCtrl);



module.exports = router;