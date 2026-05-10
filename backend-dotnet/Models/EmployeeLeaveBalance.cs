using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeManagement.Api.Models
{
    [Table("employee_leave_balances")]
    public class EmployeeLeaveBalance
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        [Column("id")]
        public long Id { get; set; }

        [Required]
        [Column("user_id")]
        public long UserId { get; set; }

        [ForeignKey("UserId")]
        public User? User { get; set; }

        [Required]
        [Column("leave_type_id")]
        public long LeaveTypeId { get; set; }

        [ForeignKey("LeaveTypeId")]
        public LeaveType? LeaveType { get; set; }

        [Required]
        [Column("balance_year")]
        public int BalanceYear { get; set; }

        [Required]
        [Column("opening_days", TypeName = "decimal(6,2)")]
        public decimal OpeningDays { get; set; }

        [Required]
        [Column("used_days", TypeName = "decimal(6,2)")]
        public decimal UsedDays { get; set; }

        [Required]
        [Column("pending_days", TypeName = "decimal(6,2)")]
        public decimal PendingDays { get; set; }

        [Required]
        [Column("available_days", TypeName = "decimal(6,2)")]
        public decimal AvailableDays { get; set; }
    }
}
