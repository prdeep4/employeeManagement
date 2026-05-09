using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeManagement.Api.Models
{
    [Table("dsr_tasks")]
    public class DsrTask
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [Column("submission_id")]
        public long SubmissionId { get; set; }

        [ForeignKey("SubmissionId")]
        public DsrSubmission? Submission { get; set; }

        [Column("project_id")]
        public long ProjectId { get; set; }

        [ForeignKey("ProjectId")]
        public Project? Project { get; set; }

        [Required]
        [MaxLength(300)]
        [Column("task_title")]
        public string TaskTitle { get; set; } = string.Empty;

        [Column("task_description")]
        public string? TaskDescription { get; set; }

        [Column("hours_worked")]
        public decimal HoursWorked { get; set; }
    }
}
