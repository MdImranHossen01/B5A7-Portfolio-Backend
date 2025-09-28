const express = require('express');
const {
  getAllProjects,
  getProjectBySlug,
  createProject,
  updateProject,
  deleteProject,
  getAdminProjects
} = require('../controllers/projectController');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

// Public routes
router.get('/', getAllProjects);
router.get('/slug/:slug', getProjectBySlug);

// Protected routes
router.post('/', protect, authorize('ADMIN'), createProject);
router.put('/:id', protect, authorize('ADMIN'), updateProject);
router.delete('/:id', protect, authorize('ADMIN'), deleteProject);
router.get('/admin/all', protect, authorize('ADMIN'), getAdminProjects);

module.exports = router;