# Leave Approval Workflow

## Submission

1. Employee submits leave type, dates, and reason.
2. API validates date range and required fields.
3. API checks for conflicting requests according to policy.
4. API stores the request as pending.
5. API assigns a reviewer according to configured approval rules.

## Review

1. Reviewer opens assigned requests.
2. API verifies reviewer assignment and permission.
3. Reviewer approves or rejects with an optional comment.
4. API updates request status and decision metadata.
5. API records an audit event.
6. Employee can view the decision.

## Security

Users may view their own requests. Reviewers may view only requests assigned to them or otherwise covered by explicit permissions. Never rely on frontend filtering.
