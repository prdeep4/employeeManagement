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
            var submissions = await _context.DsrSubmissions
                .Where(s => s.UserId == userId)
                .Include(s => s.Tasks).ThenInclude(t => t.Project)
                .Include(s => s.ReviewedByUser)
                .OrderByDescending(s => s.DsrDate)
                .ToListAsync();

            return submissions.Select(MapToDto).ToList();
        }

        public async Task<DsrSubmissionResponseDto> CreateSubmissionAsync(long userId, CreateDsrSubmissionDto dto)
        {
            if (dto.Tasks == null || dto.Tasks.Count == 0)
                throw new InvalidOperationException("At least one task is required.");

            var normalizedDate = dto.DsrDate.Date;
            var duplicate = await _context.DsrSubmissions
                .AnyAsync(s => s.UserId == userId && s.DsrDate == normalizedDate);
            if (duplicate)
                throw new InvalidOperationException("A DSR submission already exists for this date.");

            var submission = new DsrSubmission
            {
                UserId = userId,
                DsrDate = normalizedDate,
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
            if (dto.Tasks == null || dto.Tasks.Count == 0)
                throw new InvalidOperationException("At least one task is required.");

            var submission = await _context.DsrSubmissions
                .Include(s => s.Tasks)
                .FirstOrDefaultAsync(s => s.Id == submissionId && s.UserId == userId);

            if (submission == null) return null;
            if (submission.Status != "DRAFT" && submission.Status != "REJECTED")
                throw new InvalidOperationException("Only DRAFT or REJECTED submissions can be edited.");

            var normalizedDate = dto.DsrDate.Date;
            var duplicate = await _context.DsrSubmissions
                .AnyAsync(s => s.UserId == userId && s.DsrDate == normalizedDate && s.Id != submissionId);
            if (duplicate)
                throw new InvalidOperationException("A DSR submission already exists for this date.");

            submission.DsrDate = normalizedDate;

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
            submission.ReviewedByUserId = null;
            submission.ReviewedAt = null;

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
                .Where(r => r.ManagerId == managerId && r.EmployeeId.HasValue)
                .Select(r => r.EmployeeId!.Value)
                .ToListAsync();

            var submissions = await _context.DsrSubmissions
                .Where(s => reporteeIds.Contains(s.UserId) && s.Status == "PENDING")
                .Include(s => s.Tasks).ThenInclude(t => t.Project)
                .Include(s => s.User)
                .Include(s => s.ReviewedByUser)
                .OrderBy(s => s.SubmittedAt)
                .ToListAsync();

            return submissions.Select(MapToDto).ToList();
        }

        public async Task<DsrSubmissionResponseDto?> ReviewSubmissionAsync(long managerId, long submissionId, ReviewDsrDto dto)
        {
            var reporteeIds = await _context.EmployeeReportings
                .Where(r => r.ManagerId == managerId && r.EmployeeId.HasValue)
                .Select(r => r.EmployeeId!.Value)
                .ToListAsync();

            var submission = await _context.DsrSubmissions
                .FirstOrDefaultAsync(s => s.Id == submissionId && reporteeIds.Contains(s.UserId));

            if (submission == null) return null;
            if (submission.Status != "PENDING")
                throw new InvalidOperationException("Only PENDING submissions can be reviewed.");

            var normalizedAction = dto.Action.ToUpper();
            if (normalizedAction != "APPROVE" && normalizedAction != "REJECT")
                throw new InvalidOperationException("Action must be 'APPROVE' or 'REJECT'.");

            submission.Status = normalizedAction == "APPROVE" ? "APPROVED" : "REJECTED";
            submission.ManagerRemarks = dto.ManagerRemarks;
            submission.ReviewedByUserId = managerId;
            submission.ReviewedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return await GetSubmissionDtoAsync(submission.Id);
        }

        public async Task<DsrSubmissionResponseDto?> ReviewSubmissionAsAdminAsync(long reviewerUserId, long submissionId, ReviewDsrDto dto)
        {
            var submission = await _context.DsrSubmissions
                .FirstOrDefaultAsync(s => s.Id == submissionId);

            if (submission == null) return null;
            if (submission.Status != "PENDING")
                throw new InvalidOperationException("Only PENDING submissions can be reviewed.");

            var normalizedAction = dto.Action.ToUpper();
            if (normalizedAction != "APPROVE" && normalizedAction != "REJECT")
                throw new InvalidOperationException("Action must be 'APPROVE' or 'REJECT'.");

            submission.Status = normalizedAction == "APPROVE" ? "APPROVED" : "REJECTED";
            submission.ManagerRemarks = dto.ManagerRemarks;
            submission.ReviewedByUserId = reviewerUserId;
            submission.ReviewedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return await GetSubmissionDtoAsync(submission.Id);
        }

        // ── Admin ────────────────────────────────────────────────────────────────

        public async Task<IEnumerable<DsrSubmissionResponseDto>> GetAllSubmissionsAsync(long? userId, DateTime? date, string? status)
        {
            IQueryable<DsrSubmission> query = _context.DsrSubmissions
                .Include(s => s.Tasks).ThenInclude(t => t.Project)
                .Include(s => s.User)
                .Include(s => s.ReviewedByUser);

            if (userId.HasValue)
                query = query.Where(s => s.UserId == userId.Value);
            if (date.HasValue)
                query = query.Where(s => s.DsrDate == date.Value.Date);
            if (!string.IsNullOrWhiteSpace(status))
                query = query.Where(s => s.Status == status.ToUpper());

            var submissions = await query.OrderByDescending(s => s.DsrDate).ToListAsync();
            return submissions.Select(MapToDto).ToList();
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

        // ── Authorization ────────────────────────────────────────────────────────

        public async Task<bool> HasPermissionAsync(long userTypeId, string permission)
        {
            return await _context.UserTypePermissionMappings
                .Include(m => m.Permission)
                .AnyAsync(m => m.UserTypeId == userTypeId
                            && m.Permission != null
                            && m.Permission.Permission == permission);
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
