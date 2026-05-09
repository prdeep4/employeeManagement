# DSR (Daily Status Report) Feature Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a full DSR workflow — employees submit daily task reports, managers approve/reject them, HR admins view all reports.

**Architecture:** Two-table parent-child design (`dsr_submissions` + `dsr_tasks`). Backend is ASP.NET Core Web API with EF Core (SQL Server). Frontend is React (Vite) with Bootstrap 5, react-hook-form, and React Router.

**Tech Stack:** C# / ASP.NET Core / EF Core / SQL Server / React 18 / Bootstrap 5 / react-hook-form / React Router v6

---

## File Structure

**Backend — create:**
- `backend-dotnet/Database/Scripts/07_dsrs.sql` ← replace existing
- `backend-dotnet/Models/DsrSubmission.cs` ← new
- `backend-dotnet/Models/DsrTask.cs` ← new
- `backend-dotnet/DTOs/DsrDtos.cs` ← new
- `backend-dotnet/Interfaces/IDsrService.cs` ← new
- `backend-dotnet/Services/DsrService.cs` ← new
- `backend-dotnet/Controllers/DsrController.cs` ← new

**Backend — modify:**
- `backend-dotnet/Data/AppDbContext.cs` ← remove old `Dsr` DbSet, add `DsrSubmissions` + `DsrTasks`
- `backend-dotnet/Program.cs` ← register `IDsrService`
- `backend-dotnet/Models/Dsr.cs` ← delete (replaced by two new models)

**Frontend — create:**
- `frontend/src/services/dsrService.js` ← new
- `frontend/src/components/dsr/DsrStatusBadge.jsx` ← new
- `frontend/src/components/dsr/DsrTaskRow.jsx` ← new
- `frontend/src/components/dsr/DsrSubmissionModal.jsx` ← new
- `frontend/src/pages/dsr/MyDsrPage.jsx` ← new
- `frontend/src/pages/dsr/DsrReviewPage.jsx` ← new

**Frontend — modify:**
- `frontend/src/components/hr/tabs/DsrTab.jsx` ← wire to admin API
- `frontend/src/routes/AppRoutes.jsx` ← add two new routes
- `frontend/src/components/sidebar/Sidebar.jsx` ← add nav links

---

## Task 1: Update Database Schema

**Files:**
- Modify: `backend-dotnet/Database/Scripts/07_dsrs.sql`

- [ ] **Step 1: Replace 07_dsrs.sql with the new two-table schema**

Replace the entire file contents with:

```sql
-- Drop old table if it exists (safe for fresh installs)
IF OBJECT_ID('dsr_tasks', 'U') IS NOT NULL DROP TABLE [dsr_tasks];
IF OBJECT_ID('dsr_submissions', 'U') IS NOT NULL DROP TABLE [dsr_submissions];
IF OBJECT_ID('dsrs', 'U') IS NOT NULL DROP TABLE [dsrs];
GO

CREATE TABLE [dsr_submissions] (
    [id]                   BIGINT IDENTITY(1,1) PRIMARY KEY,
    [user_id]              BIGINT NOT NULL,
    [dsr_date]             DATE NOT NULL,
    [status]               NVARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    [manager_remarks]      NVARCHAR(MAX) NULL,
    [reviewed_by_user_id]  BIGINT NULL,
    [reviewed_at]          DATETIME NULL,
    [submitted_at]         DATETIME NULL,
    CONSTRAINT [FK_dsrsub_users]    FOREIGN KEY ([user_id])             REFERENCES [users]([id]),
    CONSTRAINT [FK_dsrsub_reviewer] FOREIGN KEY ([reviewed_by_user_id]) REFERENCES [users]([id]),
    CONSTRAINT [UQ_dsrsub_user_date] UNIQUE ([user_id], [dsr_date])
);
GO

CREATE TABLE [dsr_tasks] (
    [id]               BIGINT IDENTITY(1,1) PRIMARY KEY,
    [submission_id]    BIGINT NOT NULL,
    [project_id]       BIGINT NOT NULL,
    [task_title]       NVARCHAR(300) NOT NULL,
    [task_description] NVARCHAR(MAX) NULL,
    [hours_worked]     DECIMAL(5,2) NOT NULL,
    CONSTRAINT [FK_dsrtask_submission] FOREIGN KEY ([submission_id]) REFERENCES [dsr_submissions]([id]) ON DELETE CASCADE,
    CONSTRAINT [FK_dsrtask_project]    FOREIGN KEY ([project_id])    REFERENCES [projects]([id])
);
GO
```

- [ ] **Step 2: Run the SQL on your database**

Open SQL Server Management Studio (or your preferred client) and execute `07_dsrs.sql` against the EMS database. Expected result: tables `dsr_submissions` and `dsr_tasks` created, old `dsrs` table dropped.

- [ ] **Step 3: Commit**

```bash
git add backend-dotnet/Database/Scripts/07_dsrs.sql
git commit -m "feat(db): replace dsrs table with dsr_submissions + dsr_tasks schema"
```

---

## Task 2: Backend Models

**Files:**
- Delete: `backend-dotnet/Models/Dsr.cs`
- Create: `backend-dotnet/Models/DsrSubmission.cs`
- Create: `backend-dotnet/Models/DsrTask.cs`
- Modify: `backend-dotnet/Data/AppDbContext.cs`

- [ ] **Step 1: Delete the old Dsr.cs model**

Delete the file `backend-dotnet/Models/Dsr.cs`. It maps to the old `dsr` table which no longer exists.

- [ ] **Step 2: Create DsrSubmission.cs**

Create `backend-dotnet/Models/DsrSubmission.cs`:

```csharp
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeManagement.Api.Models
{
    [Table("dsr_submissions")]
    public class DsrSubmission
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [Column("user_id")]
        public long UserId { get; set; }

        [ForeignKey("UserId")]
        public User? User { get; set; }

        [Column("dsr_date")]
        public DateTime DsrDate { get; set; }

        public string Status { get; set; } = "DRAFT";

        [Column("manager_remarks")]
        public string? ManagerRemarks { get; set; }

        [Column("reviewed_by_user_id")]
        public long? ReviewedByUserId { get; set; }

        [ForeignKey("ReviewedByUserId")]
        public User? ReviewedByUser { get; set; }

        [Column("reviewed_at")]
        public DateTime? ReviewedAt { get; set; }

        [Column("submitted_at")]
        public DateTime? SubmittedAt { get; set; }

        public ICollection<DsrTask> Tasks { get; set; } = new List<DsrTask>();
    }
}
```

- [ ] **Step 3: Create DsrTask.cs**

Create `backend-dotnet/Models/DsrTask.cs`:

```csharp
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeManagement.Api.Models
{
    [Table("dsr_tasks")]
    public class DsrTask
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [Column("submission_id")]
        public long SubmissionId { get; set; }

        [ForeignKey("SubmissionId")]
        public DsrSubmission? Submission { get; set; }

        [Column("project_id")]
        public long ProjectId { get; set; }

        [ForeignKey("ProjectId")]
        public Project? Project { get; set; }

        [Column("task_title")]
        public string TaskTitle { get; set; } = string.Empty;

        [Column("task_description")]
        public string? TaskDescription { get; set; }

        [Column("hours_worked")]
        public decimal HoursWorked { get; set; }
    }
}
```

- [ ] **Step 4: Update AppDbContext.cs**

In `backend-dotnet/Data/AppDbContext.cs`, remove the line:
```csharp
public DbSet<Dsr> Dsrs { get; set; }
```

And add these two lines after `public DbSet<Project> Projects { get; set; }`:
```csharp
public DbSet<DsrSubmission> DsrSubmissions { get; set; }
public DbSet<DsrTask> DsrTasks { get; set; }
```

The full updated file:

```csharp
using EmployeeManagement.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Api.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<User> Users { get; set; }
        public DbSet<UserType> UserTypes { get; set; }
        public DbSet<Auth> Auths { get; set; }
        public DbSet<Department> Departments { get; set; }
        public DbSet<Designation> Designations { get; set; }
        public DbSet<Project> Projects { get; set; }
        public DbSet<DsrSubmission> DsrSubmissions { get; set; }
        public DbSet<DsrTask> DsrTasks { get; set; }
        public DbSet<EmployeeReporting> EmployeeReportings { get; set; }
        public DbSet<PersonalDetail> PersonalDetails { get; set; }
        public DbSet<PresentDetail> PresentDetails { get; set; }
        public DbSet<EducationDetail> EducationDetails { get; set; }
        public DbSet<PreviousWorkExperience> PreviousWorkExperiences { get; set; }
        public DbSet<SystemPermission> SystemPermissions { get; set; }
        public DbSet<UserTypePermissionMapping> UserTypePermissionMappings { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
        }
    }
}
```

- [ ] **Step 5: Build the project to confirm no compile errors**

```bash
cd backend-dotnet
dotnet build
```

Expected: `Build succeeded. 0 Error(s)`

- [ ] **Step 6: Commit**

```bash
git add backend-dotnet/Models/DsrSubmission.cs backend-dotnet/Models/DsrTask.cs backend-dotnet/Data/AppDbContext.cs
git rm backend-dotnet/Models/Dsr.cs
git commit -m "feat(models): add DsrSubmission and DsrTask EF models, remove old Dsr model"
```

---

## Task 3: Backend DTOs

**Files:**
- Create: `backend-dotnet/DTOs/DsrDtos.cs`

- [ ] **Step 1: Create DsrDtos.cs**

Create `backend-dotnet/DTOs/DsrDtos.cs`:

```csharp
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace EmployeeManagement.Api.DTOs
{
    public class DsrTaskDto
    {
        public long Id { get; set; }
        public long ProjectId { get; set; }
        public string? ProjectName { get; set; }
        public string TaskTitle { get; set; } = string.Empty;
        public string? TaskDescription { get; set; }
        public decimal HoursWorked { get; set; }
    }

    public class DsrSubmissionResponseDto
    {
        public long Id { get; set; }
        public DateTime DsrDate { get; set; }
        public string Status { get; set; } = string.Empty;
        public DateTime? SubmittedAt { get; set; }
        public DateTime? ReviewedAt { get; set; }
        public string? ManagerRemarks { get; set; }
        public string? ReviewedByName { get; set; }
        public decimal TotalHours { get; set; }
        public long UserId { get; set; }
        public string? EmployeeName { get; set; }
        public List<DsrTaskDto> Tasks { get; set; } = new();
    }

    public class CreateDsrTaskDto
    {
        [Required]
        public long ProjectId { get; set; }

        [Required]
        [MaxLength(300)]
        public string TaskTitle { get; set; } = string.Empty;

        public string? TaskDescription { get; set; }

        [Required]
        [Range(0.5, 24)]
        public decimal HoursWorked { get; set; }
    }

    public class CreateDsrSubmissionDto
    {
        [Required]
        public DateTime DsrDate { get; set; }

        [Required]
        [MinLength(1, ErrorMessage = "At least one task is required.")]
        public List<CreateDsrTaskDto> Tasks { get; set; } = new();
    }

    public class ReviewDsrDto
    {
        [Required]
        public string Action { get; set; } = string.Empty; // "APPROVE" or "REJECT"

        public string? ManagerRemarks { get; set; }
    }
}
```

- [ ] **Step 2: Build to verify**

```bash
cd backend-dotnet
dotnet build
```

Expected: `Build succeeded. 0 Error(s)`

- [ ] **Step 3: Commit**

```bash
git add backend-dotnet/DTOs/DsrDtos.cs
git commit -m "feat(dtos): add DSR request/response DTO classes"
```

---

## Task 4: Backend Interface and Service

**Files:**
- Create: `backend-dotnet/Interfaces/IDsrService.cs`
- Create: `backend-dotnet/Services/DsrService.cs`

- [ ] **Step 1: Create IDsrService.cs**

Create `backend-dotnet/Interfaces/IDsrService.cs`:

```csharp
using EmployeeManagement.Api.DTOs;

namespace EmployeeManagement.Api.Interfaces
{
    public interface IDsrService
    {
        // Employee endpoints
        Task<IEnumerable<DsrSubmissionResponseDto>> GetMySubmissionsAsync(long userId);
        Task<DsrSubmissionResponseDto> CreateSubmissionAsync(long userId, CreateDsrSubmissionDto dto);
        Task<DsrSubmissionResponseDto?> UpdateSubmissionAsync(long userId, long submissionId, CreateDsrSubmissionDto dto);
        Task<DsrSubmissionResponseDto?> SubmitForApprovalAsync(long userId, long submissionId);
        Task<bool> DeleteSubmissionAsync(long userId, long submissionId);

        // Manager endpoint
        Task<IEnumerable<DsrSubmissionResponseDto>> GetReviewQueueAsync(long managerId);
        Task<DsrSubmissionResponseDto?> ReviewSubmissionAsync(long managerId, long submissionId, ReviewDsrDto dto);

        // Admin endpoint
        Task<IEnumerable<DsrSubmissionResponseDto>> GetAllSubmissionsAsync(long? userId, DateTime? date, string? status);

        // Shared
        Task<IEnumerable<DTOs.ProjectDto>> GetProjectsAsync();
    }
}
```

- [ ] **Step 2: Create DsrService.cs**

Create `backend-dotnet/Services/DsrService.cs`:

```csharp
using EmployeeManagement.Api.Data;
using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Interfaces;
using EmployeeManagement.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Api.Services
{
    public class DsrService : IDsrService
    {
        private readonly AppDbContext _context;

        public DsrService(AppDbContext context)
        {
            _context = context;
        }

        // ── Employee ────────────────────────────────────────────────────────────

        public async Task<IEnumerable<DsrSubmissionResponseDto>> GetMySubmissionsAsync(long userId)
        {
            return await _context.DsrSubmissions
                .Where(s => s.UserId == userId)
                .Include(s => s.Tasks).ThenInclude(t => t.Project)
                .Include(s => s.ReviewedByUser)
                .OrderByDescending(s => s.DsrDate)
                .Select(s => MapToDto(s))
                .ToListAsync();
        }

        public async Task<DsrSubmissionResponseDto> CreateSubmissionAsync(long userId, CreateDsrSubmissionDto dto)
        {
            var duplicate = await _context.DsrSubmissions
                .AnyAsync(s => s.UserId == userId && s.DsrDate.Date == dto.DsrDate.Date);
            if (duplicate)
                throw new InvalidOperationException("A DSR submission already exists for this date.");

            var submission = new DsrSubmission
            {
                UserId = userId,
                DsrDate = dto.DsrDate.Date,
                Status = "DRAFT",
                Tasks = dto.Tasks.Select(t => new DsrTask
                {
                    ProjectId = t.ProjectId,
                    TaskTitle = t.TaskTitle,
                    TaskDescription = t.TaskDescription,
                    HoursWorked = t.HoursWorked
                }).ToList()
            };

            _context.DsrSubmissions.Add(submission);
            await _context.SaveChangesAsync();

            return await GetSubmissionDtoAsync(submission.Id);
        }

        public async Task<DsrSubmissionResponseDto?> UpdateSubmissionAsync(long userId, long submissionId, CreateDsrSubmissionDto dto)
        {
            var submission = await _context.DsrSubmissions
                .Include(s => s.Tasks)
                .FirstOrDefaultAsync(s => s.Id == submissionId && s.UserId == userId);

            if (submission == null) return null;
            if (submission.Status != "DRAFT" && submission.Status != "REJECTED")
                throw new InvalidOperationException("Only DRAFT or REJECTED submissions can be edited.");

            // Check duplicate date (exclude self)
            var duplicate = await _context.DsrSubmissions
                .AnyAsync(s => s.UserId == userId && s.DsrDate.Date == dto.DsrDate.Date && s.Id != submissionId);
            if (duplicate)
                throw new InvalidOperationException("A DSR submission already exists for this date.");

            submission.DsrDate = dto.DsrDate.Date;

            // Replace tasks
            _context.DsrTasks.RemoveRange(submission.Tasks);
            submission.Tasks = dto.Tasks.Select(t => new DsrTask
            {
                SubmissionId = submission.Id,
                ProjectId = t.ProjectId,
                TaskTitle = t.TaskTitle,
                TaskDescription = t.TaskDescription,
                HoursWorked = t.HoursWorked
            }).ToList();

            await _context.SaveChangesAsync();
            return await GetSubmissionDtoAsync(submission.Id);
        }

        public async Task<DsrSubmissionResponseDto?> SubmitForApprovalAsync(long userId, long submissionId)
        {
            var submission = await _context.DsrSubmissions
                .FirstOrDefaultAsync(s => s.Id == submissionId && s.UserId == userId);

            if (submission == null) return null;
            if (submission.Status != "DRAFT" && submission.Status != "REJECTED")
                throw new InvalidOperationException("Only DRAFT or REJECTED submissions can be submitted.");

            submission.Status = "PENDING";
            submission.SubmittedAt = DateTime.UtcNow;
            submission.ManagerRemarks = null;

            await _context.SaveChangesAsync();
            return await GetSubmissionDtoAsync(submission.Id);
        }

        public async Task<bool> DeleteSubmissionAsync(long userId, long submissionId)
        {
            var submission = await _context.DsrSubmissions
                .FirstOrDefaultAsync(s => s.Id == submissionId && s.UserId == userId);

            if (submission == null) return false;
            if (submission.Status != "DRAFT")
                throw new InvalidOperationException("Only DRAFT submissions can be deleted.");

            _context.DsrSubmissions.Remove(submission);
            await _context.SaveChangesAsync();
            return true;
        }

        // ── Manager ─────────────────────────────────────────────────────────────

        public async Task<IEnumerable<DsrSubmissionResponseDto>> GetReviewQueueAsync(long managerId)
        {
            var reporteeIds = await _context.EmployeeReportings
                .Where(r => r.ManagerId == managerId)
                .Select(r => r.EmployeeId ?? 0)
                .ToListAsync();

            return await _context.DsrSubmissions
                .Where(s => reporteeIds.Contains(s.UserId) && s.Status == "PENDING")
                .Include(s => s.Tasks).ThenInclude(t => t.Project)
                .Include(s => s.User)
                .Include(s => s.ReviewedByUser)
                .OrderBy(s => s.SubmittedAt)
                .Select(s => MapToDto(s))
                .ToListAsync();
        }

        public async Task<DsrSubmissionResponseDto?> ReviewSubmissionAsync(long managerId, long submissionId, ReviewDsrDto dto)
        {
            var reporteeIds = await _context.EmployeeReportings
                .Where(r => r.ManagerId == managerId)
                .Select(r => r.EmployeeId ?? 0)
                .ToListAsync();

            var submission = await _context.DsrSubmissions
                .FirstOrDefaultAsync(s => s.Id == submissionId && reporteeIds.Contains(s.UserId));

            if (submission == null) return null;
            if (submission.Status != "PENDING")
                throw new InvalidOperationException("Only PENDING submissions can be reviewed.");

            submission.Status = dto.Action.ToUpper() == "APPROVE" ? "APPROVED" : "REJECTED";
            submission.ManagerRemarks = dto.ManagerRemarks;
            submission.ReviewedByUserId = managerId;
            submission.ReviewedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return await GetSubmissionDtoAsync(submission.Id);
        }

        // ── Admin ────────────────────────────────────────────────────────────────

        public async Task<IEnumerable<DsrSubmissionResponseDto>> GetAllSubmissionsAsync(long? userId, DateTime? date, string? status)
        {
            var query = _context.DsrSubmissions
                .Include(s => s.Tasks).ThenInclude(t => t.Project)
                .Include(s => s.User)
                .Include(s => s.ReviewedByUser)
                .AsQueryable();

            if (userId.HasValue)
                query = query.Where(s => s.UserId == userId.Value);
            if (date.HasValue)
                query = query.Where(s => s.DsrDate.Date == date.Value.Date);
            if (!string.IsNullOrWhiteSpace(status))
                query = query.Where(s => s.Status == status.ToUpper());

            return await query
                .OrderByDescending(s => s.DsrDate)
                .Select(s => MapToDto(s))
                .ToListAsync();
        }

        // ── Shared ───────────────────────────────────────────────────────────────

        public async Task<IEnumerable<ProjectDto>> GetProjectsAsync()
        {
            return await _context.Projects
                .Select(p => new ProjectDto
                {
                    Id = p.Id,
                    ProjectName = p.ProjectName,
                    ClientName = p.ClientName,
                    Description = p.Description,
                    Status = p.Status
                }).ToListAsync();
        }

        // ── Private helpers ──────────────────────────────────────────────────────

        private async Task<DsrSubmissionResponseDto> GetSubmissionDtoAsync(long id)
        {
            var s = await _context.DsrSubmissions
                .Include(x => x.Tasks).ThenInclude(t => t.Project)
                .Include(x => x.User)
                .Include(x => x.ReviewedByUser)
                .FirstAsync(x => x.Id == id);

            return MapToDto(s);
        }

        private static DsrSubmissionResponseDto MapToDto(DsrSubmission s)
        {
            return new DsrSubmissionResponseDto
            {
                Id = s.Id,
                DsrDate = s.DsrDate,
                Status = s.Status,
                SubmittedAt = s.SubmittedAt,
                ReviewedAt = s.ReviewedAt,
                ManagerRemarks = s.ManagerRemarks,
                ReviewedByName = s.ReviewedByUser != null
                    ? $"{s.ReviewedByUser.FirstName} {s.ReviewedByUser.Surname}"
                    : null,
                UserId = s.UserId,
                EmployeeName = s.User != null
                    ? $"{s.User.FirstName} {s.User.Surname}"
                    : null,
                TotalHours = s.Tasks.Sum(t => t.HoursWorked),
                Tasks = s.Tasks.Select(t => new DsrTaskDto
                {
                    Id = t.Id,
                    ProjectId = t.ProjectId,
                    ProjectName = t.Project?.ProjectName,
                    TaskTitle = t.TaskTitle,
                    TaskDescription = t.TaskDescription,
                    HoursWorked = t.HoursWorked
                }).ToList()
            };
        }
    }
}
```

- [ ] **Step 3: Build to verify**

```bash
cd backend-dotnet
dotnet build
```

Expected: `Build succeeded. 0 Error(s)`

- [ ] **Step 4: Commit**

```bash
git add backend-dotnet/Interfaces/IDsrService.cs backend-dotnet/Services/DsrService.cs
git commit -m "feat(service): add DsrService with employee, manager, and admin operations"
```

---

## Task 5: Backend Controller + DI Registration

**Files:**
- Create: `backend-dotnet/Controllers/DsrController.cs`
- Modify: `backend-dotnet/Program.cs`

- [ ] **Step 1: Create DsrController.cs**

Create `backend-dotnet/Controllers/DsrController.cs`:

```csharp
using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeManagement.Api.Controllers
{
    [Route("api/dsr")]
    [ApiController]
    [Authorize]
    public class DsrController : ControllerBase
    {
        private readonly IDsrService _dsrService;

        public DsrController(IDsrService dsrService)
        {
            _dsrService = dsrService;
        }

        // ── Employee endpoints ──────────────────────────────────────────────────

        [HttpGet("my")]
        public async Task<IActionResult> GetMySubmissions()
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();
            var result = await _dsrService.GetMySubmissionsAsync(userId.Value);
            return Ok(result);
        }

        [HttpPost("my")]
        public async Task<IActionResult> CreateSubmission([FromBody] CreateDsrSubmissionDto dto)
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();
            try
            {
                var result = await _dsrService.CreateSubmissionAsync(userId.Value, dto);
                return CreatedAtAction(nameof(GetMySubmissions), result);
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }

        [HttpPut("my/{id}")]
        public async Task<IActionResult> UpdateSubmission(long id, [FromBody] CreateDsrSubmissionDto dto)
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();
            try
            {
                var result = await _dsrService.UpdateSubmissionAsync(userId.Value, id, dto);
                if (result == null) return NotFound();
                return Ok(result);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPost("my/{id}/submit")]
        public async Task<IActionResult> SubmitForApproval(long id)
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();
            try
            {
                var result = await _dsrService.SubmitForApprovalAsync(userId.Value, id);
                if (result == null) return NotFound();
                return Ok(result);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("my/{id}")]
        public async Task<IActionResult> DeleteSubmission(long id)
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();
            try
            {
                var deleted = await _dsrService.DeleteSubmissionAsync(userId.Value, id);
                if (!deleted) return NotFound();
                return NoContent();
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // ── Manager endpoints ───────────────────────────────────────────────────

        [HttpGet("review")]
        public async Task<IActionResult> GetReviewQueue()
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();
            var result = await _dsrService.GetReviewQueueAsync(userId.Value);
            return Ok(result);
        }

        [HttpPut("review/{id}")]
        public async Task<IActionResult> ReviewSubmission(long id, [FromBody] ReviewDsrDto dto)
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();
            try
            {
                var result = await _dsrService.ReviewSubmissionAsync(userId.Value, id, dto);
                if (result == null) return NotFound(new { message = "Submission not found or not in your team." });
                return Ok(result);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // ── Admin endpoint ──────────────────────────────────────────────────────

        [HttpGet("admin")]
        public async Task<IActionResult> GetAllSubmissions(
            [FromQuery] long? userId,
            [FromQuery] DateTime? date,
            [FromQuery] string? status)
        {
            var result = await _dsrService.GetAllSubmissionsAsync(userId, date, status);
            return Ok(result);
        }

        // ── Shared endpoint ─────────────────────────────────────────────────────

        [HttpGet("projects")]
        public async Task<IActionResult> GetProjects()
        {
            var result = await _dsrService.GetProjectsAsync();
            return Ok(result);
        }

        // ── Helper ──────────────────────────────────────────────────────────────

        private long? GetCurrentUserId()
        {
            var claim = User.FindFirst("userId")?.Value;
            return long.TryParse(claim, out var id) ? id : null;
        }
    }
}
```

- [ ] **Step 2: Register IDsrService in Program.cs**

In `backend-dotnet/Program.cs`, add the following line after the existing service registrations (after the `IConfigurationService` line):

```csharp
builder.Services.AddScoped<EmployeeManagement.Api.Interfaces.IDsrService, EmployeeManagement.Api.Services.DsrService>();
```

- [ ] **Step 3: Build to verify**

```bash
cd backend-dotnet
dotnet build
```

Expected: `Build succeeded. 0 Error(s)`

- [ ] **Step 4: Start the API and verify endpoints appear in Swagger**

```bash
cd backend-dotnet
dotnet run
```

Open `https://localhost:<port>/swagger`. Confirm the DSR endpoints are listed:
- `GET /api/dsr/my`
- `POST /api/dsr/my`
- `PUT /api/dsr/my/{id}`
- `POST /api/dsr/my/{id}/submit`
- `DELETE /api/dsr/my/{id}`
- `GET /api/dsr/review`
- `PUT /api/dsr/review/{id}`
- `GET /api/dsr/admin`
- `GET /api/dsr/projects`

- [ ] **Step 5: Commit**

```bash
git add backend-dotnet/Controllers/DsrController.cs backend-dotnet/Program.cs
git commit -m "feat(api): add DsrController with employee, manager, and admin endpoints"
```

---

## Task 6: Frontend Service

**Files:**
- Create: `frontend/src/services/dsrService.js`

- [ ] **Step 1: Create dsrService.js**

Create `frontend/src/services/dsrService.js`:

```js
import api from '../api/api';

const dsrService = {
  // Employee
  getMySubmissions: async () => {
    const response = await api.get('/dsr/my');
    return response.data;
  },

  createSubmission: async (payload) => {
    const response = await api.post('/dsr/my', payload);
    return response.data;
  },

  updateSubmission: async (id, payload) => {
    const response = await api.put(`/dsr/my/${id}`, payload);
    return response.data;
  },

  submitForApproval: async (id) => {
    const response = await api.post(`/dsr/my/${id}/submit`);
    return response.data;
  },

  deleteSubmission: async (id) => {
    await api.delete(`/dsr/my/${id}`);
  },

  // Manager
  getReviewQueue: async () => {
    const response = await api.get('/dsr/review');
    return response.data;
  },

  reviewSubmission: async (id, reviewPayload) => {
    const response = await api.put(`/dsr/review/${id}`, reviewPayload);
    return response.data;
  },

  // Admin (HR)
  getAdminSubmissions: async (params) => {
    const response = await api.get('/dsr/admin', { params });
    return response.data;
  },

  // Shared
  getProjects: async () => {
    const response = await api.get('/dsr/projects');
    return response.data;
  },
};

export default dsrService;
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/services/dsrService.js
git commit -m "feat(frontend): add dsrService API client"
```

---

## Task 7: Shared DSR UI Components

**Files:**
- Create: `frontend/src/components/dsr/DsrStatusBadge.jsx`
- Create: `frontend/src/components/dsr/DsrTaskRow.jsx`

- [ ] **Step 1: Create DsrStatusBadge.jsx**

Create `frontend/src/components/dsr/DsrStatusBadge.jsx`:

```jsx
import React from 'react';

const STATUS_MAP = {
  DRAFT:    { bg: 'secondary', label: 'Draft' },
  PENDING:  { bg: 'warning text-dark', label: 'Pending' },
  APPROVED: { bg: 'success', label: 'Approved' },
  REJECTED: { bg: 'danger', label: 'Rejected' },
};

const DsrStatusBadge = ({ status }) => {
  const config = STATUS_MAP[status] || { bg: 'secondary', label: status };
  return (
    <span className={`badge bg-${config.bg}`}>{config.label}</span>
  );
};

export default DsrStatusBadge;
```

- [ ] **Step 2: Create DsrTaskRow.jsx**

Create `frontend/src/components/dsr/DsrTaskRow.jsx`:

```jsx
import React from 'react';

const DsrTaskRow = ({ index, task, projects, onChange, onRemove, readOnly }) => {
  const handle = (field, value) => onChange(index, { ...task, [field]: value });

  return (
    <div className="border rounded p-2 mb-2 bg-light position-relative">
      {!readOnly && (
        <button
          type="button"
          className="btn-close position-absolute top-0 end-0 m-1"
          aria-label="Remove task"
          onClick={() => onRemove(index)}
        />
      )}
      <div className="row g-2">
        <div className="col-md-4">
          <label className="form-label fw-semibold">Project <span className="text-danger">*</span></label>
          {readOnly ? (
            <div className="form-control-plaintext">{task.projectName || task.projectId}</div>
          ) : (
            <select
              className="form-select form-select-sm"
              value={task.projectId || ''}
              onChange={e => handle('projectId', Number(e.target.value))}
              required
            >
              <option value="">-- Select Project --</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.projectName}</option>
              ))}
            </select>
          )}
        </div>
        <div className="col-md-5">
          <label className="form-label fw-semibold">Task Title <span className="text-danger">*</span></label>
          {readOnly ? (
            <div className="form-control-plaintext">{task.taskTitle}</div>
          ) : (
            <input
              type="text"
              className="form-control form-control-sm"
              value={task.taskTitle || ''}
              onChange={e => handle('taskTitle', e.target.value)}
              placeholder="e.g. Implemented login API"
              required
            />
          )}
        </div>
        <div className="col-md-3">
          <label className="form-label fw-semibold">Hours <span className="text-danger">*</span></label>
          {readOnly ? (
            <div className="form-control-plaintext">{task.hoursWorked}h</div>
          ) : (
            <input
              type="number"
              className="form-control form-control-sm"
              value={task.hoursWorked || ''}
              onChange={e => handle('hoursWorked', parseFloat(e.target.value))}
              step="0.5"
              min="0.5"
              max="24"
              required
            />
          )}
        </div>
        <div className="col-12">
          <label className="form-label fw-semibold">Description</label>
          {readOnly ? (
            <div className="form-control-plaintext text-muted small">{task.taskDescription || '—'}</div>
          ) : (
            <textarea
              className="form-control form-control-sm"
              rows={2}
              value={task.taskDescription || ''}
              onChange={e => handle('taskDescription', e.target.value)}
              placeholder="Optional: describe what you did"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default DsrTaskRow;
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/components/dsr/DsrStatusBadge.jsx frontend/src/components/dsr/DsrTaskRow.jsx
git commit -m "feat(components): add DsrStatusBadge and DsrTaskRow shared components"
```

---

## Task 8: DSR Submission Modal

**Files:**
- Create: `frontend/src/components/dsr/DsrSubmissionModal.jsx`

- [ ] **Step 1: Create DsrSubmissionModal.jsx**

Create `frontend/src/components/dsr/DsrSubmissionModal.jsx`:

```jsx
import React, { useState, useEffect } from 'react';
import DsrTaskRow from './DsrTaskRow';
import dsrService from '../../../services/dsrService';

const emptyTask = () => ({ projectId: '', taskTitle: '', taskDescription: '', hoursWorked: '' });

const DsrSubmissionModal = ({ show, submission, onClose, onSaved }) => {
  const [projects, setProjects] = useState([]);
  const [dsrDate, setDsrDate] = useState('');
  const [tasks, setTasks] = useState([emptyTask()]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dsrService.getProjects().then(setProjects).catch(() => {});
  }, []);

  useEffect(() => {
    if (!show) return;
    setError('');
    if (submission) {
      setDsrDate(submission.dsrDate ? submission.dsrDate.substring(0, 10) : '');
      setTasks(
        submission.tasks && submission.tasks.length > 0
          ? submission.tasks.map(t => ({
              projectId: t.projectId,
              taskTitle: t.taskTitle,
              taskDescription: t.taskDescription || '',
              hoursWorked: t.hoursWorked,
            }))
          : [emptyTask()]
      );
    } else {
      setDsrDate('');
      setTasks([emptyTask()]);
    }
  }, [show, submission]);

  const handleTaskChange = (index, updated) => {
    setTasks(prev => prev.map((t, i) => (i === index ? updated : t)));
  };

  const handleTaskRemove = (index) => {
    setTasks(prev => prev.filter((_, i) => i !== index));
  };

  const validate = () => {
    if (!dsrDate) return 'Please select a date.';
    if (tasks.length === 0) return 'Please add at least one task.';
    for (let i = 0; i < tasks.length; i++) {
      const t = tasks[i];
      if (!t.projectId) return `Task ${i + 1}: Please select a project.`;
      if (!t.taskTitle?.trim()) return `Task ${i + 1}: Task title is required.`;
      if (!t.hoursWorked || Number(t.hoursWorked) <= 0) return `Task ${i + 1}: Hours must be greater than 0.`;
    }
    return null;
  };

  const buildPayload = () => ({
    dsrDate,
    tasks: tasks.map(t => ({
      projectId: Number(t.projectId),
      taskTitle: t.taskTitle,
      taskDescription: t.taskDescription || null,
      hoursWorked: Number(t.hoursWorked),
    })),
  });

  const handleSaveDraft = async () => {
    const validationError = validate();
    if (validationError) { setError(validationError); return; }
    setSaving(true);
    setError('');
    try {
      let saved;
      if (submission) {
        saved = await dsrService.updateSubmission(submission.id, buildPayload());
      } else {
        saved = await dsrService.createSubmission(buildPayload());
      }
      onSaved(saved);
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save DSR.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitForApproval = async () => {
    const validationError = validate();
    if (validationError) { setError(validationError); return; }
    setSaving(true);
    setError('');
    try {
      let saved;
      if (submission) {
        saved = await dsrService.updateSubmission(submission.id, buildPayload());
        saved = await dsrService.submitForApproval(submission.id);
      } else {
        const created = await dsrService.createSubmission(buildPayload());
        saved = await dsrService.submitForApproval(created.id);
      }
      onSaved(saved);
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to submit DSR.');
    } finally {
      setSaving(false);
    }
  };

  if (!show) return null;

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-lg modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              {submission ? 'Edit DSR Submission' : 'New DSR Submission'}
            </h5>
            <button type="button" className="btn-close" onClick={onClose} />
          </div>
          <div className="modal-body">
            {error && <div className="alert alert-danger py-2">{error}</div>}

            <div className="mb-3">
              <label className="form-label fw-semibold">
                Date <span className="text-danger">*</span>
              </label>
              <input
                type="date"
                className="form-control"
                value={dsrDate}
                onChange={e => setDsrDate(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className="mb-2 d-flex justify-content-between align-items-center">
              <span className="fw-semibold">Tasks</span>
              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                onClick={() => setTasks(prev => [...prev, emptyTask()])}
              >
                + Add Task
              </button>
            </div>

            {tasks.map((task, i) => (
              <DsrTaskRow
                key={i}
                index={i}
                task={task}
                projects={projects}
                onChange={handleTaskChange}
                onRemove={handleTaskRemove}
                readOnly={false}
              />
            ))}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="button" className="btn btn-outline-primary" onClick={handleSaveDraft} disabled={saving}>
              {saving ? 'Saving...' : 'Save as Draft'}
            </button>
            <button type="button" className="btn btn-primary" onClick={handleSubmitForApproval} disabled={saving}>
              {saving ? 'Submitting...' : 'Submit for Approval'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DsrSubmissionModal;
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/components/dsr/DsrSubmissionModal.jsx
git commit -m "feat(components): add DsrSubmissionModal with task list and draft/submit actions"
```

---

## Task 9: My DSR Page (Employee)

**Files:**
- Create: `frontend/src/pages/dsr/MyDsrPage.jsx`

- [ ] **Step 1: Create MyDsrPage.jsx**

Create `frontend/src/pages/dsr/MyDsrPage.jsx`:

```jsx
import React, { useEffect, useState } from 'react';
import dsrService from '../../services/dsrService';
import DsrStatusBadge from '../../components/dsr/DsrStatusBadge';
import DsrSubmissionModal from '../../components/dsr/DsrSubmissionModal';
import DsrTaskRow from '../../components/dsr/DsrTaskRow';

const MyDsrPage = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSubmission, setEditingSubmission] = useState(null);
  const [actionError, setActionError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const data = await dsrService.getMySubmissions();
      setSubmissions(Array.isArray(data) ? data : []);
    } catch {
      setSubmissions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openNew = () => {
    setEditingSubmission(null);
    setModalOpen(true);
  };

  const openEdit = (sub) => {
    setEditingSubmission(sub);
    setModalOpen(true);
  };

  const handleSaved = (saved) => {
    setSubmissions(prev => {
      const idx = prev.findIndex(s => s.id === saved.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = saved;
        return updated;
      }
      return [saved, ...prev];
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this draft DSR?')) return;
    setActionError('');
    try {
      await dsrService.deleteSubmission(id);
      setSubmissions(prev => prev.filter(s => s.id !== id));
    } catch (err) {
      setActionError(err?.response?.data?.message || 'Failed to delete DSR.');
    }
  };

  const handleResubmit = async (sub) => {
    openEdit(sub);
  };

  const toggleExpand = (id) => setExpandedId(prev => prev === id ? null : id);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">My Daily Status Reports</h1>
        <button className="btn btn-primary" onClick={openNew}>+ New DSR</button>
      </div>

      {actionError && (
        <div className="alert alert-danger alert-dismissible">
          {actionError}
          <button type="button" className="btn-close" onClick={() => setActionError('')} />
        </div>
      )}

      {loading ? (
        <div className="text-center py-5"><div className="spinner-border" /></div>
      ) : submissions.length === 0 ? (
        <div className="card card-body text-center text-muted py-5">
          No DSR submissions yet. Click <strong>+ New DSR</strong> to get started.
        </div>
      ) : (
        <div className="card shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th style={{ width: 40 }}></th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Total Hours</th>
                  <th>Submitted</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map(sub => (
                  <React.Fragment key={sub.id}>
                    <tr>
                      <td>
                        <button
                          className="btn btn-sm btn-link p-0"
                          onClick={() => toggleExpand(sub.id)}
                          title={expandedId === sub.id ? 'Collapse' : 'Expand tasks'}
                        >
                          {expandedId === sub.id ? '▲' : '▼'}
                        </button>
                      </td>
                      <td>{sub.dsrDate ? sub.dsrDate.substring(0, 10) : '—'}</td>
                      <td><DsrStatusBadge status={sub.status} /></td>
                      <td>{sub.totalHours}h</td>
                      <td className="small text-muted">
                        {sub.submittedAt ? new Date(sub.submittedAt).toLocaleDateString() : '—'}
                      </td>
                      <td>
                        {(sub.status === 'DRAFT') && (
                          <>
                            <button className="btn btn-sm btn-outline-primary me-1" onClick={() => openEdit(sub)}>Edit</button>
                            <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(sub.id)}>Delete</button>
                          </>
                        )}
                        {sub.status === 'REJECTED' && (
                          <button className="btn btn-sm btn-outline-warning" onClick={() => handleResubmit(sub)}>
                            Edit &amp; Resubmit
                          </button>
                        )}
                        {(sub.status === 'PENDING' || sub.status === 'APPROVED') && (
                          <span className="text-muted small">—</span>
                        )}
                      </td>
                    </tr>
                    {expandedId === sub.id && (
                      <tr>
                        <td colSpan={6} className="p-0">
                          <div className="px-4 py-3 bg-white border-top">
                            {sub.status === 'REJECTED' && sub.managerRemarks && (
                              <div className="alert alert-danger py-2 mb-3">
                                <strong>Manager Remarks:</strong> {sub.managerRemarks}
                                {sub.reviewedByName && <span className="text-muted ms-2">— {sub.reviewedByName}</span>}
                              </div>
                            )}
                            {sub.status === 'APPROVED' && sub.managerRemarks && (
                              <div className="alert alert-success py-2 mb-3">
                                <strong>Manager Remarks:</strong> {sub.managerRemarks}
                              </div>
                            )}
                            <div className="mb-1 fw-semibold text-muted small">TASKS</div>
                            {sub.tasks && sub.tasks.map((task, i) => (
                              <DsrTaskRow
                                key={task.id}
                                index={i}
                                task={task}
                                projects={[]}
                                onChange={() => {}}
                                onRemove={() => {}}
                                readOnly
                              />
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <DsrSubmissionModal
        show={modalOpen}
        submission={editingSubmission}
        onClose={() => setModalOpen(false)}
        onSaved={handleSaved}
      />
    </div>
  );
};

export default MyDsrPage;
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/pages/dsr/MyDsrPage.jsx
git commit -m "feat(pages): add MyDsrPage for employee DSR self-service"
```

---

## Task 10: DSR Review Page (Manager)

**Files:**
- Create: `frontend/src/pages/dsr/DsrReviewPage.jsx`

- [ ] **Step 1: Create DsrReviewPage.jsx**

Create `frontend/src/pages/dsr/DsrReviewPage.jsx`:

```jsx
import React, { useEffect, useState } from 'react';
import dsrService from '../../services/dsrService';
import DsrStatusBadge from '../../components/dsr/DsrStatusBadge';
import DsrTaskRow from '../../components/dsr/DsrTaskRow';

const DsrReviewPage = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [remarks, setRemarks] = useState({});
  const [actionMsg, setActionMsg] = useState('');
  const [processing, setProcessing] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await dsrService.getReviewQueue();
      setSubmissions(Array.isArray(data) ? data : []);
    } catch {
      setSubmissions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const toggleExpand = (id) => setExpandedId(prev => prev === id ? null : id);

  const handleReview = async (id, action) => {
    setActionMsg('');
    setProcessing(id + action);
    try {
      await dsrService.reviewSubmission(id, {
        action,
        managerRemarks: remarks[id] || null,
      });
      setActionMsg(`DSR ${action === 'APPROVE' ? 'approved' : 'rejected'} successfully.`);
      await load();
    } catch (err) {
      setActionMsg(err?.response?.data?.message || 'Action failed.');
    } finally {
      setProcessing(null);
    }
  };

  return (
    <div>
      <h1 className="mb-4">DSR Review Queue</h1>

      {actionMsg && (
        <div className="alert alert-info alert-dismissible">
          {actionMsg}
          <button type="button" className="btn-close" onClick={() => setActionMsg('')} />
        </div>
      )}

      {loading ? (
        <div className="text-center py-5"><div className="spinner-border" /></div>
      ) : submissions.length === 0 ? (
        <div className="card card-body text-center text-muted py-5">
          No pending DSR submissions from your team.
        </div>
      ) : (
        <div className="card shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th style={{ width: 40 }}></th>
                  <th>Employee</th>
                  <th>Date</th>
                  <th>Total Hours</th>
                  <th>Status</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map(sub => (
                  <React.Fragment key={sub.id}>
                    <tr className="align-middle">
                      <td>
                        <button
                          className="btn btn-sm btn-link p-0"
                          onClick={() => toggleExpand(sub.id)}
                          title="View tasks"
                        >
                          {expandedId === sub.id ? '▲' : '▼'}
                        </button>
                      </td>
                      <td className="fw-semibold">{sub.employeeName || `User #${sub.userId}`}</td>
                      <td>{sub.dsrDate ? sub.dsrDate.substring(0, 10) : '—'}</td>
                      <td>{sub.totalHours}h</td>
                      <td><DsrStatusBadge status={sub.status} /></td>
                      <td className="small text-muted">
                        {sub.submittedAt ? new Date(sub.submittedAt).toLocaleString() : '—'}
                      </td>
                    </tr>
                    {expandedId === sub.id && (
                      <tr>
                        <td colSpan={6} className="p-0">
                          <div className="px-4 py-3 bg-light border-top">
                            <div className="mb-1 fw-semibold text-muted small">TASKS</div>
                            {sub.tasks && sub.tasks.map((task, i) => (
                              <DsrTaskRow
                                key={task.id}
                                index={i}
                                task={task}
                                projects={[]}
                                onChange={() => {}}
                                onRemove={() => {}}
                                readOnly
                              />
                            ))}

                            <div className="mt-3">
                              <label className="form-label fw-semibold">Remarks (optional)</label>
                              <textarea
                                className="form-control mb-2"
                                rows={2}
                                value={remarks[sub.id] || ''}
                                onChange={e => setRemarks(prev => ({ ...prev, [sub.id]: e.target.value }))}
                                placeholder="Add remarks for the employee..."
                              />
                              <div className="d-flex gap-2">
                                <button
                                  className="btn btn-success"
                                  disabled={!!processing}
                                  onClick={() => handleReview(sub.id, 'APPROVE')}
                                >
                                  {processing === sub.id + 'APPROVE' ? 'Approving...' : 'Approve'}
                                </button>
                                <button
                                  className="btn btn-danger"
                                  disabled={!!processing}
                                  onClick={() => handleReview(sub.id, 'REJECT')}
                                >
                                  {processing === sub.id + 'REJECT' ? 'Rejecting...' : 'Reject'}
                                </button>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default DsrReviewPage;
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/pages/dsr/DsrReviewPage.jsx
git commit -m "feat(pages): add DsrReviewPage for manager approval workflow"
```

---

## Task 11: Update DsrTab (HR Section)

**Files:**
- Modify: `frontend/src/components/hr/tabs/DsrTab.jsx`

- [ ] **Step 1: Replace DsrTab.jsx to use the admin API**

Replace the entire content of `frontend/src/components/hr/tabs/DsrTab.jsx`:

```jsx
import React, { useEffect, useState } from 'react';
import dsrService from '../../../services/dsrService';
import DsrStatusBadge from '../../dsr/DsrStatusBadge';
import DsrTaskRow from '../../dsr/DsrTaskRow';

const DsrTab = ({ employee }) => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    if (!employee) return;
    setLoading(true);
    dsrService.getAdminSubmissions({ userId: employee.id })
      .then(data => setSubmissions(Array.isArray(data) ? data : []))
      .catch(() => setSubmissions([]))
      .finally(() => setLoading(false));
  }, [employee]);

  if (!employee) return null;

  const toggleExpand = (id) => setExpandedId(prev => prev === id ? null : id);

  return (
    <div className="card card-body shadow-sm">
      <h6>Daily Status Reports</h6>
      {loading ? (
        <div className="text-center py-3"><div className="spinner-border spinner-border-sm" /></div>
      ) : submissions.length === 0 ? (
        <p className="text-muted">No DSR submissions for this employee.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-sm">
            <thead>
              <tr>
                <th></th>
                <th>Date</th>
                <th>Status</th>
                <th>Total Hours</th>
                <th>Reviewed By</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map(sub => (
                <React.Fragment key={sub.id}>
                  <tr>
                    <td>
                      <button
                        className="btn btn-sm btn-link p-0"
                        onClick={() => toggleExpand(sub.id)}
                      >
                        {expandedId === sub.id ? '▲' : '▼'}
                      </button>
                    </td>
                    <td>{sub.dsrDate ? sub.dsrDate.substring(0, 10) : '—'}</td>
                    <td><DsrStatusBadge status={sub.status} /></td>
                    <td>{sub.totalHours}h</td>
                    <td className="small text-muted">{sub.reviewedByName || '—'}</td>
                  </tr>
                  {expandedId === sub.id && (
                    <tr>
                      <td colSpan={5} className="p-0">
                        <div className="px-3 py-2 bg-light border-top">
                          {sub.managerRemarks && (
                            <div className="alert alert-secondary py-1 small mb-2">
                              <strong>Remarks:</strong> {sub.managerRemarks}
                            </div>
                          )}
                          {sub.tasks && sub.tasks.map((task, i) => (
                            <DsrTaskRow
                              key={task.id}
                              index={i}
                              task={task}
                              projects={[]}
                              onChange={() => {}}
                              onRemove={() => {}}
                              readOnly
                            />
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default DsrTab;
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/components/hr/tabs/DsrTab.jsx
git commit -m "feat(hr): wire DsrTab to admin API with read-only expandable task view"
```

---

## Task 12: Routes and Sidebar

**Files:**
- Modify: `frontend/src/routes/AppRoutes.jsx`
- Modify: `frontend/src/components/sidebar/Sidebar.jsx`

- [ ] **Step 1: Add DSR routes to AppRoutes.jsx**

In `frontend/src/routes/AppRoutes.jsx`:

1. Add these two imports at the top (after the existing page imports):
```jsx
import MyDsrPage from '../pages/dsr/MyDsrPage';
import DsrReviewPage from '../pages/dsr/DsrReviewPage';
```

2. Add these two routes inside the `<Route path="/" element={<MainLayout />}>` block, before `<Route path="unauthorized" ...>`:
```jsx
<Route
  path="my-dsr"
  element={
    <ProtectedRoute>
      <MyDsrPage />
    </ProtectedRoute>
  }
/>

<Route
  path="dsr-review"
  element={
    <ProtectedRoute requiredPermissionKey="MENU_DSR_REVIEW">
      <DsrReviewPage />
    </ProtectedRoute>
  }
/>
```

The updated full AppRoutes.jsx:

```jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import MainLayout from '../layouts/MainLayout';
import ProtectedRoute from '../components/protectedRoute/ProtectedRoute';
import Login from '../pages/login/Login';
import Dashboard from '../pages/dashboard/Dashboard';
import Users from '../pages/users/Users';
import CredentialProvisioning from '../pages/credentials/CredentialProvisioning';
import ProfilePage from '../pages/profile/ProfilePage';
import ConfigurationPage from '../pages/configurations/ConfigurationPage';
import MyDsrPage from '../pages/dsr/MyDsrPage';
import DsrReviewPage from '../pages/dsr/DsrReviewPage';
import Unauthorized from '../pages/unauthorized/Unauthorized';
import NotFound from '../pages/notfound/NotFound';
import { AuthContext } from '../context/AuthContext';
import Loader from '../components/loader/Loader';

const AppRoutes = () => {
  const { isAuth, loading } = useContext(AuthContext);

  if (loading) {
    return <Loader />;
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route
        path="/login"
        element={isAuth ? <Navigate to="/dashboard" replace /> : <Login />}
      />

      <Route path="/" element={<MainLayout />}>
        <Route
          path="dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="users"
          element={
            <ProtectedRoute requiredPermissionKey="USER_GET_ALL">
              <Users />
            </ProtectedRoute>
          }
        />

        <Route
          path="credentials"
          element={
            <ProtectedRoute requiredPermissionKey="MENU_CREDENTIALS">
              <CredentialProvisioning />
            </ProtectedRoute>
          }
        />

        <Route
          path="configurations"
          element={
            <ProtectedRoute requiredPermissionKey="MENU_CREDENTIALS">
              <ConfigurationPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="my-profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="profile/:userId"
          element={
            <ProtectedRoute requiredPermissionKey="MENU_USERS">
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="my-dsr"
          element={
            <ProtectedRoute>
              <MyDsrPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="dsr-review"
          element={
            <ProtectedRoute requiredPermissionKey="MENU_DSR_REVIEW">
              <DsrReviewPage />
            </ProtectedRoute>
          }
        />

        <Route path="unauthorized" element={<Unauthorized />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
```

- [ ] **Step 2: Update Sidebar.jsx to add DSR nav links**

Replace `frontend/src/components/sidebar/Sidebar.jsx`:

```jsx
import React from 'react';
import { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { PermissionContext } from '../../context/PermissionContext';
import { hasRelativePermission } from '../../utils/permission';
import './Sidebar.css';

const Sidebar = () => {
  const { permissions } = useContext(PermissionContext);

  const showDashboard = hasRelativePermission(permissions, 'MENU_DASHBOARD');
  const showUsers = hasRelativePermission(permissions, 'MENU_USERS');
  const showCredentials = hasRelativePermission(permissions, 'MENU_CREDENTIALS');
  const showDsrReview = hasRelativePermission(permissions, 'MENU_DSR_REVIEW');

  const defaultTo = showDashboard
    ? '/dashboard'
    : showUsers
        ? '/users'
        : '/dashboard';

  return (
    <aside className="sidebar" aria-label="Main navigation">
      <NavLink className="sidebar-brand" to={defaultTo}>
        EMS
      </NavLink>
      <ul className="sidebar-nav">
        <li>
          <NavLink className="nav-link" to="/dashboard" end>
            Dashboard
          </NavLink>
        </li>
        {showUsers && (
          <li>
            <NavLink className="nav-link" to="/users">
              Users
            </NavLink>
          </li>
        )}
        {showCredentials && (
          <>
            <li>
              <NavLink className="nav-link" to="/credentials">
                Credentials
              </NavLink>
            </li>
            <li>
              <NavLink className="nav-link" to="/configurations">
                Configurations
              </NavLink>
            </li>
          </>
        )}
        <li>
          <NavLink className="nav-link" to="/my-dsr">
            My DSR
          </NavLink>
        </li>
        {showDsrReview && (
          <li>
            <NavLink className="nav-link" to="/dsr-review">
              DSR Review
            </NavLink>
          </li>
        )}
        <li>
          <NavLink className="nav-link" to="/my-profile">
            My Profile
          </NavLink>
        </li>
      </ul>
    </aside>
  );
};

export default Sidebar;
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/routes/AppRoutes.jsx frontend/src/components/sidebar/Sidebar.jsx
git commit -m "feat(routing): add /my-dsr and /dsr-review routes and sidebar nav links"
```

---

## Task 13: Seed Permissions in Database

**Files:**
- No new file — run SQL directly

- [ ] **Step 1: Run the permission seed SQL**

Execute the following SQL against the EMS database to register the two new DSR permissions and assign them:

```sql
-- Insert permissions (only if they don't already exist)
IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE permission = 'MENU_DSR_REVIEW')
    INSERT INTO system_permissions (controller_name, action_name, permission)
    VALUES ('DsrController', 'Review', 'MENU_DSR_REVIEW');

IF NOT EXISTS (SELECT 1 FROM system_permissions WHERE permission = 'DSR_VIEW_ALL')
    INSERT INTO system_permissions (controller_name, action_name, permission)
    VALUES ('DsrController', 'Admin', 'DSR_VIEW_ALL');
GO

-- Assign MENU_DSR_REVIEW to the Manager user type
-- Replace 2 with the actual user_type_id for Managers in your system
DECLARE @ManagerTypeId BIGINT = (SELECT TOP 1 id FROM user_types WHERE type_name LIKE '%Manager%');
DECLARE @DsrReviewPermId BIGINT = (SELECT id FROM system_permissions WHERE permission = 'MENU_DSR_REVIEW');
IF @ManagerTypeId IS NOT NULL AND @DsrReviewPermId IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM user_type_permission_mapping WHERE user_type_id = @ManagerTypeId AND permission_id = @DsrReviewPermId)
    INSERT INTO user_type_permission_mapping (user_type_id, permission_id)
    VALUES (@ManagerTypeId, @DsrReviewPermId);

-- Assign DSR_VIEW_ALL to the Admin/HR user type
DECLARE @AdminTypeId BIGINT = (SELECT TOP 1 id FROM user_types WHERE type_name LIKE '%Admin%' OR type_name LIKE '%HR%');
DECLARE @DsrAdminPermId BIGINT = (SELECT id FROM system_permissions WHERE permission = 'DSR_VIEW_ALL');
IF @AdminTypeId IS NOT NULL AND @DsrAdminPermId IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM user_type_permission_mapping WHERE user_type_id = @AdminTypeId AND permission_id = @DsrAdminPermId)
    INSERT INTO user_type_permission_mapping (user_type_id, permission_id)
    VALUES (@AdminTypeId, @DsrAdminPermId);
GO
```

> **Note:** Check your `user_types` table first (`SELECT * FROM user_types`) to confirm the `type_name` values and adjust the `LIKE` patterns if needed.

- [ ] **Step 2: Verify by checking the tables**

```sql
SELECT sp.permission, utm.user_type_id, ut.type_name
FROM system_permissions sp
JOIN user_type_permission_mapping utm ON utm.permission_id = sp.id
JOIN user_types ut ON ut.id = utm.user_type_id
WHERE sp.permission IN ('MENU_DSR_REVIEW', 'DSR_VIEW_ALL');
```

Expected: rows showing DSR permissions mapped to Manager and Admin/HR types.

- [ ] **Step 3: Commit**

```bash
git add .
git commit -m "feat(permissions): seed MENU_DSR_REVIEW and DSR_VIEW_ALL permissions"
```

---

## Task 14: End-to-End Smoke Test

- [ ] **Step 1: Start the backend**

```bash
cd backend-dotnet
dotnet run
```

- [ ] **Step 2: Start the frontend**

```bash
cd frontend
npm run dev
```

- [ ] **Step 3: Test the employee flow**

1. Log in as an employee user.
2. Confirm "My DSR" appears in the sidebar.
3. Click "My DSR" → page loads with empty state and "+ New DSR" button.
4. Click "+ New DSR" → modal opens.
5. Select today's date, add a project + task title + 2 hours.
6. Click "Save as Draft" → modal closes, submission appears with status DRAFT.
7. Click "▼" to expand — task row is visible.
8. Click "Edit" → modal re-opens with existing values.
9. Click "Submit for Approval" → status changes to PENDING, Edit/Delete actions disappear.

- [ ] **Step 4: Test the manager flow**

1. Log in as a manager user (who has employees reporting to them via `employee_reporting`).
2. Confirm "DSR Review" appears in the sidebar.
3. Click "DSR Review" → the employee's PENDING submission appears.
4. Click "▼" to expand, add a remark, click "Approve".
5. Submission disappears from the queue (no more PENDING items).
6. Switch back to employee login → submission shows status APPROVED.

- [ ] **Step 5: Test the HR admin view**

1. Log in as HR/Admin.
2. Navigate to Users → open any employee's profile → click the DSR tab.
3. Confirm the submission history displays with status badges and expandable task rows.

- [ ] **Step 6: Test rejection + resubmit flow**

1. Log in as manager → reject a PENDING submission with a remark.
2. Switch to employee → submission shows REJECTED, remark is visible.
3. Click "Edit & Resubmit" → modal opens with existing values + remark visible.
4. Make a change → click "Submit for Approval" → status returns to PENDING.
5. Log in as manager → submission reappears in the queue.

---

## Self-Review Checklist

**Spec coverage:**
- [x] dsr_submissions + dsr_tasks schema with status flow → Task 1
- [x] DsrSubmission.cs + DsrTask.cs models → Task 2
- [x] DTOs for request/response → Task 3
- [x] DsrService with employee/manager/admin/project methods → Task 4
- [x] DsrController with all 9 endpoints → Task 5
- [x] dsrService.js frontend client → Task 6
- [x] DsrStatusBadge + DsrTaskRow shared components → Task 7
- [x] DsrSubmissionModal with Save Draft + Submit actions → Task 8
- [x] MyDsrPage with expand/collapse, edit, delete, resubmit → Task 9
- [x] DsrReviewPage with approve/reject/remarks → Task 10
- [x] DsrTab updated to admin API → Task 11
- [x] AppRoutes + Sidebar updated → Task 12
- [x] Permission seed SQL → Task 13
- [x] Edit locked for PENDING/APPROVED → DsrService throws on update of non-DRAFT/non-REJECTED
- [x] Resubmit clears manager_remarks → SubmitForApprovalAsync sets ManagerRemarks = null
- [x] Manager auth guard via employee_reporting → GetReviewQueueAsync + ReviewSubmissionAsync filter by reporteeIds
- [x] Unique constraint one submission per day → CreateSubmissionAsync + UpdateSubmissionAsync check for duplicate date
