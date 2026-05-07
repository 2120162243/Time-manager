const mongoose = require('mongoose');

const classroomMemorySchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course_name: { type: String, required: true },
  location: { type: String, required: true },
  usage_count: { type: Number, default: 1 }
});

classroomMemorySchema.index({ user_id: 1, course_name: 1 }, { unique: true });

module.exports = mongoose.model('ClassroomMemory', classroomMemorySchema);
