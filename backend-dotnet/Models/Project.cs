using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeManagement.Api.Models
{
    [Table("projects")]
    public class Project
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [Required]
        [Column("project_name")]
        public string ProjectName { get; set; } = string.Empty;

        [NotMapped]
        public string ProjectCode { get; set; } = string.Empty;

        [Column("client_name")]
        public string? ClientName { get; set; }

        [Column("description")]
        public string? Description { get; set; }

        [NotMapped]
        public DateTime? StartDate { get; set; }

        [NotMapped]
        public DateTime? EndDate { get; set; }

        [Column("status")]
        public string? Status { get; set; }
    }
}
