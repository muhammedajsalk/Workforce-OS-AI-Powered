import { NextFunction, Request, Response } from 'express';
import { AttendanceReportQuery, getAttendanceReport } from './attendance.reports.js';
import {
  GetMyAttendanceQuery,
  ListAllAttendanceQuery,
  ListCorrectionRequestsQuery,
} from './attendance.schema.js';
import {
  createCorrectionRequest,
  createGeofence,
  decideCorrectionRequest,
  decideDepartmentCorrectionRequest,
  getMyAttendance,
  issueOfficeQrToken,
  listAllAttendance,
  listAttendanceAuditLogs,
  listCorrectionRequests,
  listDepartmentAttendance,
  listDepartmentCorrectionRequests,
  listEmployeeDevices,
  listGeofences,
  listSecurityFlags,
  recordAttendanceEvent,
  reviewSecurityFlag,
  updateDeviceApproval,
  verifyQrScanAndRecord,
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

export async function verifyQrScanHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await verifyQrScanAndRecord(
      { userId: req.user!.id, employeeId: req.user!.employeeId, role: req.user!.role },
      req.body,
    );
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function issueQrTokenHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = issueOfficeQrToken(req.body?.officeId || 'HQ');
    res.status(201).json({ data });
  } catch (error) {
    next(error);
  }
}

export async function listGeofencesHandler(_req: Request, res: Response, next: NextFunction) {
  try {
    res.status(200).json({ data: await listGeofences() });
  } catch (error) {
    next(error);
  }
}

export async function createGeofenceHandler(req: Request, res: Response, next: NextFunction) {
  try {
    res.status(201).json({ data: await createGeofence(req.body) });
  } catch (error) {
    next(error);
  }
}

export async function listDevicesHandler(_req: Request, res: Response, next: NextFunction) {
  try {
    res.status(200).json({ data: await listEmployeeDevices() });
  } catch (error) {
    next(error);
  }
}

export async function updateDeviceHandler(req: Request, res: Response, next: NextFunction) {
  try {
    res.status(200).json({
      data: await updateDeviceApproval(String(req.params.id), Boolean(req.body.isApproved)),
    });
  } catch (error) {
    next(error);
  }
}

export async function listSecurityFlagsHandler(_req: Request, res: Response, next: NextFunction) {
  try {
    res.status(200).json({ data: await listSecurityFlags() });
  } catch (error) {
    next(error);
  }
}

export async function reviewSecurityFlagHandler(req: Request, res: Response, next: NextFunction) {
  try {
    res.status(200).json({
      data: await reviewSecurityFlag(
        req.user!.id,
        String(req.params.id),
        req.body.status,
      ),
    });
  } catch (error) {
    next(error);
  }
}

export async function getAttendanceReportHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await getAttendanceReport(
      {
        userId: req.user!.id,
        role: req.user!.role,
        employeeId: req.user!.employeeId,
        departmentId: req.user!.departmentId,
      },
      req.query as AttendanceReportQuery,
    );
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
}
