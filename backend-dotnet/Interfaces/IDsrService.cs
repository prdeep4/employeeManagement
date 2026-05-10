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

        // HR/Admin review endpoint
        Task<DsrSubmissionResponseDto?> ReviewSubmissionAsAdminAsync(long reviewerUserId, long submissionId, ReviewDsrDto dto);

        // Admin endpoint
        Task<IEnumerable<DsrSubmissionResponseDto>> GetAllSubmissionsAsync(long? userId, DateTime? date, string? status);

        // Shared
        Task<IEnumerable<ProjectDto>> GetProjectsAsync();

        // Authorization helper
        Task<bool> HasPermissionAsync(long userTypeId, string permission);
    }
}
