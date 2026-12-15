const router = require('express').Router();
const reservations = require('../controllers/reservation.controller');
const { requireUser, requireRole } = require('../middleware/auth.middleware');

router.get('/', requireUser, reservations.list);
router.post('/', requireRole('customer'), reservations.create);
router.patch('/:id/status', requireUser, reservations.updateStatus);

module.exports = router;
