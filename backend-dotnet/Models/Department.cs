using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeManagement.Api.Models
{
    [Table("departments")]
    public class Department
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [Required]
        [Column("department_name")]
        public string DepartmentName { get; set; } = string.Empty;

        [NotMapped]
        public string DepartmentCode { get; set; } = string.Empty;

        [Column("description")]
        public string? Description { get; set; }
    }
}
