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
        [Range(1, long.MaxValue, ErrorMessage = "A valid project must be selected.")]
        public long ProjectId { get; set; }

        [Required]
        [MaxLength(300)]
        public string TaskTitle { get; set; } = string.Empty;

        public string? TaskDescription { get; set; }

        [Range(0.5, 24)]
        public decimal HoursWorked { get; set; }
    }

    public class CreateDsrSubmissionDto
    {
        [Required]
        public DateTime DsrDate { get; set; }

        [MinLength(1, ErrorMessage = "At least one task is required.")]
        public List<CreateDsrTaskDto> Tasks { get; set; } = new();
    }

    public class ReviewDsrDto
    {
        [Required]
        [RegularExpression("^(APPROVE|REJECT)$", ErrorMessage = "Action must be 'APPROVE' or 'REJECT'.")]
        public string Action { get; set; } = string.Empty;

        public string? ManagerRemarks { get; set; }
    }
}
