// server/routes/professors.js
const router = require('express').Router();
const mongoose = require('mongoose');
const Professor = require('../models/Professor');
const Rating = require('../models/Rating');

// GET /api/professors?query=&sort=&page=&limit=
router.get('/', async (req, res) => {
  try {
    const { query = '', sort = 'rating_desc' } = req.query;
    const page = Number(req.query.page || 1);
    const limit = Math.min(200, Number(req.query.limit || 20));
    const skip = (page - 1) * limit;

    const match = {};
    if (query) match.displayName = { $regex: query, $options: 'i' };

    const sortStage =
      {
        rating_desc: { avgOverall: -1, ratingCount: -1, displayName: 1 },
        count_desc: { ratingCount: -1, avgOverall: -1, displayName: 1 },
        name_asc: { displayName: 1 },
      }[sort] || { avgOverall: -1 };

    const pipeline = [
      { $match: match },
      {
        $lookup: {
          from: 'ratings',
          localField: '_id',
          foreignField: 'professorId',
          as: 'r',
        },
      },
      {
        $addFields: {
          ratingCount: { $size: '$r' },
          avgOverall: {
            $cond: [{ $gt: [{ $size: '$r' }, 0] }, { $round: [{ $avg: '$r.overall' }, 2] }, 0],
          },
        },
      },
      { $project: { r: 0 } },
      { $sort: sortStage },
      { $skip: skip },
      { $limit: limit },
    ];

    const data = await Professor.aggregate(pipeline);
    res.json({ data, page, limit });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch professors' });
  }
});

// GET /api/professors/:id -> professor + summary + recent ratings
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // 1) Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid professor id' });
    }

    // 2) Fetch prof with summary
    const [prof] = await Professor.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(id) } },
      {
        $lookup: {
          from: 'ratings',
          localField: '_id',
          foreignField: 'professorId',
          as: 'r',
        },
      },
      {
        $addFields: {
          ratingCount: { $size: '$r' },
          avgOverall: {
            $cond: [{ $gt: [{ $size: '$r' }, 0] }, { $round: [{ $avg: '$r.overall' }, 2] }, 0],
          },
        },
      },
      { $project: { r: 0 } },
    ]);

    if (!prof) return res.status(404).json({ error: 'Professor not found' });

    // 3) Recent ratings
    const recentRatings = await Rating.find({ professorId: id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    res.json({ professor: prof, recentRatings, ratingCount: prof.ratingCount ?? 0 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch professor' });
  }
});

module.exports = router;