import { NextFunction, Request, Response } from 'express';
import { GetMyAttendanceQuery } from './attendance.schema.js';
import { getMyAttendance, recordAttendanceEvent } from './attendance.service.js';

export async function createAttendanceEventHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await recordAttendanceEvent(
      {
        userId: req.user!.id,
        employeeId: req.user!.employeeId,
        role: req.user!.role,
      },
      req.body.eventType,
    );
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function checkInHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await recordAttendanceEvent(
      {
        userId: req.user!.id,
        employeeId: req.user!.employeeId,
        role: req.user!.role,
      },
      'IN',
    );
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function checkOutHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await recordAttendanceEvent(
      {
        userId: req.user!.id,
        employeeId: req.user!.employeeId,
        role: req.user!.role,
      },
      'OUT',
    );
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getMyAttendanceHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const records = await getMyAttendance(
      {
        userId: req.user!.id,
        employeeId: req.user!.employeeId,
        role: req.user!.role,
      },
      req.query as GetMyAttendanceQuery,
    );
    res.status(200).json({ data: records });
  } catch (error) {
    next(error);
  }
}
