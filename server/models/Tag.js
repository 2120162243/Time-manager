const mongoose = require('mongoose');

const tagSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  color: { type: String, default: '#3498db' },
  created_at: { type: Date, default: Date.now }
});

tagSchema.index({ user_id: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Tag', tagSchema);
