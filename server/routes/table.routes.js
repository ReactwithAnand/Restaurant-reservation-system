const router = require('express').Router();
const tables = require('../controllers/table.controller');
const { requireUser, requireRole } = require('../middleware/auth.middleware');

router.get('/settings', tables.settings);
router.get('/', requireUser, tables.list);
router.post('/', requireRole('admin'), tables.save);
router.put('/:id', requireRole('admin'), tables.save);

module.exports = router;
