import { NextFunction, Request, Response } from 'express';
import {
  AssignEmployeesInput,
  AssignManagerInput,
  CreateDepartmentInput,
  ListDepartmentsQuery,
  UpdateDepartmentInput,
} from './department.schema.js';
import * as departmentService from './department.service.js';

export async function createDepartmentController(
  req: Request<unknown, unknown, CreateDepartmentInput>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const department = await departmentService.createDepartment(req.body);
    res.status(201).json({ success: true, data: department });
  } catch (error) {
    next(error);
  }
}

export async function listDepartmentsController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await departmentService.listDepartments(
      req.query as unknown as ListDepartmentsQuery,
      req.user!,
    );
    res.status(200).json({ success: true, data: result.items, pagination: result.pagination });
  } catch (error) {
    next(error);
  }
}

export async function getDepartmentController(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const department = await departmentService.getDepartmentById(req.params.id, req.user!);
    res.status(200).json({ success: true, data: department });
  } catch (error) {
    next(error);
  }
}

export async function updateDepartmentController(
  req: Request<{ id: string }, unknown, UpdateDepartmentInput>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const department = await departmentService.updateDepartment(req.params.id, req.body);
    res.status(200).json({ success: true, data: department });
  } catch (error) {
    next(error);
  }
}

export async function assignManagerController(
  req: Request<{ id: string }, unknown, AssignManagerInput>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const department = await departmentService.assignDepartmentManager(
      req.params.id,
      req.body.managerId,
    );
    res.status(200).json({ success: true, data: department });
  } catch (error) {
    next(error);
  }
}

export async function assignEmployeesController(
  req: Request<{ id: string }, unknown, AssignEmployeesInput>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await departmentService.assignEmployeesToDepartment(
      req.params.id,
      req.body.employeeIds,
    );
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function deleteDepartmentController(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await departmentService.deleteDepartment(req.params.id);
    res.status(200).json({ success: true, message: 'Department deleted successfully' });
  } catch (error) {
    next(error);
  }
}
