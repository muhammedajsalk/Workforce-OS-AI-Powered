import { NextFunction, Request, Response } from 'express';
import {
  CreateEmployeeInput,
  LinkUserAccountInput,
  ListEmployeesQuery,
  UpdateEmployeeInput,
  UpdateEmployeeStatusInput,
} from './employee.schema.js';
import * as employeeService from './employee.service.js';

export async function createEmployeeController(
  req: Request<unknown, unknown, CreateEmployeeInput>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const employee = await employeeService.createEmployee(req.body, req.user);
    res.status(201).json({ success: true, data: employee });
  } catch (error) {
    next(error);
  }
}

export async function listEmployeesController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await employeeService.listEmployees(
      req.query as unknown as ListEmployeesQuery,
      req.user!,
    );
    res.status(200).json({ success: true, data: result.items, pagination: result.pagination });
  } catch (error) {
    next(error);
  }
}

export async function getEmployeeController(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const employee = await employeeService.getEmployeeById(req.params.id, req.user!);
    res.status(200).json({ success: true, data: employee });
  } catch (error) {
    next(error);
  }
}

export async function updateEmployeeController(
  req: Request<{ id: string }, unknown, UpdateEmployeeInput>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const employee = await employeeService.updateEmployee(req.params.id, req.body, req.user);
    res.status(200).json({ success: true, data: employee });
  } catch (error) {
    next(error);
  }
}

export async function updateEmployeeStatusController(
  req: Request<{ id: string }, unknown, UpdateEmployeeStatusInput>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const employee = await employeeService.updateEmployeeStatus(req.params.id, req.body);
    res.status(200).json({ success: true, data: employee });
  } catch (error) {
    next(error);
  }
}

export async function linkUserAccountController(
  req: Request<{ id: string }, unknown, LinkUserAccountInput>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const employee = await employeeService.linkUserAccount(req.params.id, req.body.userId);
    res.status(200).json({ success: true, data: employee });
  } catch (error) {
    next(error);
  }
}

export async function deleteEmployeeController(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await employeeService.deleteEmployee(req.params.id);
    res.status(200).json({ success: true, message: 'Employee deleted successfully' });
  } catch (error) {
    next(error);
  }
}
