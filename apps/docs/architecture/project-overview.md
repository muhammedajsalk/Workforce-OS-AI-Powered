# Project Overview

## Problem

Organizations need a reliable way to manage employee records, attendance, department visibility, and internal policies. Routine questions and reporting can consume HR and manager time.

## Solution

Workforce OS combines core workforce operations with a permission-aware AI assistant. The application provides structured workforce workflows; AI helps users ask questions, retrieve policy information, and prepare reports using approved tools.

## Product boundary

- One organization per deployed instance.
- No tenant registration, tenant switching, subscription billing, or tenant isolation in the MVP.
- Four fixed roles: Admin, HR Manager, Department Manager, Employee.
- Department-level data scope is required for Department Managers.
- Attendance and employee workflows must continue if the AI service is unavailable.

## Primary users

| Role | Main need |
|---|---|
| Admin | Configure and oversee the system |
| HR Manager | Manage employees, attendance, leave and reports |
| Department Manager | Monitor assigned department |
| Employee | View own details, attendance and policies |

## MVP success criteria

- Users can authenticate and access only permitted resources.
- HR can create and manage employee records.
- Employees can check in/out and view their attendance history.
- Managers can view authorized department summaries.
- AI answers workforce questions using authorized backend tools.
- Policy answers are grounded in uploaded documents and show sources.
- Sensitive changes require approval and create audit records.
- Critical flows have automated tests and a demonstrable deployment.

## Non-goals for the first MVP

Payroll, biometric hardware, complex shift scheduling, multi-company tenancy, native mobile apps, Kubernetes, and autonomous execution of high-impact actions.
