import { NextFunction, Request, Response } from 'express';
import {
  assignShiftToEmployee,
  createHoliday,
  createShift,
  deleteHoliday,
  getOrgSettings,
  listEmployeeShiftAssignments,
  listHolidays,
  listShifts,
  updateOrgSettings,
  updateShift,
} from './shift.service.js';

export async function getOrgSettingsHandler(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await getOrgSettings();
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function updateOrgSettingsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await updateOrgSettings(req.body);
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function listShiftsHandler(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await listShifts();
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function createShiftHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await createShift(req.body);
    res.status(201).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function updateShiftHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await updateShift(String(req.params.id), req.body);
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function assignShiftHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await assignShiftToEmployee(req.body);
    res.status(201).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function listEmployeeShiftsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await listEmployeeShiftAssignments(String(req.params.employeeId));
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function listHolidaysHandler(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await listHolidays();
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function createHolidayHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await createHoliday(req.body);
    res.status(201).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function deleteHolidayHandler(req: Request, res: Response, next: NextFunction) {
  try {
    await deleteHoliday(String(req.params.id));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
