// server/routes/courses.js
const router = require('express').Router();
const mongoose = require('mongoose');
const Course = require('../models/Course');
const Professor = require('../models/Professor');
const Rating = require('../models/Rating');

// GET /api/courses?query=&branch=&sort=&page=&limit=
router.get('/', async (req, res) => {
  try {
    const { query = '', branch, sort = 'rating_desc' } = req.query;
    const page = Number(req.query.page || 1);
    const limit = Math.min(200, Number(req.query.limit || 20));
    const skip = (page - 1) * limit;

    const match = {};
    if (branch) match.branch = branch;
    if (query) {
      match.$or = [
        { name: { $regex: query, $options: 'i' } },
        { code: { $regex: query, $options: 'i' } },
      ];
    }

    const sortStage =
      {
        rating_desc: { avgOverall: -1, ratingCount: -1, name: 1 },
        rating_asc: { avgOverall: 1, name: 1 },
        count_desc: { ratingCount: -1, avgOverall: -1, name: 1 },
        name_asc: { name: 1 },
      }[sort] || { avgOverall: -1 };

    const pipeline = [
      { $match: match },
      {
        $lookup: {
          from: 'ratings',
          localField: '_id',
          foreignField: 'courseId',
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
      {
        $lookup: {
          from: 'professors',
          localField: 'professorIds',
          foreignField: '_id',
          as: 'professors',
          pipeline: [{ $project: { displayName: 1 } }],
        },
      },
      { $project: { r: 0 } },
      { $sort: sortStage },
      { $skip: skip },
      { $limit: limit },
    ];

    const data = await Course.aggregate(pipeline);
    res.json({ data, page, limit });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
});

// GET /api/courses/:id -> course + professors + rating summary
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid course id' });
    }

    const [course] = await Course.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(id) } },
      {
        $lookup: {
          from: 'professors',
          localField: 'professorIds',
          foreignField: '_id',
          as: 'professors',
        },
      },
      {
        $lookup: {
          from: 'ratings',
          localField: '_id',
          foreignField: 'courseId',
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

    if (!course) return res.status(404).json({ error: 'Course not found' });

    res.json({ course, professors: course.professors });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch course' });
  }
});

// GET /api/courses/:id/ratings?page=&limit=
router.get('/:id/ratings', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid course id' });
    }
    const page = Number(req.query.page || 1);
    const limit = Math.min(100, Number(req.query.limit || 20));
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Rating.find({ courseId: id }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Rating.countDocuments({ courseId: id }),
    ]);

    res.json({ items, total, page, limit });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch ratings' });
  }
});

module.exports = router;