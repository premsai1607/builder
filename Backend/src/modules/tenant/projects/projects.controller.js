import * as projectService from './projects.service.js';

export async function createProject(req, res, next) {
  try {
    const result = await projectService.createProject(req.tenantDb, req.body);
    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: { project: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function listProjects(req, res, next) {
  try {
    const result = await projectService.listProjects(req.tenantDb, req.query);
    res.status(200).json({
      success: true,
      data: { projects: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function getProject(req, res, next) {
  try {
    const result = await projectService.getProjectById(req.tenantDb, req.params.id);
    res.status(200).json({
      success: true,
      data: { project: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function updateProject(req, res, next) {
  try {
    const result = await projectService.updateProject(req.tenantDb, req.params.id, req.body);
    res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      data: { project: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteProject(req, res, next) {
  try {
    const result = await projectService.deleteProject(req.tenantDb, req.params.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
