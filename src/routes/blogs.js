const express = require('express');
const {
  getAllBlogs,
  getBlogBySlug,
  createBlog,
  updateBlog,
  deleteBlog,
  getAdminBlogs
} = require('../controllers/blogController');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

// Public routes
router.get('/', getAllBlogs);
router.get('/slug/:slug', getBlogBySlug);

// Protected routes
router.post('/', protect, authorize('ADMIN'), createBlog);
router.put('/:id', protect, authorize('ADMIN'), updateBlog);
router.delete('/:id', protect, authorize('ADMIN'), deleteBlog);
router.get('/admin/all', protect, authorize('ADMIN'), getAdminBlogs);

module.exports = router;