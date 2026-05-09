using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeManagement.Api.Models
{
    [Table("dsr")]
    public class Dsr
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [Column("user_id")]
        public long? UserId { get; set; }

        [ForeignKey("UserId")]
        public User? User { get; set; }

        public DateTime? WorkDate { get; set; }
        public string? TaskTitle { get; set; }
        public string? TaskDescription { get; set; }
        public decimal? HoursWorked { get; set; }
        public string? Status { get; set; }
        public string? Remarks { get; set; }
        public string? ManagerRemarks { get; set; }
        public DateTime? ReviewedAt { get; set; }

        [Column("reviewed_by_user_id")]
        public long? ReviewedByUserId { get; set; }

        [ForeignKey("ReviewedByUserId")]
        public User? ReviewedByUser { get; set; }
    }
}
