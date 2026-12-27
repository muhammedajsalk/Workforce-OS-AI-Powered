# MongoDB Indexing Strategy

## Principles

1. Index fields used frequently in filters, sorts, and joins/population patterns.
2. Use unique indexes for business identifiers that must not repeat.
3. Avoid unnecessary indexes because they increase write cost and storage.
4. Confirm index effectiveness with query explain plans.
5. Review indexes as features and query patterns evolve.

## Initial candidates

| Collection | Index |
|---|---|
| users | unique `email` |
| employees | unique `employeeCode` |
| employees | `departmentId`, `employmentStatus` |
| attendance | unique `{ employeeId: 1, attendanceDate: 1 }` |
| attendance | `{ departmentId: 1, attendanceDate: 1 }` |
| leaveRequests | `{ employeeId: 1, status: 1 }` |
| approvals | `{ assignedTo: 1, status: 1 }` |
| auditLogs | `{ resourceType: 1, resourceId: 1, createdAt: -1 }` |
| documentChunks | vector index configured for selected embedding dimensions |

## Operational notes

Create indexes through controlled deployment/startup migrations rather than relying on uncontrolled production auto-indexing. Test unique-index creation against existing data before deployment.
