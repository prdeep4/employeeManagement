using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeManagement.Api.Models
{
    [Table("previous_work_experience")]
    public class PreviousWorkExperience
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [Column("user_id")]
        public long? UserId { get; set; }

        [ForeignKey("UserId")]
        public User? User { get; set; }

        [Column("company_name")]
        public string? CompanyName { get; set; }
        [Column("designation")]
        public string? Designation { get; set; }
        [Column("start_date")]
        public DateTime? StartDate { get; set; }
        [Column("end_date")]
        public DateTime? EndDate { get; set; }
        [Column("total_experience")]
        public string? TotalExperience { get; set; }
        [Column("responsibilities")]
        public string? Responsibilities { get; set; }
    }
}
