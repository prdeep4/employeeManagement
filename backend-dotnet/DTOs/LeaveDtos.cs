using System.ComponentModel.DataAnnotations;

namespace EmployeeManagement.Api.DTOs
{
    public class LeaveTypeDto
    {
        public long Id { get; set; }
        public string LeaveTypeName { get; set; } = string.Empty;
        public decimal AnnualAllowanceDays { get; set; }
        public bool IsPaid { get; set; }
        public bool IsActive { get; set; }
        public string? Description { get; set; }
    }

    public class CreateLeaveTypeDto
    {
        [Required]
        [MaxLength(200)]
        public string LeaveTypeName { get; set; } = string.Empty;

        [Range(typeof(decimal), "0", "999.99", ErrorMessage = "Annual allowance days must be zero or greater.")]
        public decimal AnnualAllowanceDays { get; set; }

        public bool IsPaid { get; set; } = true;

        public bool IsActive { get; set; } = true;

        [MaxLength(500)]
        public string? Description { get; set; }
    }

    public class LeaveBalanceDto
    {
        public long Id { get; set; }
        public long UserId { get; set; }
        public string? EmployeeName { get; set; }
        public long LeaveTypeId { get; set; }
        public string? LeaveTypeName { get; set; }
        public int BalanceYear { get; set; }
        public decimal OpeningDays { get; set; }
        public decimal UsedDays { get; set; }
        public decimal PendingDays { get; set; }
        public decimal AvailableDays { get; set; }
    }

    /// <summary>
    /// Assigns a leave balance for an employee, year, and leave type.
    /// Opening, used, pending, and available are computed on the server from the leave type and existing activity.
    /// </summary>
    public class UpsertLeaveBalanceDto
    {
        [Range(1, long.MaxValue, ErrorMessage = "A valid employee must be selected.")]
        public long UserId { get; set; }

        [Range(1, long.MaxValue, ErrorMessage = "A valid leave type must be selected.")]
        public long LeaveTypeId { get; set; }

        [Range(2000, 2100, ErrorMessage = "Balance year must be between 2000 and 2100.")]
        public int BalanceYear { get; set; }
    }

    public class LeaveRequestDto
    {
        public long Id { get; set; }
        public long UserId { get; set; }
        public string? EmployeeName { get; set; }
        public long LeaveTypeId { get; set; }
        public string? LeaveTypeName { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public decimal TotalDays { get; set; }
        public string? Reason { get; set; }
        public string Status { get; set; } = string.Empty;
        public string? ManagerRemarks { get; set; }
        public long? ReviewedByUserId { get; set; }
        public string? ReviewedByName { get; set; }
        public DateTime? ReviewedAt { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }

    public class CreateLeaveRequestDto
    {
        [Range(1, long.MaxValue, ErrorMessage = "A valid leave type must be selected.")]
        public long LeaveTypeId { get; set; }

        [Required]
        public DateTime StartDate { get; set; }

        [Required]
        public DateTime EndDate { get; set; }

        [Range(typeof(decimal), "0.01", "999.99", ErrorMessage = "Total days must be greater than zero.")]
        public decimal TotalDays { get; set; }

        public string? Reason { get; set; }
    }

    public class ReviewLeaveRequestDto
    {
        [Required]
        [RegularExpression("^(APPROVE|REJECT)$", ErrorMessage = "Action must be 'APPROVE' or 'REJECT'.")]
        public string Action { get; set; } = string.Empty;

        public string? ManagerRemarks { get; set; }
    }
}
