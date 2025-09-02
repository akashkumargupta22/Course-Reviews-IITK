const router = require('express').Router();
const Rating = require('../models/Rating');

function auth(req, res) {
  if (!process.env.ADMIN_TOKEN) {
    res.status(500).json({ error: 'ADMIN_TOKEN not configured' });
    return false;
  }
  const token = req.header('x-admin-token');
  if (!token || token !== process.env.ADMIN_TOKEN) {
    res.status(401).json({ error: 'Unauthorized' });
    return false;
  }
  return true;
}

router.delete('/reset-ratings', async (req, res) => {
  try {
    if (!auth(req, res)) return;
    const result = await Rating.deleteMany({});
    res.json({ ok: true, deletedCount: result.deletedCount || 0 });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to reset ratings' });
  }
});

router.get('/stats', async (req, res) => {
  try {
    if (!auth(req, res)) return;
    const counts = await Promise.all([
      require('../models/Course').countDocuments(),
      require('../models/Professor').countDocuments(),
      Rating.countDocuments(),
    ]);
    res.json({ courses: counts[0], professors: counts[1], ratings: counts[2] });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

module.exports = router;