const mongoose = require('mongoose');

const ProfessorSchema = new mongoose.Schema({
  displayName: { type: String, required: true },  
  slug: { type: String, required: true, unique: true }, 
  rolesSeen: [{ type: String }],                  
  createdAt: { type: Date, default: Date.now },
});

ProfessorSchema.index({ displayName: 1 });

module.exports = mongoose.model('Professor', ProfessorSchema);