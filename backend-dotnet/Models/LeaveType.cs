using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeManagement.Api.Models
{
    [Table("leave_types")]
    public class LeaveType
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        [Column("id")]
        public long Id { get; set; }

        [Required]
        [MaxLength(200)]
        [Column("leave_type_name")]
        public string LeaveTypeName { get; set; } = string.Empty;

        [Required]
        [Column("annual_allowance_days", TypeName = "decimal(5,2)")]
        public decimal AnnualAllowanceDays { get; set; }

        [Required]
        [Column("is_paid")]
        public bool IsPaid { get; set; } = true;

        [Required]
        [Column("is_active")]
        public bool IsActive { get; set; } = true;

        [MaxLength(500)]
        [Column("description")]
        public string? Description { get; set; }

        public ICollection<LeaveRequest> LeaveRequests { get; set; } = new List<LeaveRequest>();
        public ICollection<EmployeeLeaveBalance> EmployeeLeaveBalances { get; set; } = new List<EmployeeLeaveBalance>();
    }
}
