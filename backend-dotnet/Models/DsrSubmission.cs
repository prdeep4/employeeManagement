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

        [Column("dsr_date", TypeName = "date")]
        public DateTime DsrDate { get; set; }

        [Column("status")]
        [MaxLength(20)]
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
