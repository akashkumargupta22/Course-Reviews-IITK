const mongoose = require('mongoose');

const CourseSchema = new mongoose.Schema({
  code: { type: String, required: true },      
  name: { type: String, required: true },         
  branch: { type: String, required: true },       
  professorIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Professor' }],
  createdAt: { type: Date, default: Date.now },
});

CourseSchema.index({ code: 1, branch: 1 }, { unique: true });
CourseSchema.index({ name: 'text', code: 'text' });

module.exports = mongoose.model('Course', CourseSchema);