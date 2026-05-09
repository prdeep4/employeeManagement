# DSR (Daily Status Report) Feature — Design Spec

**Date:** 2026-05-09  
**Project:** Employee Management System  
**Status:** Approved

---

## 1. Overview

Employees submit a daily report of their work tasks for manager approval. Each day's submission contains one or more task entries linked to a project. The assigned manager reviews pending submissions and approves or rejects them with optional remarks.

---

## 2. Database Schema

File to update: `backend-dotnet/Database/Scripts/07_dsrs.sql`

The current `dsrs` table is replaced by two tables.

### 2.1 `dsr_submissions` (parent — one per employee per day)

| Column | Type | Notes |
|---|---|---|
| `id` | BIGINT IDENTITY PK | |
| `user_id` | BIGINT NOT NULL FK → users | The employee who filed the report |
| `dsr_date` | DATE NOT NULL | The date being reported |
| `status` | NVARCHAR(20) NOT NULL DEFAULT 'DRAFT' | DRAFT, PENDING, APPROVED, REJECTED |
| `manager_remarks` | NVARCHAR(MAX) NULL | Set by manager on approve/reject |
| `reviewed_by_user_id` | BIGINT NULL FK → users | Manager who acted |
| `reviewed_at` | DATETIME NULL | When manager acted |
| `submitted_at` | DATETIME NULL | When employee clicked Submit |

**Unique constraint:** `(user_id, dsr_date)` — one submission per employee per day.

### 2.2 `dsr_tasks` (child — multiple per submission)

| Column | Type | Notes |
|---|---|---|
| `id` | BIGINT IDENTITY PK | |
| `submission_id` | BIGINT NOT NULL FK → dsr_submissions ON DELETE CASCADE | |
| `project_id` | BIGINT NOT NULL FK → projects | Required |
| `task_title` | NVARCHAR(300) NOT NULL | |
| `task_description` | NVARCHAR(MAX) NULL | |
| `hours_worked` | DECIMAL(5,2) NOT NULL | |

### 2.3 Status Flow

```
DRAFT ──── Submit ──→ PENDING ──── Approve ──→ APPROVED
                             └─── Reject  ──→ REJECTED ──── Resubmit ──→ PENDING
```

- Editing (add/remove/change tasks) is only allowed when status is **DRAFT** or **REJECTED**.
- Resubmitting a REJECTED submission resets status to **PENDING** and clears `manager_remarks`.

---

## 3. Backend (.NET API)

### 3.1 New Files

| Layer | File | Purpose |
|---|---|---|
| Model | `Models/DsrSubmission.cs` | EF entity for `dsr_submissions` |
| Model | `Models/DsrTask.cs` | EF entity for `dsr_tasks` |
| DTO | `DTOs/DsrDto.cs` | Request/response shapes (submission + tasks) |
| Interface | `Interfaces/IDsrService.cs` | Service contract |
| Service | `Services/DsrService.cs` | Business logic |
| Controller | `Controllers/DsrController.cs` | HTTP endpoints |

### 3.2 API Endpoints

**Base route:** `POST /api/dsr`

| Method | Path | Actor | Description |
|---|---|---|---|
| GET | `/api/dsr/my` | Employee | Get own submissions list (paginated), each with its task list |
| POST | `/api/dsr/my` | Employee | Create a new DRAFT submission (with initial tasks) |
| PUT | `/api/dsr/my/{id}` | Employee | Update a DRAFT or REJECTED submission (tasks + date) |
| POST | `/api/dsr/my/{id}/submit` | Employee | Change DRAFT/REJECTED → PENDING |
| DELETE | `/api/dsr/my/{id}` | Employee | Delete a DRAFT submission only |
| GET | `/api/dsr/review` | Manager | List PENDING submissions from their direct reports |
| PUT | `/api/dsr/review/{id}` | Manager | Approve or reject with remarks |
| GET | `/api/dsr/admin` | HR/Admin | List all submissions (filterable by userId, date, status) |
| GET | `/api/dsr/projects` | All | Active projects for dropdown |

### 3.3 Authorization Rules

- `userId` is read from the JWT claim — employees cannot access other employees' `/my` endpoints.
- Manager review: the service validates via `employee_reporting` that the submission's `user_id` maps to a direct report of the calling manager.
- Admin endpoint requires a permission check (e.g., `DSR_VIEW_ALL`).
- All endpoints require a valid JWT (`[Authorize]`).

### 3.4 DTOs

**`DsrSubmissionResponseDto`**
```json
{
  "id": 1,
  "dsrDate": "2026-05-09",
  "status": "PENDING",
  "submittedAt": "2026-05-09T09:00:00",
  "reviewedAt": null,
  "managerRemarks": null,
  "reviewedByUser": { "id": 5, "firstName": "Alice" },
  "totalHours": 8.0,
  "tasks": [
    {
      "id": 10,
      "projectId": 2,
      "projectName": "Project Alpha",
      "taskTitle": "Implemented login feature",
      "taskDescription": "...",
      "hoursWorked": 4.5
    }
  ]
}
```

**`CreateDsrSubmissionDto`** (POST body)
```json
{
  "dsrDate": "2026-05-09",
  "tasks": [
    { "projectId": 2, "taskTitle": "...", "taskDescription": "...", "hoursWorked": 4.5 }
  ]
}
```

**`ReviewDsrDto`** (PUT body — manager action)
```json
{
  "action": "APPROVE",  // or "REJECT"
  "managerRemarks": "Looks good."
}
```

---

## 4. Frontend (React)

### 4.1 New Files

| File | Purpose |
|---|---|
| `frontend/src/pages/dsr/MyDsrPage.jsx` | Employee self-service DSR page |
| `frontend/src/pages/dsr/DsrReviewPage.jsx` | Manager DSR review page |
| `frontend/src/components/dsr/DsrSubmissionModal.jsx` | Modal for create/edit DSR submission |
| `frontend/src/components/dsr/DsrTaskRow.jsx` | Inline task row (add/remove tasks in modal) |
| `frontend/src/components/dsr/DsrStatusBadge.jsx` | Colored status badge component |
| `frontend/src/services/dsrService.js` | API calls for all DSR endpoints |

### 4.2 Routes

| Route | Component | Permission Gate |
|---|---|---|
| `/my-dsr` | `MyDsrPage.jsx` | Logged-in users (all) |
| `/dsr-review` | `DsrReviewPage.jsx` | Permission: `MENU_DSR_REVIEW` |

### 4.3 Sidebar

Two new entries added to `Sidebar.jsx`:
- **"My DSR"** → `/my-dsr` — visible to all logged-in users
- **"DSR Review"** → `/dsr-review` — visible if user has `MENU_DSR_REVIEW` permission

### 4.4 My DSR Page (`/my-dsr`)

**Layout:**
1. **Page header** — "My Daily Status Reports" + "New DSR" button (opens modal)
2. **Submissions table** — columns: Date | Status (badge) | Total Hours | Submitted At | Actions
3. **Expand/collapse row** — clicking a row expands to show the task list inline (read-only)
4. **Actions per row:**
   - DRAFT: Edit (opens modal) + Delete
   - PENDING: No actions (awaiting manager)
   - APPROVED: View only (expand to see tasks)
   - REJECTED: Edit (opens modal, shows manager remarks) + Resubmit button

**Modal (`DsrSubmissionModal.jsx`):**
- Date picker at top
- Dynamic task list: each row has Project (dropdown), Task Title, Description (optional), Hours
- "Add Task" button appends a new blank row
- Remove (×) button on each task row
- Footer: "Save as Draft" + "Submit for Approval" buttons
- Validation: at least one task required; all tasks need project, title, and hours > 0

### 4.5 DSR Review Page (`/dsr-review`)

**Layout:**
1. **Filter bar** — Employee name search, Date range, Status filter (defaults to PENDING)
2. **Submissions list** — grouped, shows: Employee Name | Date | Total Hours | Status | Actions
3. **Expand row** — shows task list (project, title, description, hours) — read-only
4. **Action panel (per submission):**
   - Remarks text area (optional for approve, encouraged for reject)
   - "Approve" (green) and "Reject" (red) buttons — disabled if already reviewed
5. **History tab** — shows all reviewed submissions by this manager's team

### 4.6 Updated `DsrTab.jsx` (HR Section)

- Wire to `GET /api/dsr/admin?userId={employee.id}` instead of the placeholder `dsrService.getByUserId`
- Show submissions as read-only expandable rows (no edit/delete/approve actions from HR tab)
- Create `dsrService.js` with all API methods

### 4.7 `dsrService.js`

```js
// Methods:
getMySubmissions()
createSubmission(payload)
updateSubmission(id, payload)
submitForApproval(id)
deleteSubmission(id)
getReviewQueue(params)
reviewSubmission(id, reviewPayload)
getAdminDsrs(params)
getProjects()
```

---

## 5. Permissions

Two new permission entries in `system_permissions`:

| controller_name | action_name | permission |
|---|---|---|
| DsrController | Review | `MENU_DSR_REVIEW` |
| DsrController | Admin | `DSR_VIEW_ALL` |

Mapped via `user_type_permission_mapping` to the appropriate user types (Manager gets `MENU_DSR_REVIEW`, HR/Admin gets `DSR_VIEW_ALL`).

---

## 6. Error Handling

- Employee tries to submit a date that already has a PENDING/APPROVED submission → 409 Conflict
- Manager tries to review a submission not belonging to their team → 403 Forbidden
- Deleting a non-DRAFT submission → 400 Bad Request with clear message
- All API errors surface through the existing `parseApiError` utility in the frontend

---

## 7. Testing Considerations

- Unit test `DsrService`: create, submit, approve, reject, resubmit status transitions
- Validate the unique constraint prevents duplicate dates per user
- Test manager auth guard rejects cross-team access
- Frontend: test modal validation (no tasks, missing fields, hours = 0)

---

## 8. Out of Scope

- Email/push notifications when a DSR is approved or rejected
- DSR analytics dashboard or charts
- Bulk approval of multiple days at once
- HR editing individual tasks (HR view is read-only)
