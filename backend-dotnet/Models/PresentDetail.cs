using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeManagement.Api.Models
{
    [Table("present_details")]
    public class PresentDetail
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [Column("user_id")]
        public long? UserId { get; set; }

        [ForeignKey("UserId")]
        public User? User { get; set; }

        [Column("employee_code")]
        public string? EmployeeCode { get; set; }
        [Column("joining_date")]
        public DateTime? JoiningDate { get; set; }

        [Column("department_id")]
        public long? DepartmentId { get; set; }

        [ForeignKey("DepartmentId")]
        public Department? Department { get; set; }

        [Column("designation_id")]
        public long? DesignationId { get; set; }

        [ForeignKey("DesignationId")]
        public Designation? Designation { get; set; }

        [Column("project_id")]
        public long? ProjectId { get; set; }

        [ForeignKey("ProjectId")]
        public Project? Project { get; set; }

        [Column("work_location")]
        public string? WorkLocation { get; set; }
        [Column("employment_type")]
        public string? EmploymentType { get; set; }

        [Column("reporting_manager_id")]
        public long? ReportingManagerId { get; set; }

        [ForeignKey("ReportingManagerId")]
        public User? ReportingManager { get; set; }

        [Column("official_email")]
        public string? OfficialEmail { get; set; }
        [Column("official_phone")]
        public string? OfficialPhone { get; set; }
        [Column("status")]
        public string? Status { get; set; }

        [Column("appraisal_date")]
        public DateTime? AppraisalDate { get; set; }
        [Column("next_appraisal_date")]
        public DateTime? NextAppraisalDate { get; set; }

        [Column("shift_id")]
        public long? ShiftId { get; set; }

        [ForeignKey("ShiftId")]
        public Shift? Shift { get; set; }
    }
}
