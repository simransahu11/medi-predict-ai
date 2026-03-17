const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const BlogPost = require('../models/BlogPost');

// Get all published posts
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    const query = { published: true };
    if (category && category !== 'all') query.category = category;
    if (search) query.$or = [{ title: new RegExp(search, 'i') }, { content: new RegExp(search, 'i') }];
    const posts = await BlogPost.find(query).sort({ createdAt: -1 }).limit(20);
    res.json(posts);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get single post
router.get('/:id', async (req, res) => {
  try {
    const post = await BlogPost.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true });
    if (!post) return res.status(404).json({ message: 'Not found' });
    res.json(post);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Create post (doctor or admin)
router.post('/', protect, async (req, res) => {
  try {
    if (!['doctor', 'admin'].includes(req.user.role)) return res.status(403).json({ message: 'Only doctors/admins can post' });
    const post = await BlogPost.create({
      ...req.body,
      authorId: req.user._id,
      authorName: req.user.name,
      authorRole: req.user.role
    });
    res.status(201).json(post);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Like a post
router.post('/:id/like', protect, async (req, res) => {
  try {
    const post = await BlogPost.findByIdAndUpdate(req.params.id, { $inc: { likes: 1 } }, { new: true });
    res.json(post);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Update post
router.put('/:id', protect, async (req, res) => {
  try {
    const post = await BlogPost.findOneAndUpdate(
      { _id: req.params.id, authorId: req.user._id },
      req.body, { new: true }
    );
    res.json(post);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Delete post
router.delete('/:id', protect, async (req, res) => {
  try {
    await BlogPost.findOneAndDelete({ _id: req.params.id, authorId: req.user._id });
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
