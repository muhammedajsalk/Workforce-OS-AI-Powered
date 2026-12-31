import { NextFunction, Request, Response } from 'express';
import {
  GetMyAttendanceQuery,
  ListAllAttendanceQuery,
  ListCorrectionRequestsQuery,
} from './attendance.schema.js';
import {
  createCorrectionRequest,
  decideCorrectionRequest,
  decideDepartmentCorrectionRequest,
  getMyAttendance,
  listAllAttendance,
  listAttendanceAuditLogs,
  listCorrectionRequests,
  listDepartmentAttendance,
  listDepartmentCorrectionRequests,
  recordAttendanceEvent,
} from './attendance.service.js';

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

export async function listAllAttendanceHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const records = await listAllAttendance(req.query as ListAllAttendanceQuery);
    res.status(200).json({ data: records });
  } catch (error) {
    next(error);
  }
}

export async function createCorrectionRequestHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = await createCorrectionRequest(
      { userId: req.user!.id, employeeId: req.user!.employeeId, role: req.user!.role },
      req.body,
    );
    res.status(201).json({ data });
  } catch (error) {
    next(error);
  }
}

export async function listCorrectionRequestsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = await listCorrectionRequests(req.query as ListCorrectionRequestsQuery);
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
}

export async function decideCorrectionRequestHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = await decideCorrectionRequest(
      { userId: req.user!.id, employeeId: req.user!.employeeId, role: req.user!.role },
      String(req.params.id),
      req.body,
    );
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
}

export async function listAttendanceAuditHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = await listAttendanceAuditLogs();
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
}

export async function listDepartmentAttendanceHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = await listDepartmentAttendance(
      req.user!.departmentId,
      req.query as ListAllAttendanceQuery,
    );
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
}

export async function listDepartmentCorrectionRequestsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = await listDepartmentCorrectionRequests(
      req.user!.departmentId,
      req.query as ListCorrectionRequestsQuery,
    );
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
}

export async function decideDepartmentCorrectionRequestHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = await decideDepartmentCorrectionRequest(
      {
        userId: req.user!.id,
        employeeId: req.user!.employeeId,
        role: req.user!.role,
        departmentId: req.user!.departmentId,
      },
      String(req.params.id),
      req.body,
    );
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
}
