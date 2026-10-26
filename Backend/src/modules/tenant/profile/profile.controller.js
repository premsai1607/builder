export async function getCompanyProfile(req, res, next) {
  try {
    const [userCount, projectCount, deptCount] = await Promise.all([
      req.tenantDb.user.count(),
      req.tenantDb.project.count(),
      req.tenantDb.department.count()
    ]);

    res.status(200).json({
      success: true,
      data: {
        company: {
          name: req.company.name,
          slug: req.company.slug,
          description: req.company.description,
          plan: req.company.plan,
          maxUsers: req.company.maxUsers,
          createdAt: req.company.createdAt
        },
        usage: {
          currentUsers: userCount,
          maxUsers: req.company.maxUsers,
          totalProjects: projectCount,
          totalDepartments: deptCount
        }
      }
    });
  } catch (err) {
    next(err);
  }
}
