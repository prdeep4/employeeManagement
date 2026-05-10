# Leaves Module Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a configurable leave workflow where employees apply for leave, managers approve/reject direct-report requests, and HR manages leave types, balances, and organization-wide leave visibility.

**Architecture:** Use a dedicated Leaves backend module following the DSR approval pattern and Holidays permission pattern. Leave balances are yearly rows per employee and leave type. Frontend uses a new `leaveService.js`, employee/manager/HR pages under `frontend/src/pages/leaves/`, and HR configuration tabs for leave types and balances.

**Tech Stack:** C# / ASP.NET Core / EF Core / SQL Server / React / Vite / Bootstrap 5 / React Router

---

## File Structure

**Backend create:**
- `backend-dotnet/Database/Scripts/16_leaves.sql`
- `backend-dotnet/Database/SeedScripts/SeedLeavePermissions.sql`
- `backend-dotnet/Models/LeaveType.cs`
- `backend-dotnet/Models/EmployeeLeaveBalance.cs`
- `backend-dotnet/Models/LeaveRequest.cs`
- `backend-dotnet/DTOs/LeaveDtos.cs`
- `backend-dotnet/Interfaces/ILeaveService.cs`
- `backend-dotnet/Services/LeaveService.cs`
- `backend-dotnet/Controllers/LeavesController.cs`

**Backend modify:**
- `backend-dotnet/Database/Scripts/CreateAllTables.sql`
- `backend-dotnet/Data/AppDbContext.cs`
- `backend-dotnet/Program.cs`

**Frontend create:**
- `frontend/src/services/leaveService.js`
- `frontend/src/pages/leaves/MyLeavesPage.jsx`
- `frontend/src/pages/leaves/LeaveReviewPage.jsx`
- `frontend/src/pages/leaves/LeaveHrReviewPage.jsx`
- `frontend/src/pages/configurations/tabs/LeaveTypeTab.jsx`
- `frontend/src/pages/configurations/tabs/LeaveBalanceTab.jsx`

**Frontend modify:**
- `frontend/src/pages/configurations/ConfigurationPage.jsx`
- `frontend/src/routes/AppRoutes.jsx`
- `frontend/src/components/sidebar/Sidebar.jsx`

Do not create a git commit unless the user explicitly asks.

---

## Task 1: Database Schema And Permissions

**Files:**
- Create: `backend-dotnet/Database/Scripts/16_leaves.sql`
- Modify: `backend-dotnet/Database/Scripts/CreateAllTables.sql`
- Create: `backend-dotnet/Database/SeedScripts/SeedLeavePermissions.sql`

- [ ] **Step 1: Create `16_leaves.sql`**

Create three tables:

```sql
CREATE TABLE [leave_types] (
    [id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [leave_type_name] NVARCHAR(200) NOT NULL,
    [annual_allowance_days] DECIMAL(5,2) NOT NULL DEFAULT 0,
    [is_paid] BIT NOT NULL DEFAULT 1,
    [is_active] BIT NOT NULL DEFAULT 1,
    [description] NVARCHAR(500) NULL,
    CONSTRAINT [UQ_leave_types_name] UNIQUE ([leave_type_name]),
    CONSTRAINT [CK_leave_types_allowance] CHECK ([annual_allowance_days] >= 0)
);
GO

CREATE TABLE [employee_leave_balances] (
    [id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [user_id] BIGINT NOT NULL,
    [leave_type_id] BIGINT NOT NULL,
    [balance_year] INT NOT NULL,
    [opening_days] DECIMAL(6,2) NOT NULL DEFAULT 0,
    [used_days] DECIMAL(6,2) NOT NULL DEFAULT 0,
    [pending_days] DECIMAL(6,2) NOT NULL DEFAULT 0,
    [available_days] DECIMAL(6,2) NOT NULL DEFAULT 0,
    CONSTRAINT [FK_leave_bal_users] FOREIGN KEY ([user_id]) REFERENCES [users]([id]),
    CONSTRAINT [FK_leave_bal_types] FOREIGN KEY ([leave_type_id]) REFERENCES [leave_types]([id]),
    CONSTRAINT [UQ_leave_bal_user_type_year] UNIQUE ([user_id], [leave_type_id], [balance_year]),
    CONSTRAINT [CK_leave_bal_non_negative] CHECK ([opening_days] >= 0 AND [used_days] >= 0 AND [pending_days] >= 0 AND [available_days] >= 0)
);
GO

CREATE TABLE [leave_requests] (
    [id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [user_id] BIGINT NOT NULL,
    [leave_type_id] BIGINT NOT NULL,
    [start_date] DATE NOT NULL,
    [end_date] DATE NOT NULL,
    [total_days] DECIMAL(5,2) NOT NULL,
    [reason] NVARCHAR(MAX) NULL,
    [status] NVARCHAR(30) NOT NULL DEFAULT 'PENDING_MANAGER',
    [manager_remarks] NVARCHAR(MAX) NULL,
    [reviewed_by_user_id] BIGINT NULL,
    [reviewed_at] DATETIME NULL,
    [created_at] DATETIME NOT NULL DEFAULT GETDATE(),
    [updated_at] DATETIME NULL,
    CONSTRAINT [FK_leave_req_users] FOREIGN KEY ([user_id]) REFERENCES [users]([id]),
    CONSTRAINT [FK_leave_req_types] FOREIGN KEY ([leave_type_id]) REFERENCES [leave_types]([id]),
    CONSTRAINT [FK_leave_req_reviewer] FOREIGN KEY ([reviewed_by_user_id]) REFERENCES [users]([id]),
    CONSTRAINT [CK_leave_req_status] CHECK ([status] IN ('PENDING_MANAGER', 'APPROVED', 'REJECTED', 'CANCELLED')),
    CONSTRAINT [CK_leave_req_dates] CHECK ([end_date] >= [start_date]),
    CONSTRAINT [CK_leave_req_days] CHECK ([total_days] > 0)
);
GO
```

- [ ] **Step 2: Include the script**

Add `:r 16_leaves.sql` to `CreateAllTables.sql` after `15_holidays.sql`.

- [ ] **Step 3: Create seed permissions**

Create `SeedLeavePermissions.sql` with idempotent inserts for:

```sql
MENU_LEAVE_REVIEW
LEAVE_VIEW_ALL
LEAVE_CONFIG_MANAGE
```

Map `MENU_LEAVE_REVIEW` to Manager user types. Map `LEAVE_VIEW_ALL` and `LEAVE_CONFIG_MANAGE` to Admin/HR user types.

---

## Task 2: Backend Models And DbContext

**Files:**
- Create: `backend-dotnet/Models/LeaveType.cs`
- Create: `backend-dotnet/Models/EmployeeLeaveBalance.cs`
- Create: `backend-dotnet/Models/LeaveRequest.cs`
- Modify: `backend-dotnet/Data/AppDbContext.cs`

- [ ] **Step 1: Add models**

Create models with `[Table]`, `[Column]`, `[Key]`, `[Required]`, FK navigation properties, and defaults matching the SQL schema.

Important property names:

```csharp
public string LeaveTypeName { get; set; } = string.Empty;
public decimal AnnualAllowanceDays { get; set; }
public bool IsPaid { get; set; } = true;
public bool IsActive { get; set; } = true;

public int BalanceYear { get; set; }
public decimal OpeningDays { get; set; }
public decimal UsedDays { get; set; }
public decimal PendingDays { get; set; }
public decimal AvailableDays { get; set; }

public DateTime StartDate { get; set; }
public DateTime EndDate { get; set; }
public decimal TotalDays { get; set; }
public string Status { get; set; } = "PENDING_MANAGER";
```

- [ ] **Step 2: Add DbSets**

Add to `AppDbContext`:

```csharp
public DbSet<LeaveType> LeaveTypes { get; set; }
public DbSet<EmployeeLeaveBalance> EmployeeLeaveBalances { get; set; }
public DbSet<LeaveRequest> LeaveRequests { get; set; }
```

---

## Task 3: Backend DTOs, Service, Controller

**Files:**
- Create: `backend-dotnet/DTOs/LeaveDtos.cs`
- Create: `backend-dotnet/Interfaces/ILeaveService.cs`
- Create: `backend-dotnet/Services/LeaveService.cs`
- Create: `backend-dotnet/Controllers/LeavesController.cs`
- Modify: `backend-dotnet/Program.cs`

- [ ] **Step 1: Define DTOs**

Include DTOs for:

```csharp
LeaveTypeDto, CreateLeaveTypeDto
LeaveBalanceDto, UpsertLeaveBalanceDto
LeaveRequestDto, CreateLeaveRequestDto, ReviewLeaveRequestDto
```

`ReviewLeaveRequestDto.Action` accepts only `APPROVE` or `REJECT`.

- [ ] **Step 2: Define service interface**

`ILeaveService` should expose employee methods, manager review methods, HR methods, and `HasPermissionAsync(long userTypeId, string permission)`.

- [ ] **Step 3: Implement employee request rules**

In `LeaveService`, create requests only when:

- leave type is active
- balance row exists for the leave start year
- total days > 0
- end date >= start date
- no overlapping pending/approved requests exist
- available balance is enough

Creating a request updates balance:

```text
pending_days += total_days
available_days -= total_days
```

- [ ] **Step 4: Implement manager review rules**

Manager review uses `EmployeeReportings` to limit requests to direct reports. Approve updates:

```text
pending_days -= total_days
used_days += total_days
status = APPROVED
```

Reject updates:

```text
pending_days -= total_days
available_days += total_days
status = REJECTED
```

- [ ] **Step 5: Implement HR methods**

HR can list all leave requests, manage leave types, and upsert balances.

- [ ] **Step 6: Add controller routes**

Add `LeavesController` routes exactly as listed in the spec. Use JWT `userId` and `userTypeId` claim helpers. Guard manager routes with `MENU_LEAVE_REVIEW`, HR all-view with `LEAVE_VIEW_ALL`, and HR config with `LEAVE_CONFIG_MANAGE`.

- [ ] **Step 7: Register service**

Add to `Program.cs`:

```csharp
builder.Services.AddScoped<EmployeeManagement.Api.Interfaces.ILeaveService, EmployeeManagement.Api.Services.LeaveService>();
```

---

## Task 4: Frontend API Service

**Files:**
- Create: `frontend/src/services/leaveService.js`

- [ ] **Step 1: Implement axios wrappers**

Add methods for employee self-service, manager review, HR all-view, leave types, and balances. Follow the object default export pattern used by `holidayService.js`.

---

## Task 5: Employee My Leaves Page

**Files:**
- Create: `frontend/src/pages/leaves/MyLeavesPage.jsx`

- [ ] **Step 1: Build employee UI**

Page should load leave types, my balances, and my leave requests. It should show balance cards/table, an apply form, and request history.

- [ ] **Step 2: Add edit/cancel for pending requests**

Only show edit/cancel for `PENDING_MANAGER`. Approved, rejected, and cancelled requests are read-only.

---

## Task 6: Manager And HR Pages

**Files:**
- Create: `frontend/src/pages/leaves/LeaveReviewPage.jsx`
- Create: `frontend/src/pages/leaves/LeaveHrReviewPage.jsx`

- [ ] **Step 1: Build manager review page**

List pending direct-report leave requests with remarks, approve, and reject actions.

- [ ] **Step 2: Build HR view page**

List all leave requests with filters for status, employee text, leave type, and date range. Keep HR page read-only for approvals.

---

## Task 7: Configuration Tabs

**Files:**
- Create: `frontend/src/pages/configurations/tabs/LeaveTypeTab.jsx`
- Create: `frontend/src/pages/configurations/tabs/LeaveBalanceTab.jsx`
- Modify: `frontend/src/pages/configurations/ConfigurationPage.jsx`

- [ ] **Step 1: Add Leave Type tab**

HR can create, edit, and deactivate leave types.

- [ ] **Step 2: Add Leave Balance tab**

HR can select employee, year, leave type, and set opening/used/pending/available days.

- [ ] **Step 3: Wire tabs conditionally**

Show tabs only when `hasRelativePermission(permissions, 'LEAVE_CONFIG_MANAGE')` is true.

---

## Task 8: Routes And Sidebar

**Files:**
- Modify: `frontend/src/routes/AppRoutes.jsx`
- Modify: `frontend/src/components/sidebar/Sidebar.jsx`

- [ ] **Step 1: Add routes**

Add:

```jsx
/my-leaves
/leave-review
/leave-hr-review
```

Protect `/leave-review` with `MENU_LEAVE_REVIEW` and `/leave-hr-review` with `LEAVE_VIEW_ALL`.

- [ ] **Step 2: Add sidebar links**

Show `My Leaves` for all authenticated users. Show manager and HR links only when their permission exists.

---

## Task 9: Verification

**Files:**
- Verify changed backend and frontend files.

- [ ] **Step 1: Build backend**

Run:

```powershell
dotnet build "d:\Employee Management System\backend-dotnet\EmployeeManagement.Api.csproj"
```

If IIS Express or Visual Studio locks the DLL, stop the API/debugger and retry.

- [ ] **Step 2: Build frontend**

Run:

```powershell
Set-Location "d:\Employee Management System\frontend"; npm run build
```

- [ ] **Step 3: Smoke test**

Validate:

- HR creates leave type.
- HR creates employee balance.
- Employee applies.
- Manager approves/rejects direct-report request.
- HR sees all requests.
- Permission guards block unauthorized users.
