import * as auditService from './audit.service.js';

export async function listLogs(req, res, next) {
  try {
    const { page, limit, action, companyId } = req.query;
    const result = await auditService.listAuditLogs({
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20,
      action,
      companyId
    });

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (err) {
    next(err);
  }
}
