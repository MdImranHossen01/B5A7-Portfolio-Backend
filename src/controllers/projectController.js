const { prisma } = require('../config/db');

// Get all projects
exports.getAllProjects = async (req, res, next) => {
  try {
    const { featured } = req.query;

    // Build where clause
    let where = {};
    
    if (featured === 'true') {
      where.featured = true;
    }

    // Get projects
    const projects = await prisma.project.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: {
            id: true,
            username: true
          }
        }
      }
    });

    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects
    });
  } catch (error) {
    next(error);
  }
};

// Get project by slug
exports.getProjectBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;

    const project = await prisma.project.findUnique({
      where: { slug },
      include: {
        author: {
          select: {
            id: true,
            username: true
          }
        }
      }
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    res.status(200).json({
      success: true,
      data: project
    });
  } catch (error) {
    next(error);
  }
};

// Create a new project
exports.createProject = async (req, res, next) => {
  try {
    const { title, slug, description, content, imageUrl, projectUrl, liveUrl, featured, metaTitle, metaDesc, metaImage } = req.body;
    const authorId = req.user.id;

    // Check if slug already exists
    const existingProject = await prisma.project.findUnique({
      where: { slug }
    });

    if (existingProject) {
      return res.status(400).json({
        success: false,
        message: 'A project with this slug already exists'
      });
    }

    // Create project
    const project = await prisma.project.create({
      data: {
        title,
        slug,
        description,
        content,
        imageUrl,
        projectUrl,
        liveUrl,
        featured: featured || false,
        metaTitle,
        metaDesc,
        metaImage,
        authorId
      },
      include: {
        author: {
          select: {
            id: true,
            username: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project
    });
  } catch (error) {
    next(error);
  }
};

// Update a project
exports.updateProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, slug, description, content, imageUrl, projectUrl, liveUrl, featured, metaTitle, metaDesc, metaImage } = req.body;

    // Check if project exists
    const existingProject = await prisma.project.findUnique({
      where: { id }
    });

    if (!existingProject) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Check if user is authorized to update this project
    if (existingProject.authorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this project'
      });
    }

    // Check if new slug already exists (if slug is being changed)
    if (slug && slug !== existingProject.slug) {
      const slugExists = await prisma.project.findUnique({
        where: { slug }
      });

      if (slugExists) {
        return res.status(400).json({
          success: false,
          message: 'A project with this slug already exists'
        });
      }
    }

    // Update project
    const updatedProject = await prisma.project.update({
      where: { id },
      data: {
        title,
        slug,
        description,
        content,
        imageUrl,
        projectUrl,
        liveUrl,
        featured,
        metaTitle,
        metaDesc,
        metaImage
      },
      include: {
        author: {
          select: {
            id: true,
            username: true
          }
        }
      }
    });

    res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      data: updatedProject
    });
  } catch (error) {
    next(error);
  }
};

// Delete a project
exports.deleteProject = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if project exists
    const existingProject = await prisma.project.findUnique({
      where: { id }
    });

    if (!existingProject) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Check if user is authorized to delete this project
    if (existingProject.authorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this project'
      });
    }

    // Delete project
    await prisma.project.delete({
      where: { id }
    });

    res.status(200).json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Get all projects for admin
exports.getAdminProjects = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (page - 1) * limit;

    // Build where clause
    let where = {};
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } }
      ];
    }

    // Get projects
    const projects = await prisma.project.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: parseInt(skip),
      take: parseInt(limit),
      include: {
        author: {
          select: {
            id: true,
            username: true
          }
        }
      }
    });

    // Get total count for pagination
    const total = await prisma.project.count({ where });

    res.status(200).json({
      success: true,
      count: projects.length,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total
      },
      data: projects
    });
  } catch (error) {
    next(error);
  }
};