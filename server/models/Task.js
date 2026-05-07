const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  parent_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },
  title: { type: String, required: true },
  description: String,
  due_date: Date,
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  is_completed: { type: Boolean, default: false },
  completed_at: Date,
  repeat_type: { type: String, enum: ['none', 'daily', 'weekly', 'monthly', 'yearly'], default: 'none' },
  repeat_end_date: Date,
  estimated_minutes: { type: Number, default: 0 },
  actual_minutes: { type: Number, default: 0 },
  tags: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Tag' }],
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

taskSchema.index({ user_id: 1, is_completed: 1 });
taskSchema.index({ user_id: 1, due_date: 1 });

module.exports = mongoose.model('Task', taskSchema);
