# MongoDB Collections

Database: `workforce_os`

Use MongoDB Atlas and Mongoose. Collection schemas should be implemented incrementally and validated at both the request and database layers.

## Collections

### `users`
Authentication identity: `email` (unique), `passwordHash`, `role`, `employeeId`, `isActive`, `lastLoginAt`, timestamps. Store refresh tokens hashed; consider a separate sessions collection for multiple devices.

### `employees`
Employee profile: `employeeCode` (unique), `name`, `email`, `departmentId`, `designation`, `joiningDate`, `employmentStatus`, `managerId`, `userId`, timestamps.

### `departments`
`name`, `code` (unique), `managerIds`, `isActive`, timestamps. Use a consistent ID type for manager references.

### `attendance`
`employeeId`, `departmentId`, `attendanceDate` (`YYYY-MM-DD` in the configured business timezone), `checkInAt`, `checkOutAt`, `status`, `source`, `totalMinutes`, timestamps. Enforce unique `{ employeeId, attendanceDate }` for the single-record-per-day MVP.

### `leaveRequests`
`employeeId`, `departmentId`, `leaveType`, `startDate`, `endDate`, `totalDays`, `reason`, `status`, `reviewedBy`, `reviewedAt`, timestamps.

### `attendanceCorrectionRequests`
`attendanceId`, `employeeId`, `departmentId`, requested check-in/out values, `reason`, `status`, reviewer fields, timestamps. Preserve old attendance values in audit history when a correction is applied.

### `documents`
Document metadata: `fileName`, `mimeType`, `storageProvider`, `storageKey`, `storageUrl` (if safe to expose), `uploadedBy`, `accessLevel`, `processingStatus`, timestamps. Store original files in object storage, not MongoDB documents.

### `documentChunks`
`documentId`, `chunkIndex`, `content`, `embedding`, `pageNumber`, metadata. Embedding dimensions must match the configured embedding model. Retrieval must apply document access restrictions.

### `conversations`
`userId`, `title`, `messages`, `archivedAt`, timestamps. Keep message size bounded; use a separate messages collection if conversations become large.

### `approvals`
`requestedBy`, `assignedTo`, `departmentId`, `actionType`, `resourceType`, `resourceId`, validated `payload`, `status`, `decision`, timestamps. Prevent duplicate execution.

### `auditLogs`
`actorUserId`, `action`, `resourceType`, `resourceId`, `status`, `requestId`, limited metadata, timestamps. Treat as append-only for normal application users.

### `systemSettings`
One settings document for `companyName`, `timezone`, work schedule, late threshold, working days, and `updatedBy`.

## Relationships

- User optionally links to one employee profile.
- Employee belongs to a department.
- Employee may report to a manager.
- Attendance and requests reference an employee and department.
- Documents reference an uploader.
- Chunks reference a document.
- Conversations reference a user.
- Approvals reference requester and reviewer.
- Audit logs reference an actor where available.

## Index strategy

Create indexes for actual query patterns. Initial candidates:
- `users.email`: unique
- `employees.employeeCode`: unique
- `employees.email`: unique if business rules require
- `employees.departmentId`
- `attendance`: unique `{ employeeId: 1, attendanceDate: 1 }`
- `attendance`: `{ departmentId: 1, attendanceDate: 1 }`
- `leaveRequests`: `{ employeeId: 1, status: 1 }`
- `approvals`: `{ assignedTo: 1, status: 1 }`
- `auditLogs`: `{ resourceType: 1, resourceId: 1, createdAt: -1 }`

Review indexes using explain plans and real workload. Avoid adding every possible index.

## Data rules

- Store instants as UTC dates.
- Derive business attendance date using the configured timezone.
- Never accept the authoritative check-in time from the browser.
- Soft-deactivate employees rather than deleting historical records.
- Validate references and business rules in services.
- Keep secrets and unnecessary personal data out of documents and logs.
