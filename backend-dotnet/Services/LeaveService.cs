using System.Data;
using EmployeeManagement.Api.Data;
using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Interfaces;
using EmployeeManagement.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Api.Services
{
    public class LeaveService : ILeaveService
    {
        private const string PendingStatus = "PENDING_MANAGER";
        private const string ApprovedStatus = "APPROVED";
        private const string RejectedStatus = "REJECTED";
        private const string CancelledStatus = "CANCELLED";

        private readonly AppDbContext _context;

        public LeaveService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<bool> HasPermissionAsync(long userTypeId, string permission)
        {
            return await _context.UserTypePermissionMappings
                .Include(m => m.Permission)
                .AnyAsync(m => m.UserTypeId == userTypeId
                            && m.Permission != null
                            && m.Permission.Permission == permission);
        }

        public async Task<IEnumerable<LeaveRequestDto>> GetMyRequestsAsync(long userId)
        {
            var requests = await BaseRequestQuery()
                .Where(r => r.UserId == userId)
                .OrderByDescending(r => r.StartDate)
                .ThenByDescending(r => r.Id)
                .ToListAsync();

            return requests.Select(MapRequest).ToList();
        }

        public async Task<LeaveRequestDto> CreateMyRequestAsync(long userId, CreateLeaveRequestDto dto)
        {
            await using var transaction = await _context.Database.BeginTransactionAsync(IsolationLevel.Serializable);

            var startDate = dto.StartDate.Date;
            var endDate = dto.EndDate.Date;
            await ValidateRequestInputAsync(userId, dto.LeaveTypeId, startDate, endDate, dto.TotalDays, null);

            var balance = await GetBalanceForRequestAsync(userId, dto.LeaveTypeId, startDate.Year);
            EnsureAvailableCovers(balance, dto.TotalDays);

            balance.PendingDays += dto.TotalDays;
            balance.AvailableDays -= dto.TotalDays;
            EnsureBalanceNonNegative(balance);

            var request = new LeaveRequest
            {
                UserId = userId,
                LeaveTypeId = dto.LeaveTypeId,
                StartDate = startDate,
                EndDate = endDate,
                TotalDays = dto.TotalDays,
                Reason = dto.Reason,
                Status = PendingStatus,
                CreatedAt = DateTime.UtcNow
            };

            _context.LeaveRequests.Add(request);
            await _context.SaveChangesAsync();
            var result = await GetRequestDtoAsync(request.Id);
            await transaction.CommitAsync();

            return result;
        }

        public async Task<LeaveRequestDto?> UpdateMyRequestAsync(long userId, long requestId, CreateLeaveRequestDto dto)
        {
            await using var transaction = await _context.Database.BeginTransactionAsync(IsolationLevel.Serializable);

            var request = await _context.LeaveRequests
                .FirstOrDefaultAsync(r => r.Id == requestId && r.UserId == userId);
            if (request == null) return null;
            if (request.Status != PendingStatus)
                throw new InvalidOperationException("Only PENDING_MANAGER leave requests can be edited.");

            var oldBalance = await GetBalanceForRequestAsync(request.UserId, request.LeaveTypeId, request.StartDate.Year);
            EnsurePendingCovers(oldBalance, request.TotalDays);
            oldBalance.PendingDays -= request.TotalDays;
            oldBalance.AvailableDays += request.TotalDays;
            EnsureBalanceNonNegative(oldBalance);

            var startDate = dto.StartDate.Date;
            var endDate = dto.EndDate.Date;
            await ValidateRequestInputAsync(userId, dto.LeaveTypeId, startDate, endDate, dto.TotalDays, requestId);

            var newBalance = await GetBalanceForRequestAsync(userId, dto.LeaveTypeId, startDate.Year);
            EnsureAvailableCovers(newBalance, dto.TotalDays);

            newBalance.PendingDays += dto.TotalDays;
            newBalance.AvailableDays -= dto.TotalDays;
            EnsureBalanceNonNegative(newBalance);

            request.LeaveTypeId = dto.LeaveTypeId;
            request.StartDate = startDate;
            request.EndDate = endDate;
            request.TotalDays = dto.TotalDays;
            request.Reason = dto.Reason;
            request.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            var result = await GetRequestDtoAsync(request.Id);
            await transaction.CommitAsync();

            return result;
        }

        public async Task<bool> CancelMyRequestAsync(long userId, long requestId)
        {
            await using var transaction = await _context.Database.BeginTransactionAsync(IsolationLevel.Serializable);

            var request = await _context.LeaveRequests
                .FirstOrDefaultAsync(r => r.Id == requestId && r.UserId == userId);
            if (request == null) return false;
            if (request.Status != PendingStatus)
                throw new InvalidOperationException("Only PENDING_MANAGER leave requests can be cancelled.");

            var balance = await GetBalanceForRequestAsync(request.UserId, request.LeaveTypeId, request.StartDate.Year);
            EnsurePendingCovers(balance, request.TotalDays);
            balance.PendingDays -= request.TotalDays;
            balance.AvailableDays += request.TotalDays;
            EnsureBalanceNonNegative(balance);

            request.Status = CancelledStatus;
            request.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return true;
        }

        public async Task<IEnumerable<LeaveBalanceDto>> GetMyBalancesAsync(long userId, int? year)
        {
            var query = _context.EmployeeLeaveBalances
                .Include(b => b.User)
                .Include(b => b.LeaveType)
                .Where(b => b.UserId == userId);

            if (year.HasValue)
                query = query.Where(b => b.BalanceYear == year.Value);

            var balances = await query
                .OrderByDescending(b => b.BalanceYear)
                .ThenBy(b => b.LeaveType != null ? b.LeaveType.LeaveTypeName : string.Empty)
                .ToListAsync();

            return balances.Select(MapBalance).ToList();
        }

        public async Task<IEnumerable<LeaveRequestDto>> GetReviewQueueAsync(long managerId)
        {
            var reporteeIds = await GetReporteeIdsAsync(managerId);

            var requests = await BaseRequestQuery()
                .Where(r => reporteeIds.Contains(r.UserId) && r.Status == PendingStatus)
                .OrderBy(r => r.StartDate)
                .ThenBy(r => r.Id)
                .ToListAsync();

            return requests.Select(MapRequest).ToList();
        }

        public async Task<LeaveRequestDto?> ReviewRequestAsync(long managerId, long requestId, ReviewLeaveRequestDto dto)
        {
            await using var transaction = await _context.Database.BeginTransactionAsync(IsolationLevel.Serializable);

            var reporteeIds = await GetReporteeIdsAsync(managerId);
            var request = await _context.LeaveRequests
                .FirstOrDefaultAsync(r => r.Id == requestId && reporteeIds.Contains(r.UserId));

            if (request == null) return null;
            if (request.Status != PendingStatus)
                throw new InvalidOperationException("Only PENDING_MANAGER leave requests can be reviewed.");

            var action = dto.Action.ToUpperInvariant();
            if (action != "APPROVE" && action != "REJECT")
                throw new InvalidOperationException("Action must be 'APPROVE' or 'REJECT'.");

            var balance = await GetBalanceForRequestAsync(request.UserId, request.LeaveTypeId, request.StartDate.Year);
            EnsurePendingCovers(balance, request.TotalDays);
            balance.PendingDays -= request.TotalDays;

            if (action == "APPROVE")
            {
                balance.UsedDays += request.TotalDays;
                request.Status = ApprovedStatus;
            }
            else
            {
                balance.AvailableDays += request.TotalDays;
                request.Status = RejectedStatus;
            }
            EnsureBalanceNonNegative(balance);

            request.ManagerRemarks = dto.ManagerRemarks;
            request.ReviewedByUserId = managerId;
            request.ReviewedAt = DateTime.UtcNow;
            request.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            var result = await GetRequestDtoAsync(request.Id);
            await transaction.CommitAsync();

            return result;
        }

        public async Task<IEnumerable<LeaveRequestDto>> GetAllRequestsAsync(
            string? status,
            string? employee,
            long? leaveTypeId,
            DateTime? fromDate,
            DateTime? toDate)
        {
            var query = BaseRequestQuery();

            if (!string.IsNullOrWhiteSpace(status))
                query = query.Where(r => r.Status == status.ToUpper());
            if (!string.IsNullOrWhiteSpace(employee))
            {
                var employeeText = employee.Trim().ToLower();
                query = query.Where(r => r.User != null
                                         && (((r.User.FirstName ?? string.Empty).ToLower().Contains(employeeText))
                                             || ((r.User.Surname ?? string.Empty).ToLower().Contains(employeeText))
                                             || ((r.User.EmailId ?? string.Empty).ToLower().Contains(employeeText))));
            }
            if (leaveTypeId.HasValue)
                query = query.Where(r => r.LeaveTypeId == leaveTypeId.Value);
            if (fromDate.HasValue)
                query = query.Where(r => r.StartDate >= fromDate.Value.Date);
            if (toDate.HasValue)
                query = query.Where(r => r.EndDate <= toDate.Value.Date);

            var requests = await query
                .OrderByDescending(r => r.StartDate)
                .ThenByDescending(r => r.Id)
                .ToListAsync();

            return requests.Select(MapRequest).ToList();
        }

        public async Task<IEnumerable<LeaveTypeDto>> GetLeaveTypesAsync(bool includeInactive)
        {
            var query = _context.LeaveTypes.AsQueryable();

            if (!includeInactive)
                query = query.Where(t => t.IsActive);

            var types = await query
                .OrderBy(t => t.LeaveTypeName)
                .ToListAsync();

            return types.Select(MapLeaveType).ToList();
        }

        public async Task<LeaveTypeDto?> GetLeaveTypeByIdAsync(long id)
        {
            var type = await _context.LeaveTypes.FindAsync(id);
            return type == null ? null : MapLeaveType(type);
        }

        public async Task<LeaveTypeDto> CreateLeaveTypeAsync(CreateLeaveTypeDto dto)
        {
            var name = NormalizeName(dto.LeaveTypeName);
            await EnsureLeaveTypeNameAvailableAsync(name, null);

            var type = new LeaveType
            {
                LeaveTypeName = name,
                AnnualAllowanceDays = dto.AnnualAllowanceDays,
                IsPaid = dto.IsPaid,
                IsActive = dto.IsActive,
                Description = dto.Description
            };

            _context.LeaveTypes.Add(type);
            await _context.SaveChangesAsync();

            return MapLeaveType(type);
        }

        public async Task<LeaveTypeDto?> UpdateLeaveTypeAsync(long id, CreateLeaveTypeDto dto)
        {
            var type = await _context.LeaveTypes.FindAsync(id);
            if (type == null) return null;

            var name = NormalizeName(dto.LeaveTypeName);
            await EnsureLeaveTypeNameAvailableAsync(name, id);

            type.LeaveTypeName = name;
            type.AnnualAllowanceDays = dto.AnnualAllowanceDays;
            type.IsPaid = dto.IsPaid;
            type.IsActive = dto.IsActive;
            type.Description = dto.Description;

            await _context.SaveChangesAsync();

            return MapLeaveType(type);
        }

        public async Task<bool> DeleteLeaveTypeAsync(long id)
        {
            var type = await _context.LeaveTypes.FindAsync(id);
            if (type == null) return false;

            var isUsed = await _context.LeaveRequests.AnyAsync(r => r.LeaveTypeId == id)
                         || await _context.EmployeeLeaveBalances.AnyAsync(b => b.LeaveTypeId == id);

            if (isUsed)
            {
                type.IsActive = false;
            }
            else
            {
                _context.LeaveTypes.Remove(type);
            }

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<LeaveBalanceDto>> GetLeaveBalancesAsync(long? userId, long? leaveTypeId, int? year)
        {
            var query = _context.EmployeeLeaveBalances
                .Include(b => b.User)
                .Include(b => b.LeaveType)
                .AsQueryable();

            if (userId.HasValue)
                query = query.Where(b => b.UserId == userId.Value);
            if (leaveTypeId.HasValue)
                query = query.Where(b => b.LeaveTypeId == leaveTypeId.Value);
            if (year.HasValue)
                query = query.Where(b => b.BalanceYear == year.Value);

            var balances = await query
                .OrderByDescending(b => b.BalanceYear)
                .ThenBy(b => b.User != null ? b.User.FirstName : string.Empty)
                .ThenBy(b => b.LeaveType != null ? b.LeaveType.LeaveTypeName : string.Empty)
                .ToListAsync();

            return balances.Select(MapBalance).ToList();
        }

        public async Task<LeaveBalanceDto> UpsertLeaveBalanceAsync(UpsertLeaveBalanceDto dto)
        {
            await using var transaction = await _context.Database.BeginTransactionAsync(IsolationLevel.Serializable);

            await ValidateBalanceInputAsync(dto);

            var balance = await _context.EmployeeLeaveBalances
                .FirstOrDefaultAsync(b => b.UserId == dto.UserId
                                       && b.LeaveTypeId == dto.LeaveTypeId
                                       && b.BalanceYear == dto.BalanceYear);

            if (balance == null)
            {
                balance = new EmployeeLeaveBalance
                {
                    UserId = dto.UserId,
                    LeaveTypeId = dto.LeaveTypeId,
                    BalanceYear = dto.BalanceYear
                };
                _context.EmployeeLeaveBalances.Add(balance);
            }

            await ApplyAutomaticBalanceFromLeaveTypeAsync(balance);
            await _context.SaveChangesAsync();
            var result = await GetBalanceDtoAsync(balance.Id);
            await transaction.CommitAsync();

            return result;
        }

        public async Task<LeaveBalanceDto?> UpdateLeaveBalanceAsync(long id, UpsertLeaveBalanceDto dto)
        {
            await using var transaction = await _context.Database.BeginTransactionAsync(IsolationLevel.Serializable);

            await ValidateBalanceInputAsync(dto);

            var balance = await _context.EmployeeLeaveBalances.FindAsync(id);
            if (balance == null) return null;

            var duplicate = await _context.EmployeeLeaveBalances
                .AnyAsync(b => b.Id != id
                            && b.UserId == dto.UserId
                            && b.LeaveTypeId == dto.LeaveTypeId
                            && b.BalanceYear == dto.BalanceYear);
            if (duplicate)
                throw new InvalidOperationException("A leave balance already exists for this employee, leave type, and year.");

            balance.UserId = dto.UserId;
            balance.LeaveTypeId = dto.LeaveTypeId;
            balance.BalanceYear = dto.BalanceYear;
            await ApplyAutomaticBalanceFromLeaveTypeAsync(balance);

            await _context.SaveChangesAsync();
            var result = await GetBalanceDtoAsync(balance.Id);
            await transaction.CommitAsync();

            return result;
        }

        private IQueryable<LeaveRequest> BaseRequestQuery()
        {
            return _context.LeaveRequests
                .Include(r => r.User)
                .Include(r => r.LeaveType)
                .Include(r => r.ReviewedByUser);
        }

        private async Task ValidateRequestInputAsync(
            long userId,
            long leaveTypeId,
            DateTime startDate,
            DateTime endDate,
            decimal totalDays,
            long? excludeRequestId)
        {
            if (endDate < startDate)
                throw new InvalidOperationException("End date must be on or after start date.");
            if (totalDays <= 0)
                throw new InvalidOperationException("Total days must be greater than zero.");

            var leaveType = await _context.LeaveTypes.FindAsync(leaveTypeId);
            if (leaveType == null || !leaveType.IsActive)
                throw new InvalidOperationException("An active leave type is required.");

            var hasBalance = await _context.EmployeeLeaveBalances
                .AnyAsync(b => b.UserId == userId
                            && b.LeaveTypeId == leaveTypeId
                            && b.BalanceYear == startDate.Year);
            if (!hasBalance)
                throw new InvalidOperationException("No leave balance is configured for this leave type and year. Please contact HR.");

            var overlapQuery = _context.LeaveRequests
                .Where(r => r.UserId == userId
                         && (r.Status == PendingStatus || r.Status == ApprovedStatus)
                         && r.StartDate <= endDate
                         && r.EndDate >= startDate);

            if (excludeRequestId.HasValue)
                overlapQuery = overlapQuery.Where(r => r.Id != excludeRequestId.Value);

            if (await overlapQuery.AnyAsync())
                throw new InvalidOperationException("This leave request overlaps an existing pending or approved leave request.");
        }

        private async Task<EmployeeLeaveBalance> GetBalanceForRequestAsync(long userId, long leaveTypeId, int year)
        {
            var balance = await _context.EmployeeLeaveBalances
                .FirstOrDefaultAsync(b => b.UserId == userId
                                       && b.LeaveTypeId == leaveTypeId
                                       && b.BalanceYear == year);

            if (balance == null)
                throw new InvalidOperationException("No leave balance is configured for this leave type and year. Please contact HR.");

            return balance;
        }

        private async Task<List<long>> GetReporteeIdsAsync(long managerId)
        {
            return await _context.EmployeeReportings
                .Where(r => r.ManagerId == managerId && r.EmployeeId.HasValue)
                .Select(r => r.EmployeeId!.Value)
                .ToListAsync();
        }

        private async Task<LeaveRequestDto> GetRequestDtoAsync(long id)
        {
            var request = await BaseRequestQuery()
                .FirstAsync(r => r.Id == id);

            return MapRequest(request);
        }

        private async Task<LeaveBalanceDto> GetBalanceDtoAsync(long id)
        {
            var balance = await _context.EmployeeLeaveBalances
                .Include(b => b.User)
                .Include(b => b.LeaveType)
                .FirstAsync(b => b.Id == id);

            return MapBalance(balance);
        }

        private async Task ValidateBalanceInputAsync(UpsertLeaveBalanceDto dto)
        {
            var userExists = await _context.Users.AnyAsync(u => u.Id == dto.UserId);
            if (!userExists)
                throw new InvalidOperationException("Employee not found.");

            var leaveType = await _context.LeaveTypes.FirstOrDefaultAsync(t => t.Id == dto.LeaveTypeId);
            if (leaveType == null || !leaveType.IsActive)
                throw new InvalidOperationException("Leave type not found or inactive.");
        }

        private static void EnsureAvailableCovers(EmployeeLeaveBalance balance, decimal requestedDays)
        {
            EnsureBalanceNonNegative(balance);

            if (balance.AvailableDays < requestedDays)
                throw new InvalidOperationException("Available leave balance is insufficient.");
        }

        private static void EnsurePendingCovers(EmployeeLeaveBalance balance, decimal requestedDays)
        {
            EnsureBalanceNonNegative(balance);

            if (balance.PendingDays < requestedDays)
                throw new InvalidOperationException("Leave balance is inconsistent: pending days are less than the request total.");
        }

        private static void EnsureBalanceNonNegative(EmployeeLeaveBalance balance)
        {
            if (balance.OpeningDays < 0 || balance.UsedDays < 0 || balance.PendingDays < 0 || balance.AvailableDays < 0)
                throw new InvalidOperationException("Leave balance is inconsistent: balance days cannot be negative.");
        }

        private async Task EnsureLeaveTypeNameAvailableAsync(string name, long? excludeId)
        {
            var duplicateQuery = _context.LeaveTypes
                .Where(t => t.LeaveTypeName.ToLower() == name.ToLower());

            if (excludeId.HasValue)
                duplicateQuery = duplicateQuery.Where(t => t.Id != excludeId.Value);

            if (await duplicateQuery.AnyAsync())
                throw new InvalidOperationException("A leave type with this name already exists.");
        }

        /// <summary>
        /// Sets opening from the leave type allowance. New rows start with zero used/pending;
        /// existing rows keep stored used/pending (maintained by leave requests).
        /// </summary>
        private async Task ApplyAutomaticBalanceFromLeaveTypeAsync(EmployeeLeaveBalance balance)
        {
            var leaveType = await _context.LeaveTypes.FirstAsync(t => t.Id == balance.LeaveTypeId);
            if (!leaveType.IsActive)
                throw new InvalidOperationException("Cannot assign balance for an inactive leave type.");

            var opening = leaveType.AnnualAllowanceDays;
            var isNew = _context.Entry(balance).State == EntityState.Added;

            var used = isNew ? 0m : balance.UsedDays;
            var pending = isNew ? 0m : balance.PendingDays;

            balance.OpeningDays = opening;
            balance.UsedDays = used;
            balance.PendingDays = pending;

            var available = opening - used - pending;
            if (available < 0)
                throw new InvalidOperationException(
                    "The leave type allowance is lower than recorded used plus pending days. Resolve leave usage or requests before lowering the type allowance.");

            balance.AvailableDays = available;
        }

        private static string NormalizeName(string? name)
        {
            var normalized = (name ?? string.Empty).Trim();
            if (string.IsNullOrEmpty(normalized))
                throw new InvalidOperationException("Leave type name is required.");
            return normalized;
        }

        private static LeaveTypeDto MapLeaveType(LeaveType type) => new()
        {
            Id = type.Id,
            LeaveTypeName = type.LeaveTypeName,
            AnnualAllowanceDays = type.AnnualAllowanceDays,
            IsPaid = type.IsPaid,
            IsActive = type.IsActive,
            Description = type.Description
        };

        private static LeaveBalanceDto MapBalance(EmployeeLeaveBalance balance) => new()
        {
            Id = balance.Id,
            UserId = balance.UserId,
            EmployeeName = GetUserName(balance.User),
            LeaveTypeId = balance.LeaveTypeId,
            LeaveTypeName = balance.LeaveType?.LeaveTypeName,
            BalanceYear = balance.BalanceYear,
            OpeningDays = balance.OpeningDays,
            UsedDays = balance.UsedDays,
            PendingDays = balance.PendingDays,
            AvailableDays = balance.AvailableDays
        };

        private static LeaveRequestDto MapRequest(LeaveRequest request) => new()
        {
            Id = request.Id,
            UserId = request.UserId,
            EmployeeName = GetUserName(request.User),
            LeaveTypeId = request.LeaveTypeId,
            LeaveTypeName = request.LeaveType?.LeaveTypeName,
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            TotalDays = request.TotalDays,
            Reason = request.Reason,
            Status = request.Status,
            ManagerRemarks = request.ManagerRemarks,
            ReviewedByUserId = request.ReviewedByUserId,
            ReviewedByName = GetUserName(request.ReviewedByUser),
            ReviewedAt = request.ReviewedAt,
            CreatedAt = request.CreatedAt,
            UpdatedAt = request.UpdatedAt
        };

        private static string? GetUserName(User? user)
        {
            if (user == null) return null;

            var name = $"{user.FirstName} {user.Surname}".Trim();
            return string.IsNullOrWhiteSpace(name) ? user.EmailId : name;
        }
    }
}
