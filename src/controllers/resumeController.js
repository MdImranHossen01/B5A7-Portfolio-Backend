const { prisma } = require('../config/db');

// Get all resumes for a user
exports.getUserResumes = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const resumes = await prisma.resume.findMany({
      where: { authorId: userId },
      orderBy: { createdAt: 'desc' }
    });

    res.status(200).json({
      success: true,
      count: resumes.length,
      data: resumes
    });
  } catch (error) {
    next(error);
  }
};

// Get a specific resume
exports.getResumeById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const resume = await prisma.resume.findUnique({
      where: { id }
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    // Check if user is authorized to access this resume
    if (resume.authorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this resume'
      });
    }

    res.status(200).json({
      success: true,
      data: resume
    });
  } catch (error) {
    next(error);
  }
};

// Create a new resume
exports.createResume = async (req, res, next) => {
  try {
    const { title, data } = req.body;
    const authorId = req.user.id;

    // Create resume
    const resume = await prisma.resume.create({
      data: {
        title,
        data,
        authorId
      }
    });

    res.status(201).json({
      success: true,
      message: 'Resume created successfully',
      data: resume
    });
  } catch (error) {
    next(error);
  }
};

// Update a resume
exports.updateResume = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, data } = req.body;

    // Check if resume exists
    const existingResume = await prisma.resume.findUnique({
      where: { id }
    });

    if (!existingResume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    // Check if user is authorized to update this resume
    if (existingResume.authorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this resume'
      });
    }

    // Update resume
    const updatedResume = await prisma.resume.update({
      where: { id },
      data: {
        title,
        data
      }
    });

    res.status(200).json({
      success: true,
      message: 'Resume updated successfully',
      data: updatedResume
    });
  } catch (error) {
    next(error);
  }
};

// Delete a resume
exports.deleteResume = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if resume exists
    const existingResume = await prisma.resume.findUnique({
      where: { id }
    });

    if (!existingResume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    // Check if user is authorized to delete this resume
    if (existingResume.authorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this resume'
      });
    }

    // Delete resume
    await prisma.resume.delete({
      where: { id }
    });

    res.status(200).json({
      success: true,
      message: 'Resume deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};