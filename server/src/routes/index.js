const { Router } = require('express');
const authRoutes = require('./auth.routes');
const applicationRoutes = require('./application.routes');

const router = Router();

router.get('/health', (_req, res) => res.json({ success: true, data: { status: 'ok' } }));
router.use('/auth', authRoutes);
router.use('/applications', applicationRoutes);

module.exports = router;
