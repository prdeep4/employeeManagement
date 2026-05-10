# Holidays Module Design

## Overview

The Holidays module lets HR define work shifts, create holiday calendars, assign one holiday calendar to each shift, and assign shifts to employees through profile present details. Employees see their assigned shift in My Profile and see only the holidays from their shift's calendar on a new Holidays page.

## Goals

- HR can create and manage multiple shifts.
- HR can create and manage multiple holiday calendars.
- HR can add one-day holiday dates to each calendar.
- Each shift has exactly one active holiday calendar.
- HR can assign a shift to an employee in Present Details.
- Employees can view their assigned shift and matching holiday calendar.

## Non-Goals

- Leave management, leave balances, or leave requests.
- Recurring holidays.
- Multi-day holiday ranges.
- Multiple calendars assigned to one shift at the same time.
- Historical effective-dated shift or calendar assignments.

## Existing Patterns To Follow

- Backend configuration-style CRUD should follow `backend-dotnet/Controllers/ConfigurationController.cs`, `backend-dotnet/Services/ConfigurationService.cs`, and `backend-dotnet/DTOs/ConfigurationDtos.cs`.
- Permission checks for HR-only endpoints should follow the DSR pattern in `backend-dotnet/Controllers/DsrController.cs` and `backend-dotnet/Services/DsrService.cs`.
- Profile present details should follow `backend-dotnet/Models/PresentDetail.cs`, `backend-dotnet/Services/ProfileService.cs`, and `frontend/src/pages/profile/ProfilePage.jsx`.
- Frontend configuration UI should follow tab components under `frontend/src/pages/configurations/tabs/`.
- Frontend service modules should follow the default export object pattern used by `frontend/src/services/configurationService.js`.

## Data Model

```mermaid
erDiagram
    holiday_calendars ||--o{ holiday_calendar_days : contains
    holiday_calendars ||--o{ shifts : assigned_to
    shifts ||--o{ present_details : assigned_to

    holiday_calendars {
        bigint id
        nvarchar calendar_name
        nvarchar description
        bit is_active
        datetime created_at
        datetime updated_at
    }

    holiday_calendar_days {
        bigint id
        bigint holiday_calendar_id
        date holiday_date
        nvarchar holiday_name
        nvarchar description
        bit is_active
    }

    shifts {
        bigint id
        bigint holiday_calendar_id
        nvarchar shift_name
        time start_time
        time end_time
        nvarchar description
        bit is_active
    }

    present_details {
        bigint user_id
        bigint shift_id
    }
```

### Tables

1. `holiday_calendars`
   - Stores named holiday calendars created by HR.
   - Example: `India 2026`, `US Support 2026`, `Night Shift 2026`.
   - Uses `is_active` for soft disabling.

2. `holiday_calendar_days`
   - Stores one-day holiday entries for a calendar.
   - Unique rule: one active holiday per calendar per date.
   - Example: `2026-01-26`, `Republic Day`.

3. `shifts`
   - Stores HR-managed shifts.
   - Each shift references exactly one holiday calendar.
   - Uses `is_active` for soft disabling.

4. `present_details`
   - Add nullable `shift_id`.
   - HR assigns this in employee Present Details.
   - Employees see the assigned shift as read-only in My Profile.

## Backend Design

Create a dedicated Holidays backend module:

- Add a numbered database script under `backend-dotnet/Database/Scripts/` for `holiday_calendars`, `holiday_calendar_days`, `shifts`, and the `present_details.shift_id` column.
- Include that script from `backend-dotnet/Database/Scripts/CreateAllTables.sql`.
- Add a seed script under `backend-dotnet/Database/SeedScripts/` for `HOLIDAY_CONFIG_MANAGE` and map it to Admin/HR user types.
- `backend-dotnet/Models/HolidayCalendar.cs`
- `backend-dotnet/Models/HolidayCalendarDay.cs`
- `backend-dotnet/Models/Shift.cs`
- Update `backend-dotnet/Models/PresentDetail.cs` with `ShiftId` and `Shift`.
- Update `backend-dotnet/Data/AppDbContext.cs` with new `DbSet` entries.
- Add `backend-dotnet/DTOs/HolidayDtos.cs`.
- Add `backend-dotnet/Interfaces/IHolidayService.cs`.
- Add `backend-dotnet/Services/HolidayService.cs`.
- Add `backend-dotnet/Controllers/HolidaysController.cs`.
- Register `IHolidayService` in `backend-dotnet/Program.cs`.

### API Endpoints

HR-only endpoints:

- `GET /api/holidays/calendars`
- `GET /api/holidays/calendars/{id}`
- `POST /api/holidays/calendars`
- `PUT /api/holidays/calendars/{id}`
- `DELETE /api/holidays/calendars/{id}`
- `GET /api/holidays/calendars/{id}/days`
- `POST /api/holidays/calendars/{id}/days`
- `PUT /api/holidays/calendars/{id}/days/{dayId}`
- `DELETE /api/holidays/calendars/{id}/days/{dayId}`
- `GET /api/holidays/shifts`
- `GET /api/holidays/shifts/{id}`
- `POST /api/holidays/shifts`
- `PUT /api/holidays/shifts/{id}`
- `DELETE /api/holidays/shifts/{id}`

Employee endpoint:

- `GET /api/holidays/my-calendar`

Profile update:

- Existing Present Details update accepts and persists `shiftId`.

### Permissions

Add a new permission:

- `HOLIDAY_CONFIG_MANAGE`: required for HR shift and holiday calendar management.

Employee holiday viewing only requires authentication.

## Frontend Design

### HR Configuration

Add tabs to `frontend/src/pages/configurations/ConfigurationPage.jsx`:

- `Shifts`
- `Holiday Calendars`

New tab components:

- `frontend/src/pages/configurations/tabs/ShiftTab.jsx`
- `frontend/src/pages/configurations/tabs/HolidayCalendarTab.jsx`

New service:

- `frontend/src/services/holidayService.js`

The tabs should use the existing react-bootstrap pattern from other configuration tabs: table, create/edit modal, delete confirmation, loading states, and inline error alerts.

### Profile

Update `frontend/src/pages/profile/ProfilePage.jsx`:

- HR sees a shift dropdown in Present Details.
- Non-HR users see their shift as read-only.
- Shift options load from the Holidays service.

### Employee Holidays Page

Add a new page:

- `frontend/src/pages/holidays/MyHolidaysPage.jsx`

Route:

- `/my-holidays`

Sidebar:

- Add `My Holidays` for authenticated users.

The page shows:

- Assigned shift name and timing.
- Assigned holiday calendar name.
- Upcoming and current-year holiday dates from that calendar.
- Friendly empty states when no shift or calendar is assigned.

## Validation And Rules

- Calendar name is required.
- Shift name is required.
- Shift must reference an active holiday calendar.
- Holiday name and holiday date are required.
- The same calendar cannot have duplicate active holiday dates.
- Deleting a calendar assigned to any shift is blocked.
- Deleting a shift assigned to any employee is blocked.
- Delete actions should prefer soft delete with `is_active = 0` where it keeps existing assignments understandable.

## Error Handling

- HR CRUD errors show inline `alert-danger` messages.
- Employee page shows clear messages for missing shift, missing calendar, or no holidays.
- API returns `Forbid()` for missing HR permission.
- API returns `BadRequest()` for validation failures and dependency conflicts.
- API returns `NotFound()` when requested shift, calendar, or holiday day does not exist.

## Testing And Verification

- Run backend build.
- Run frontend lint/build if available.
- Smoke test HR flow:
  - Create calendar.
  - Add holiday dates.
  - Create shift linked to calendar.
  - Assign shift to employee present details.
  - Confirm employee can see shift in My Profile.
  - Confirm employee can see matching holidays in `/my-holidays`.
- Smoke test guardrails:
  - Non-HR user cannot call HR configuration endpoints.
  - Duplicate holiday date is rejected.
  - Calendar assigned to shift cannot be deleted.
  - Shift assigned to employee cannot be deleted.

## Open Decisions

All decisions needed for the first version are resolved:

- One active holiday calendar per shift.
- Holiday entries are one-day fixed dates only.
- HR management lives in existing Configuration page tabs.
- Employee holidays live on a new page.
