const { prisma } = require('../config/db');

// Get all blogs
exports.getAllBlogs = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (page - 1) * limit;

    // Build where clause
    let where = { published: true };
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } }
      ];
    }

    // Get blogs
    const blogs = await prisma.blog.findMany({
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
    const total = await prisma.blog.count({ where });

    res.status(200).json({
      success: true,
      count: blogs.length,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total
      },
      data: blogs
    });
  } catch (error) {
    next(error);
  }
};

// Get blog by slug
exports.getBlogBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;

    const blog = await prisma.blog.findUnique({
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

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    res.status(200).json({
      success: true,
      data: blog
    });
  } catch (error) {
    next(error);
  }
};

// Create a new blog
exports.createBlog = async (req, res, next) => {
  try {
    const { title, slug, content, excerpt, featured, published, metaTitle, metaDesc, metaImage } = req.body;
    const authorId = req.user.id;

    // Check if slug already exists
    const existingBlog = await prisma.blog.findUnique({
      where: { slug }
    });

    if (existingBlog) {
      return res.status(400).json({
        success: false,
        message: 'A blog with this slug already exists'
      });
    }

    // Create blog
    const blog = await prisma.blog.create({
      data: {
        title,
        slug,
        content,
        excerpt,
        featured: featured || false,
        published: published || false,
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
      message: 'Blog created successfully',
      data: blog
    });
  } catch (error) {
    next(error);
  }
};

// Update a blog
exports.updateBlog = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, slug, content, excerpt, featured, published, metaTitle, metaDesc, metaImage } = req.body;

    // Check if blog exists
    const existingBlog = await prisma.blog.findUnique({
      where: { id }
    });

    if (!existingBlog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    // Check if user is authorized to update this blog
    if (existingBlog.authorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this blog'
      });
    }

    // Check if new slug already exists (if slug is being changed)
    if (slug && slug !== existingBlog.slug) {
      const slugExists = await prisma.blog.findUnique({
        where: { slug }
      });

      if (slugExists) {
        return res.status(400).json({
          success: false,
          message: 'A blog with this slug already exists'
        });
      }
    }

    // Update blog
    const updatedBlog = await prisma.blog.update({
      where: { id },
      data: {
        title,
        slug,
        content,
        excerpt,
        featured,
        published,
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
      message: 'Blog updated successfully',
      data: updatedBlog
    });
  } catch (error) {
    next(error);
  }
};

// Delete a blog
exports.deleteBlog = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if blog exists
    const existingBlog = await prisma.blog.findUnique({
      where: { id }
    });

    if (!existingBlog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    // Check if user is authorized to delete this blog
    if (existingBlog.authorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this blog'
      });
    }

    // Delete blog
    await prisma.blog.delete({
      where: { id }
    });

    res.status(200).json({
      success: true,
      message: 'Blog deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Get all blogs for admin (including unpublished)
exports.getAdminBlogs = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (page - 1) * limit;

    // Build where clause
    let where = {};
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } }
      ];
    }

    // Get blogs
    const blogs = await prisma.blog.findMany({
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
    const total = await prisma.blog.count({ where });

    res.status(200).json({
      success: true,
      count: blogs.length,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total
      },
      data: blogs
    });
  } catch (error) {
    next(error);
  }
};