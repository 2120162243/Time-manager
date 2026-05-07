const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  progress: { type: Number, default: 0, min: 0, max: 100 },
  deadline: Date,
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

goalSchema.index({ user_id: 1, progress: 1 });

module.exports = mongoose.model('Goal', goalSchema);
