const { prisma } = require('../config/db');

// Get dashboard statistics
exports.getDashboardStats = async (req, res, next) => {
  try {
    // Get total counts
    const [totalBlogs, totalProjects, totalResumes, totalUsers] = await Promise.all([
      prisma.blog.count(),
      prisma.project.count(),
      prisma.resume.count(),
      prisma.user.count()
    ]);

    // Get recent blogs
    const recentBlogs = await prisma.blog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        author: {
          select: {
            id: true,
            username: true
          }
        }
      }
    });

    // Get recent projects
    const recentProjects = await prisma.project.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        author: {
          select: {
            id: true,
            username: true
          }
        }
      }
    });

    // Get blog stats by month (for the last 6 months)
    const blogStatsByMonth = await getStatsByMonth('blog');
    
    // Get project stats by month (for the last 6 months)
    const projectStatsByMonth = await getStatsByMonth('project');

    res.status(200).json({
      success: true,
      data: {
        counts: {
          blogs: totalBlogs,
          projects: totalProjects,
          resumes: totalResumes,
          users: totalUsers
        },
        recent: {
          blogs: recentBlogs,
          projects: recentProjects
        },
        charts: {
          blogsByMonth: blogStatsByMonth,
          projectsByMonth: projectStatsByMonth
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Helper function to get stats by month
async function getStatsByMonth(model) {
  const currentDate = new Date();
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(currentDate.getMonth() - 6);

  const stats = await prisma.$queryRaw`
    SELECT 
      DATE_TRUNC('month', "createdAt") as month,
      COUNT(*) as count
    FROM 
      ${model === 'blog' ? prisma._blog : prisma._project}
    WHERE 
      "createdAt" >= ${sixMonthsAgo}
    GROUP BY 
      DATE_TRUNC('month', "createdAt")
    ORDER BY 
      month ASC
  `;

  // Format the result
  return stats.map(item => ({
    month: item.month.toISOString().slice(0, 7), // Format as YYYY-MM
    count: parseInt(item.count)
  }));
}