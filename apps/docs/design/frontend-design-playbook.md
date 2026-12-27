# Workforce OS — Frontend Design Playbook

**Document:** Frontend Design Standards  
**Version:** 1.0  
**Status:** Active  
**Project:** Workforce OS  
**Applies to:** Antigravity, Codex, Cursor, and all future contributors

---

# 1. Purpose

This document defines the visual identity, user experience, frontend architecture standards, and implementation guidelines for Workforce OS.

Every developer and AI coding agent must follow these standards when creating or modifying frontend components.

The objective is to build a professional enterprise workforce operations platform that looks and behaves like a carefully designed commercial product.

The interface must not look like a generic AI-generated dashboard or a prebuilt SaaS template.

## 1.1 Product Context

Workforce OS is an AI-powered workforce operations platform for a single organization.

It provides:

- Employee management.
- Department management.
- Attendance management.
- Workforce analytics.
- HR operations.
- AI workforce assistant.
- Company knowledge base.
- Approval workflows.
- Audit logs.

The platform is designed for administrators, HR managers, department managers, and employees.

## 1.2 Design Objectives

The interface must prioritize:

1. Professional appearance.
2. Clear information hierarchy.
3. Operational efficiency.
4. Consistent interactions.
5. Accessibility.
6. Responsive behaviour.
7. Maintainable frontend architecture.

Every design decision should support an actual user task.

---

# 2. Design Philosophy

## 2.1 Design Direction

**Modern Enterprise Operations Software**

The visual direction should communicate:

- Trust.
- Reliability.
- Clarity.
- Control.
- Efficiency.
- Professionalism.

The product should feel like mature enterprise software rather than a fashionable AI experiment.

## 2.2 Design Principles

### Principle 1: Function Before Decoration

Every component must have a purpose.

Avoid unnecessary visual elements that do not help users understand information or complete tasks.

### Principle 2: Information Hierarchy

Important information must be immediately visible.

Page titles, primary actions, key metrics, tables, and secondary information must have distinct visual priorities.

### Principle 3: Consistency

The same component must look and behave consistently across the application.

### Principle 4: Appropriate Information Density

Workforce management involves substantial operational data.

Avoid excessively spacious layouts that waste screen space. At the same time, avoid overcrowded interfaces.

### Principle 5: Predictable Interactions

Users should understand what happens when they click a button, submit a form, or change a filter.

### Principle 6: Real Product Behaviour

Design for actual backend integration, loading states, errors, permissions, and real data.

Do not create static screens that only look impressive in screenshots.

---

# 3. Visual Identity

## 3.1 Colour Palette

Use a restrained enterprise colour palette.

| Token | Colour | Purpose |
|---|---|---|
| Background | #F6F7F8 | Application background |
| Surface | #FFFFFF | Main content surfaces |
| Primary | #244C68 | Brand and primary actions |
| Primary Hover | #193B52 | Hover and active states |
| Text Primary | #18212F | Main text |
| Text Secondary | #687385 | Supporting text |
| Border | #E5E8EC | Dividers and borders |
| Success | #18845B | Successful states |
| Warning | #B7791F | Warning states |
| Danger | #C44545 | Error and destructive states |
| Information | #3977A8 | Informational states |

### Colour Rules

- Use primary colour selectively.
- Use neutral surfaces for most content.
- Use semantic colours only for meaningful status information.
- Maintain readable contrast.
- Do not use gradients as a default styling technique.
- Do not introduce new colours without a clear design reason.

## 3.2 Typography

Preferred font families:

- Inter.
- Geist Sans.

Use a consistent typography scale.

| Element | Size | Weight |
|---|---:|---|
| Page title | 26–30px | Semibold |
| Section title | 17–20px | Semibold |
| Card title | 14–16px | Medium |
| Body text | 14px | Regular |
| Table content | 13–14px | Regular |
| Supporting text | 12–13px | Regular |
| Button text | 13–14px | Medium |

Typography rules:

- Avoid unnecessary bold text.
- Avoid oversized headings.
- Keep paragraph widths readable.
- Use consistent line heights.
- Use tabular numbers for metrics and numerical data where appropriate.

## 3.3 Spacing

Use a 4px-based spacing scale.

| Token | Value |
|---|---:|
| xs | 4px |
| sm | 8px |
| md | 12px |
| base | 16px |
| lg | 20px |
| xl | 24px |
| 2xl | 32px |
| 3xl | 40px |
| 4xl | 48px |

Do not use arbitrary spacing values unless a specific layout requires them.

## 3.4 Borders and Shadows

- Prefer subtle borders.
- Use shadows only when elevation is necessary.
- Avoid heavy shadows.
- Avoid glowing effects.
- Avoid excessive rounded corners.

Suggested radius system:

| Component | Radius |
|---|---:|
| Small controls | 6px |
| Buttons and inputs | 7px |
| Cards and panels | 10px |
| Large dialogs | 12px |
| Pills | Use only when appropriate |

Do not make every component excessively rounded.

---

# 4. What to Avoid

The following patterns are not permitted unless there is a clear product requirement.

- Generic purple/blue AI gradients.
- Neon colour combinations.
- Excessive glassmorphism.
- Glowing borders.
- Random decorative illustrations.
- Oversized dashboard cards.
- Excessive shadows.
- Unnecessary animations.
- Emoji icons.
- Unstructured dashboard layouts.
- Too many floating cards.
- Repetitive generic AI chatbot interfaces.
- Large empty hero sections inside operational pages.
- Decorative charts without useful information.
- Different button styles across modules.

The interface must not look like a typical AI website template.

---

# 5. Application Layout

## 5.1 Overall Structure

Use a persistent enterprise application shell.

The main layout consists of:

1. Sidebar navigation.
2. Top navigation.
3. Main content area.
4. Optional page-specific panels or drawers.

The layout must remain consistent throughout authenticated pages.

## 5.2 Sidebar Navigation

The sidebar should be compact, professional, and easy to navigate.

### Brand Area

Display:

- Workforce OS wordmark.
- Simple product icon.
- Optional small product descriptor.

Do not use oversized branding.

### Main Navigation

1. Overview
2. Attendance
3. Employees
4. Departments
5. Reports

### Workspace

6. AI Assistant
7. Knowledge Base
8. Approvals

### Administration

9. Audit Logs
10. Settings

### Sidebar Behaviour

- Fixed or sticky on desktop.
- Collapsible.
- Responsive on smaller screens.
- Clear active navigation state.
- Lucide icons.
- Consistent icon sizes.
- Clear labels.
- Appropriate tooltips when collapsed.

The active item should use a subtle background and brand-colour indicator.

Do not highlight every navigation item with different colours.

### Role-Based Navigation

Navigation visibility must respect the logged-in user's permissions.

Examples:

- Employees should not see administrative modules they cannot access.
- Department Managers should see relevant team operations.
- HR Managers should see permitted HR modules.
- Administrators should see all authorized modules.

Frontend visibility is not a security boundary. The backend must enforce permissions independently.

## 5.3 Top Navigation

Include:

- Breadcrumb or current page context.
- Search entry point.
- Notifications.
- User avatar.
- User profile menu.

The top navigation should remain compact.

Avoid unnecessary controls.

## 5.4 Main Content Area

Requirements:

- Neutral background.
- Consistent horizontal padding.
- Clear page titles.
- Page descriptions where useful.
- Primary action positioned consistently.
- Responsive content width.
- Appropriate information density.

Use cards only when grouping related content improves understanding.

Not every section needs a card.

---

# 6. Dashboard Design

## 6.1 Dashboard Objective

The dashboard must answer:

**"What is happening in the organization today?"**

It should help administrators and HR managers quickly understand workforce operations.

## 6.2 Dashboard Header

Include:

- Greeting.
- Current date.
- Short operational summary.
- Date filter where relevant.

Keep the header compact.

## 6.3 KPI Metrics

Display four important metrics:

1. Total Employees.
2. Present Today.
3. Absent Today.
4. Late Arrivals.

Each metric should contain:

- Metric label.
- Main value.
- Supporting context.
- Small contextual icon.

Avoid adding meaningless metrics simply to fill space.

## 6.4 Attendance Analytics

Include:

### Attendance Trend

- Weekly or monthly attendance.
- Readable chart axes.
- Useful date filters.
- Clear legends.

### Department Attendance

- Department-wise attendance comparison.
- Clear labels.
- Appropriate chart type.

### Recent Activity

Display recent events:

- Employee check-ins.
- Employee check-outs.
- Attendance corrections.
- Employee updates.
- Approval activities.

### Pending Approvals

Show:

- Request type.
- Requester.
- Submission date.
- Status.
- Review action.

Do not overload the dashboard with too many charts.

---

# 7. Module Design Standards

## 7.1 Employees

### Employee Listing

Include:

- Page title.
- Page description.
- Add Employee action.
- Search.
- Department filter.
- Employment status filter.
- Employee table.
- Pagination.

### Employee Table Columns

| Column | Description |
|---|---|
| Employee | Name and avatar |
| Employee ID | Unique employee identifier |
| Department | Assigned department |
| Designation | Job title |
| Status | Employment status |
| Joining Date | Joining date |
| Actions | Available actions |

### Employee Profile

Use a structured profile layout.

Include:

- Profile information.
- Contact details.
- Employment details.
- Department information.
- Attendance summary.
- Activity history.

Avoid putting all profile information into one giant card.

## 7.2 Departments

Include:

- Department overview.
- Department list.
- Department name.
- Assigned manager.
- Employee count.
- Department status.
- Create and edit actions.

Department Manager access must be restricted to assigned departments.

## 7.3 Attendance

Attendance is one of the most important modules.

### HR/Admin Attendance Interface

Include:

- Today's attendance summary.
- Present count.
- Absent count.
- Late count.
- Attendance records.
- Date filter.
- Department filter.
- Employee search.
- Status filters.

### Employee Attendance Interface

Prioritize:

- Clear Check In action.
- Clear Check Out action.
- Current attendance status.
- Today's attendance details.
- Personal attendance history.

Attendance actions must be easy to find.

### Attendance Status

Use consistent semantic labels:

- Present.
- Absent.
- Late.
- Checked In.
- Checked Out.
- Pending Correction.

Do not rely on colour alone. Always include readable text.

## 7.4 Reports

Include:

- Attendance reports.
- Department reports.
- Employee reports.
- Date range selection.
- Filters.
- Tables.
- Export actions.

Use charts only when they communicate useful information.

Export actions must reflect actual implemented functionality.

## 7.5 Approvals

Create a professional approval-management interface.

Include:

- Pending.
- Approved.
- Rejected.
- Request details.
- Requester information.
- Submission date.
- Review actions.

For sensitive actions:

- Show a confirmation dialog.
- Explain the action.
- Make the decision explicit.
- Display the actual result after backend confirmation.

## 7.6 Knowledge Base

Include:

- Document list.
- Upload document action.
- Document name.
- Document type.
- Upload date.
- Processing status.
- Search and filters.

Possible processing statuses:

- Uploaded.
- Processing.
- Indexed.
- Failed.

Display meaningful errors when document processing fails.

## 7.7 Audit Logs

Include:

- User.
- Action.
- Module.
- Timestamp.
- IP address where appropriate.
- Activity details.

Provide:

- Search.
- Date filters.
- User filters.
- Action filters.
- Pagination.

Audit records should be readable and structured.

## 7.8 Settings

Organize settings into clear sections.

Examples:

- Organization settings.
- Attendance settings.
- User profile.
- Notification preferences.
- Security settings.

Only implement settings supported by the actual backend and project scope.

---

# 8. AI Assistant Design

## 8.1 Design Objective

The AI Assistant should feel like a professional workforce operations assistant integrated into the platform.

It must not look like a generic ChatGPT clone.

Its purpose is to help users understand workforce data and perform permitted operational tasks.

## 8.2 Layout

Use a structured workspace.

### Main Conversation Area

Include:

- Conversation history.
- User messages.
- Assistant responses.
- Input field.
- Loading states.
- Error states.

### Context Panel

Include:

- Suggested questions.
- Recent reports.
- Relevant company policies.
- Useful workforce context.

The context panel may be collapsible.

## 8.3 Suggested Questions

Examples:

- How many employees are absent today?
- Which department has the highest late arrivals?
- Generate this month's attendance report.
- Summarize pending attendance corrections.
- Find the company's leave policy.

Suggested questions must respect user permissions.

## 8.4 AI Response Design

Responses should support:

- Structured summaries.
- Tables.
- Data highlights.
- Document citations.
- Tool execution indicators.
- Report previews.
- Error messages.

### Tool Execution Feedback

When an AI tool runs, show a subtle status message.

Examples:

- Checking attendance records...
- Searching company policies...
- Preparing attendance report...

Never show a successful result before the backend confirms success.

### Sensitive Actions

For sensitive operations:

1. Present the proposed action.
2. Explain what will change.
3. Request human approval.
4. Submit the approved action.
5. Display the confirmed result.

Never rely on an LLM-generated role or permission claim.

Backend authorization must be authoritative.

---

# 9. Reusable Component System

Build reusable components.

Do not independently implement the same UI pattern on every page.

## 9.1 Navigation Components

- AppSidebar
- SidebarItem
- Topbar
- Breadcrumbs
- UserMenu

## 9.2 Data Display Components

- DataTable
- StatusBadge
- MetricCard
- Avatar
- EmptyState
- LoadingState
- ErrorState
- Pagination

## 9.3 Form Components

- TextInput
- SelectInput
- DatePicker
- FormField
- FormSection
- FormActions

## 9.4 Feedback Components

- Toast
- ConfirmationDialog
- Modal
- Dropdown
- Tooltip

## 9.5 Analytics Components

- AttendanceChart
- DepartmentChart
- TrendIndicator

## 9.6 AI Components

- ChatMessage
- ChatInput
- SuggestedQuestion
- ToolExecutionStatus
- SourceCitation
- ReportPreview

All components must follow the same:

- Typography.
- Colour tokens.
- Spacing.
- Border system.
- Radius.
- Interaction behaviour.

---

# 10. Interaction Standards

The interface must feel functional.

Implement:

- Clear hover states.
- Keyboard-accessible interactions.
- Visible focus indicators.
- Loading states.
- Empty states.
- Error states.
- Form validation.
- Confirmation dialogs.
- Success and failure notifications.
- Search and filtering.
- Pagination.
- Appropriate disabled states.

## 10.1 Buttons

Use consistent button hierarchy.

### Primary

For the most important action on a page.

Examples:

- Add Employee.
- Save Changes.
- Check In.

### Secondary

For supporting actions.

Examples:

- Cancel.
- Export.
- View Details.

### Destructive

For actions that remove or permanently change data.

Examples:

- Delete Employee.
- Revoke Access.

Destructive actions must require appropriate confirmation.

Do not create multiple competing primary buttons in the same section.

## 10.2 Forms

- Use clear labels.
- Provide validation feedback.
- Mark required fields.
- Explain invalid input.
- Prevent accidental duplicate submissions.
- Preserve form state when appropriate.
- Show successful submission feedback.

## 10.3 Animations

Use subtle transitions only.

Avoid:

- Continuous animations.
- Unnecessary entrance animations.
- Large motion effects.
- Decorative transitions.

Animations must never slow down common workforce operations.

---

# 11. Responsive Design

The application is desktop-first because HR managers and administrators primarily use it on desktop.

However, all important workflows must remain usable on mobile.

## Desktop

- Full sidebar.
- Multi-column dashboard.
- Data-rich tables.
- Full top navigation.

## Tablet

- Collapsible sidebar.
- Adapted content grids.
- Responsive tables.
- Reduced horizontal spacing.

## Mobile

- Compact navigation.
- Stacked layouts.
- Responsive forms.
- Readable tables or alternative list layouts.
- Accessible attendance actions.
- Usable AI assistant.

Do not simply shrink the desktop layout.

Check actual workflows at different screen sizes.

---

# 12. Accessibility

Follow practical WCAG accessibility principles.

Requirements:

- Semantic HTML.
- Proper heading hierarchy.
- Keyboard navigation.
- Visible focus states.
- Accessible form labels.
- Appropriate colour contrast.
- Descriptive button labels.
- Accessible dialogs.
- Screen-reader-friendly status information.

Never communicate important status using colour alone.

---

# 13. Frontend Technical Standards

Use the existing project stack.

- Next.js.
- React.
- TypeScript.
- Tailwind CSS.
- Lucide React.
- Recharts where charts are necessary.

## 13.1 Architecture

- Follow the existing repository structure.
- Keep components reusable.
- Separate UI from business logic.
- Keep API communication in dedicated service modules.
- Use proper TypeScript types.
- Avoid unnecessary global state.
- Follow existing authentication patterns.
- Handle permissions consistently.
- Avoid duplicated code.

## 13.2 API Integration

The frontend communicates with the Express backend through the agreed API layer.

Requirements:

- Use the existing API contracts.
- Handle loading and errors.
- Validate user input.
- Handle expired authentication.
- Do not expose secrets.
- Do not connect directly to MongoDB.
- Do not call internal AI services directly from the browser.

## 13.3 Security

- Never trust frontend permission checks.
- Never treat hidden buttons as access control.
- Never trust user-supplied role information.
- Never expose environment secrets.
- Respect backend authorization responses.
- Handle unauthorized and forbidden responses correctly.

The Express backend remains the authority for authentication, authorization, and business operations.

---

# 14. Design Tokens

Maintain shared design tokens rather than hardcoding styles throughout the application.

Suggested token categories:

```text
colors/
  background
  surface
  primary
  text-primary
  text-secondary
  border
  success
  warning
  danger
  information

typography/
  font-family
  font-size
  font-weight
  line-height

spacing/
  xs
  sm
  md
  base
  lg
  xl
  2xl
  3xl
  4xl

radius/
  control
  card
  dialog

shadows/
  subtle
  elevated
```

Implementation must use the project's existing Tailwind configuration and CSS architecture.

Do not create a second competing design-token system.

---

# 15. Frontend Development Phases

Implement the design system progressively.

## Phase 1 — Design Foundation

- Inspect existing frontend architecture.
- Establish design tokens.
- Configure typography.
- Configure colour palette.
- Build reusable UI primitives.
- Build application shell.
- Implement sidebar.
- Implement top navigation.

## Phase 2 — Core Workforce Modules

- Dashboard.
- Attendance.
- Employees.
- Departments.
- Reports.

## Phase 3 — Advanced Modules

- AI Assistant.
- Knowledge Base.
- Approvals.
- Audit Logs.
- Settings.

## Phase 4 — Quality and Refinement

- Responsive behaviour.
- Accessibility.
- Loading states.
- Error states.
- Empty states.
- Interaction consistency.
- Visual testing.
- Performance improvements.

Do not build all pages as one giant component.

---

# 16. Definition of Done

A frontend page is not complete just because it looks good.

Before marking a page complete, verify:

### Visual Quality

- [ ] Follows the documented colour palette.
- [ ] Uses consistent typography.
- [ ] Uses consistent spacing.
- [ ] Has clear information hierarchy.
- [ ] Avoids unnecessary decoration.
- [ ] Matches the rest of the application.

### Functionality

- [ ] Buttons perform their intended actions.
- [ ] Forms validate input.
- [ ] Search works.
- [ ] Filters work.
- [ ] Pagination works where required.
- [ ] API integration is implemented correctly.
- [ ] Loading states are present.
- [ ] Error states are handled.
- [ ] Empty states are handled.

### Security

- [ ] Role-based UI visibility is respected.
- [ ] Backend authorization remains authoritative.
- [ ] Sensitive actions have appropriate confirmation.
- [ ] No secrets are exposed.

### Responsive and Accessibility

- [ ] Desktop layout works.
- [ ] Tablet layout works.
- [ ] Mobile layout works.
- [ ] Keyboard interactions work.
- [ ] Focus indicators are visible.
- [ ] Forms have accessible labels.

### Testing

- [ ] Relevant frontend tests pass.
- [ ] No new console errors.
- [ ] No broken navigation.
- [ ] No obvious layout overflow.
- [ ] Existing functionality remains intact.

---

# 17. Mandatory Instructions for AI Coding Agents

This section applies to Antigravity, Codex, Cursor, and future AI coding tools.

## Before Starting Frontend Work

Read:

1. `AGENTS.md`
2. `README.md`
3. `docs/architecture/system-architecture.md`
4. `docs/security/user-roles.md`
5. `docs/database/mongodb-collections.md`
6. `docs/design/frontend-design-playbook.md`

If any file is missing, report it rather than inventing its contents.

Inspect the existing frontend before proposing changes.

## During Implementation

- Follow this playbook.
- Reuse existing design components.
- Maintain visual consistency.
- Avoid generic AI dashboard patterns.
- Do not introduce random styling decisions.
- Do not unnecessarily change the architecture.
- Do not rewrite working modules without justification.
- Do not add dependencies without a clear reason.
- Do not create fake functionality.
- Use realistic mock data only when backend integration is not yet available, and identify it clearly.

## Before Finishing

Report:

1. What was implemented.
2. Which files were created or modified.
3. Which existing components were reused.
4. Which API integrations were completed.
5. Which tests were executed.
6. Actual test results.
7. Remaining issues.

Do not claim unimplemented functionality is complete.

---

# 18. Final Product Standard

Workforce OS must look like:

**A modern enterprise workforce operations platform designed for real HR teams, managers, administrators, and employees.**

It must be:

- Professional.
- Clean.
- Structured.
- Trustworthy.
- Consistent.
- Functional.
- Accessible.
- Responsive.

The product should demonstrate professional product thinking, not just frontend coding ability.

Every colour must have a reason.

Every component must have a purpose.

Every interaction must have a defined outcome.

Every page must support a real workforce workflow.

**Final rule: Do not blindly generate a generic AI-looking dashboard. Design and implement Workforce OS as a serious commercial enterprise product.**