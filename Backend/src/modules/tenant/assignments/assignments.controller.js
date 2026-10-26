import * as assignmentService from './assignments.service.js';

export async function createAssignment(req, res, next) {
  try {
    const result = await assignmentService.createAssignment(req.tenantDb, req.body);
    res.status(201).json({
      success: true,
      message: 'Assignment created successfully',
      data: { assignment: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function listAssignments(req, res, next) {
  try {
    const result = await assignmentService.listAssignments(req.tenantDb, req.query);
    res.status(200).json({
      success: true,
      data: { items: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function getAssignment(req, res, next) {
  try {
    const result = await assignmentService.getAssignmentById(req.tenantDb, req.params.id);
    res.status(200).json({
      success: true,
      data: { assignment: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function updateAssignment(req, res, next) {
  try {
    const result = await assignmentService.updateAssignment(req.tenantDb, req.params.id, req.body);
    res.status(200).json({
      success: true,
      data: { assignment: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteAssignment(req, res, next) {
  try {
    await assignmentService.deleteAssignment(req.tenantDb, req.params.id);
    res.status(200).json({
      success: true,
      message: 'Assignment deleted successfully'
    });
  } catch (err) {
    next(err);
  }
}
