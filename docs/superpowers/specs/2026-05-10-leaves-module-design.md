# Leaves Module Design

## Overview

The Leaves module lets employees apply for leave, lets managers approve or reject direct-report leave requests, and lets HR view all leave activity. HR also configures leave types and yearly employee leave balances.

## Goals

- Employees can apply for leave by selecting leave type, date range, total days, and reason.
- Employees can view their own leave balances and request history.
- Employees can edit or cancel pending leave requests.
- Managers can approve or reject pending leave requests for direct reports.
- HR can view all leave requests across the organization.
- HR can manage leave types and employee yearly leave balances.

## Non-Goals

- Multi-stage manager plus HR approval. The selected first version uses manager approval only; HR has view-all access.
- Payroll-grade accrual automation.
- Carry-forward, encashment, probation rules, or leave lapse rules.
- Half-day or hourly leave unless added later.
- Holiday/weekend auto-exclusion unless added later.

## Existing Patterns To Follow

- Approval flow, manager queue, and HR view-all should follow the DSR pattern in `backend-dotnet/Services/DsrService.cs`, `backend-dotnet/Controllers/DsrController.cs`, and `backend-dotnet/Database/Scripts/07_dsrs.sql`.
- Manager scoping should use `employee_reporting` from `backend-dotnet/Database/Scripts/08_employee_reporting.sql`.
- HR-only permission checks should follow `backend-dotnet/Controllers/HolidaysController.cs` and `backend-dotnet/Services/HolidayService.cs`.
- Frontend service modules should follow `frontend/src/services/dsrService.js` and `frontend/src/services/holidayService.js`.
- Employee and manager pages should follow the DSR pages under `frontend/src/pages/dsr/`.
- HR configuration tabs should follow the Configuration page tab pattern under `frontend/src/pages/configurations/tabs/`.

## Data Model

```mermaid
erDiagram
    users ||--o{ leave_requests : submits
    users ||--o{ employee_leave_balances : has
    users ||--o{ leave_requests : reviews
    leave_types ||--o{ leave_requests : categorizes
    leave_types ||--o{ employee_leave_balances : balances

    leave_types {
        bigint id
        nvarchar leave_type_name
        decimal annual_allowance_days
        bit is_paid
        bit is_active
        nvarchar description
    }

    employee_leave_balances {
        bigint id
        bigint user_id
        bigint leave_type_id
        int balance_year
        decimal opening_days
        decimal used_days
        decimal pending_days
        decimal available_days
    }

    leave_requests {
        bigint id
        bigint user_id
        bigint leave_type_id
        date start_date
        date end_date
        decimal total_days
        nvarchar reason
        nvarchar status
        nvarchar manager_remarks
        bigint reviewed_by_user_id
        datetime reviewed_at
        datetime created_at
        datetime updated_at
    }
```

### Tables

1. `leave_types`
   - HR-managed list of leave categories.
   - Example values: `Casual Leave`, `Sick Leave`, `Earned Leave`.
   - Stores annual allowance, paid/unpaid flag, active flag, and description.

2. `employee_leave_balances`
   - Stores yearly employee balances per leave type.
   - Unique rule: one row per employee, leave type, and year.
   - Stores opening, used, pending, and available days.

3. `leave_requests`
   - Stores employee leave applications and manager review data.
   - Status values: `PENDING_MANAGER`, `APPROVED`, `REJECTED`, `CANCELLED`.
   - `reviewed_by_user_id` references the manager who approved or rejected.

## Backend Design

Create a dedicated Leaves backend module:

- Add a numbered database script under `backend-dotnet/Database/Scripts/` for `leave_types`, `employee_leave_balances`, and `leave_requests`.
- Include the new script from `backend-dotnet/Database/Scripts/CreateAllTables.sql`.
- Add a seed script under `backend-dotnet/Database/SeedScripts/` for leave permissions.
- Add models:
  - `backend-dotnet/Models/LeaveType.cs`
  - `backend-dotnet/Models/EmployeeLeaveBalance.cs`
  - `backend-dotnet/Models/LeaveRequest.cs`
- Update `backend-dotnet/Data/AppDbContext.cs` with new `DbSet` entries.
- Add DTOs in `backend-dotnet/DTOs/LeaveDtos.cs`.
- Add `backend-dotnet/Interfaces/ILeaveService.cs`.
- Add `backend-dotnet/Services/LeaveService.cs`.
- Add `backend-dotnet/Controllers/LeavesController.cs`.
- Register `ILeaveService` in `backend-dotnet/Program.cs`.

### API Endpoints

Employee endpoints:

- `GET /api/leaves/my`
- `POST /api/leaves/my`
- `PUT /api/leaves/my/{id}`
- `DELETE /api/leaves/my/{id}`
- `GET /api/leaves/my-balances`

Manager endpoints:

- `GET /api/leaves/review`
- `PUT /api/leaves/review/{id}`

HR endpoints:

- `GET /api/leaves/admin`
- `GET /api/leaves/types`
- `POST /api/leaves/types`
- `PUT /api/leaves/types/{id}`
- `DELETE /api/leaves/types/{id}`
- `GET /api/leaves/balances`
- `POST /api/leaves/balances`
- `PUT /api/leaves/balances/{id}`

### Permissions

Add these permission strings:

- `MENU_LEAVE_REVIEW`: manager leave review page and manager review APIs.
- `LEAVE_VIEW_ALL`: HR all-leaves page.
- `LEAVE_CONFIG_MANAGE`: HR leave types and leave balance setup.

Employee self-service endpoints only require authentication.

## Business Rules

- Applying for leave creates a `PENDING_MANAGER` request.
- Employee can edit or cancel only `PENDING_MANAGER` requests.
- Manager can approve or reject only direct-report requests from `employee_reporting`.
- HR can view all leave requests but does not approve in the first version.
- Creating a request increases `pending_days` and decreases `available_days` for that employee/year/leave type.
- Approving a request moves requested days from `pending_days` to `used_days`.
- Rejecting or cancelling a request returns requested days from `pending_days` to `available_days`.
- If no balance row exists for the employee, year, and leave type, the request is rejected with a message telling the employee to contact HR.
- `total_days` is entered by the employee in the first version. The system validates that it is greater than zero but does not auto-exclude weekends or holidays.
- A request cannot be created if available balance is insufficient.
- A request cannot have `end_date` earlier than `start_date`.
- `total_days` must be greater than zero.
- Overlapping pending or approved leave requests for the same employee are rejected.

## Frontend Design

### Employee

Add `frontend/src/pages/leaves/MyLeavesPage.jsx`.

The page shows:

- Balance cards/table grouped by leave type.
- Leave request form.
- My leave history with status.
- Edit/cancel buttons for pending requests.

### Manager

Add `frontend/src/pages/leaves/LeaveReviewPage.jsx`.

The page shows:

- Pending leave requests from direct reports.
- Employee name, leave type, dates, total days, reason.
- Remarks field.
- Approve and reject actions.

### HR

Add `frontend/src/pages/leaves/LeaveHrReviewPage.jsx`.

The page shows:

- All leave requests.
- Filters by status, employee, leave type, and date range.
- Read-only request details.

Add Configuration tabs:

- `frontend/src/pages/configurations/tabs/LeaveTypeTab.jsx`
- `frontend/src/pages/configurations/tabs/LeaveBalanceTab.jsx`

Add service:

- `frontend/src/services/leaveService.js`

Update routes and sidebar:

- `/my-leaves` for all authenticated users.
- `/leave-review` for users with `MENU_LEAVE_REVIEW`.
- `/leave-hr-review` for users with `LEAVE_VIEW_ALL`.

## Error Handling

- API returns `BadRequest()` with `{ message }` for invalid dates, insufficient balance, overlapping leave, and invalid status transitions.
- API returns `Forbid()` when manager or HR permissions are missing.
- API returns `NotFound()` when a leave request, type, or balance row is missing.
- Frontend shows inline `alert-danger` errors for load/save/review failures.
- Empty states should explain when no balances, requests, or review items exist.

## Testing And Verification

- Run backend build.
- Run frontend lint/build if available.
- Smoke test employee flow:
  - HR creates leave type.
  - HR creates employee yearly balance.
  - Employee applies for leave.
  - Employee sees pending leave and adjusted balance.
- Smoke test manager flow:
  - Manager sees pending direct-report request.
  - Manager approves and used balance increases.
  - Manager rejects and available balance returns.
- Smoke test HR flow:
  - HR sees all leave requests.
  - HR can manage leave types and balances.
- Smoke test guardrails:
  - Non-manager cannot approve leave.
  - Non-HR cannot view all leaves or manage types/balances.
  - Employee cannot edit approved or rejected leave.
  - Employee cannot apply with insufficient balance or overlapping dates.

## Open Decisions

All decisions needed for the first version are resolved:

- Manager approval only; HR view-all.
- Configurable leave types and yearly employee balances are included.
- No accrual/carry-forward/policy engine in first version.
- No half-day/hourly leave in first version.
