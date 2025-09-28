const express = require('express');
const {
  getUserResumes,
  getResumeById,
  createResume,
  updateResume,
  deleteResume
} = require('../controllers/resumeController');
const { protect } = require('../middleware/auth');
const router = express.Router();

// All routes are protected
router.get('/', protect, getUserResumes);
router.get('/:id', protect, getResumeById);
router.post('/', protect, createResume);
router.put('/:id', protect, updateResume);
router.delete('/:id', protect, deleteResume);

module.exports = router;