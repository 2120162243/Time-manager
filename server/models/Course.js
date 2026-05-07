const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  teacher: String,
  location: String,
  day_of_week: { type: Number, required: true, min: 1, max: 7 },
  start_section: { type: Number, required: true },
  end_section: { type: Number, required: true },
  week_pattern: String, // e.g., "1-16" or "1,3,5"
  created_at: { type: Date, default: Date.now }
});

courseSchema.index({ user_id: 1, day_of_week: 1 });

module.exports = mongoose.model('Course', courseSchema);
