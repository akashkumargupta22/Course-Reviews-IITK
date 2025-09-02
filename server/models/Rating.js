const mongoose = require('mongoose');

const RatingSchema = new mongoose.Schema({
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  professorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Professor' }, 
  aspects: {
    teaching: { type: Number, min: 1, max: 5, required: true },
    grading: { type: Number, min: 1, max: 5, required: true },
    assignments: { type: Number, min: 1, max: 5, required: true },
    difficulty: { type: Number, min: 1, max: 5, required: true },
  },
  overall: { type: Number, min: 1, max: 5 }, 
  wouldTakeAgain: { type: Boolean, default: null },
  comment: { type: String, maxlength: 1000 },
  branch: String,      
  semester: String,     
  userHash: String,     
  createdAt: { type: Date, default: Date.now },
});

RatingSchema.index({ courseId: 1 });
RatingSchema.index({ professorId: 1 });
RatingSchema.pre('save', function(next) {
  const a = this.aspects;
  this.overall = Number(((a.teaching + a.grading + a.assignments + a.difficulty) / 4).toFixed(2));
  next();
});

module.exports = mongoose.model('Rating', RatingSchema);