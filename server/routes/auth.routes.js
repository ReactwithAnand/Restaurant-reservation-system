const router = require('express').Router();
const auth = require('../controllers/auth.controller');

router.get('/me', auth.currentUser);
router.post('/register', auth.register);
router.post('/login', auth.login);
router.post('/logout', auth.logout);

module.exports = router;
