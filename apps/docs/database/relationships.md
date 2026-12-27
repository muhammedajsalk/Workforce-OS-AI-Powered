# Database Relationships

```mermaid
erDiagram
  USERS ||--o| EMPLOYEES : links
  DEPARTMENTS ||--o{ EMPLOYEES : contains
  EMPLOYEES ||--o{ ATTENDANCE : records
  EMPLOYEES ||--o{ LEAVE_REQUESTS : submits
  EMPLOYEES ||--o{ CORRECTION_REQUESTS : submits
  DOCUMENTS ||--o{ DOCUMENT_CHUNKS : contains
  USERS ||--o{ CONVERSATIONS : owns
  USERS ||--o{ AUDIT_LOGS : performs
  USERS ||--o{ APPROVALS : requests
```

## Reference conventions

Use MongoDB ObjectIds consistently for references unless a deliberate alternative is documented. Validate referenced records and enforce authorization before returning populated data.

## Important rules

- A user account may be linked to an employee profile.
- An employee belongs to one active department in the MVP.
- A manager may be assigned to one or more departments only if the product rules explicitly permit it.
- Department Managers must be scoped to assigned departments.
- Historical attendance and audit records must remain available after employee deactivation.
