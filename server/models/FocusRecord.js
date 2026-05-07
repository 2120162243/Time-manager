const mongoose = require('mongoose');

const focusRecordSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  duration: { type: Number, required: true }, // in minutes
  type: { type: String, enum: ['pomodoro', 'custom', 'long_break', 'short_break'], default: 'pomodoro' },
  task_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },
  description: String,
  created_at: { type: Date, default: Date.now }
});

focusRecordSchema.index({ user_id: 1, created_at: -1 });

module.exports = mongoose.model('FocusRecord', focusRecordSchema);
