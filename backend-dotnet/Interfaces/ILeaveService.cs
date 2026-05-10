using EmployeeManagement.Api.DTOs;

namespace EmployeeManagement.Api.Interfaces
{
    public interface ILeaveService
    {
        Task<bool> HasPermissionAsync(long userTypeId, string permission);

        Task<IEnumerable<LeaveRequestDto>> GetMyRequestsAsync(long userId);
        Task<LeaveRequestDto> CreateMyRequestAsync(long userId, CreateLeaveRequestDto dto);
        Task<LeaveRequestDto?> UpdateMyRequestAsync(long userId, long requestId, CreateLeaveRequestDto dto);
        Task<bool> CancelMyRequestAsync(long userId, long requestId);
        Task<IEnumerable<LeaveBalanceDto>> GetMyBalancesAsync(long userId, int? year);

        Task<IEnumerable<LeaveRequestDto>> GetReviewQueueAsync(long managerId);
        Task<LeaveRequestDto?> ReviewRequestAsync(long managerId, long requestId, ReviewLeaveRequestDto dto);

        Task<IEnumerable<LeaveRequestDto>> GetAllRequestsAsync(
            string? status,
            string? employee,
            long? leaveTypeId,
            DateTime? fromDate,
            DateTime? toDate);

        Task<IEnumerable<LeaveTypeDto>> GetLeaveTypesAsync(bool includeInactive);
        Task<LeaveTypeDto?> GetLeaveTypeByIdAsync(long id);
        Task<LeaveTypeDto> CreateLeaveTypeAsync(CreateLeaveTypeDto dto);
        Task<LeaveTypeDto?> UpdateLeaveTypeAsync(long id, CreateLeaveTypeDto dto);
        Task<bool> DeleteLeaveTypeAsync(long id);

        Task<IEnumerable<LeaveBalanceDto>> GetLeaveBalancesAsync(long? userId, long? leaveTypeId, int? year);
        Task<LeaveBalanceDto> UpsertLeaveBalanceAsync(UpsertLeaveBalanceDto dto);
        Task<LeaveBalanceDto?> UpdateLeaveBalanceAsync(long id, UpsertLeaveBalanceDto dto);
    }
}
