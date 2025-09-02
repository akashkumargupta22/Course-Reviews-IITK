const router = require('express').Router();
const Rating = require('../models/Rating');
const Course = require('../models/Course');

function valid(a) {
  return a && [a.teaching, a.grading, a.assignments, a.difficulty].every(
    n => Number.isFinite(n) && n >= 1 && n <= 5
  );
}
function overall(a) {
  return Number((((a.teaching + a.grading + a.assignments + a.difficulty) / 4)).toFixed(2));
}

router.post('/', async (req, res) => {
  try {
    const { courseId, professorIds = [], aspects, comment, wouldTakeAgain, semester, branch } = req.body;
    if (!courseId || !valid(aspects)) {
      return res.status(400).json({ error: 'courseId and valid aspects (1-5) are required' });
    }

    // If no professors were selected, default to ALL professors of that course.
    // This ensures professor stats update as expected.
    const course = await Course.findById(courseId).select('professorIds').lean();
    let profIds = Array.isArray(professorIds) ? professorIds.filter(Boolean) : [];
    if (profIds.length === 0) {
      if (course?.professorIds?.length) {
        profIds = course.professorIds.map(id => id.toString());
      } else {
        // No profs mapped to the course → we’ll save a course-only rating.
        profIds = [null];
      }
    }

    const base = {
      aspects,
      overall: overall(aspects),
      comment: comment?.toString()?.slice(0, 1000) || undefined,
      wouldTakeAgain: typeof wouldTakeAgain === 'boolean' ? wouldTakeAgain : null,
      semester: semester || null,
      branch: branch || null,
      userHash: req.headers['x-fp'] || null,
    };

    const docs = profIds.map(pId => ({
      ...base,
      courseId,
      professorId: pId || undefined,
    }));

    const created = await Rating.insertMany(docs);
    res.status(201).json({ created: created.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to submit rating' });
  }
});

module.exports = router;