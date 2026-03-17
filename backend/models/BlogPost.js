const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  authorName: String,
  authorRole: String,
  title: { type: String, required: true },
  content: { type: String, required: true },
  excerpt: String,
  category: { type: String, enum: ['disease', 'prevention', 'lifestyle', 'nutrition', 'mental_health', 'general'], default: 'general' },
  tags: [String],
  image: String,
  likes: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  published: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('BlogPost', blogSchema);
