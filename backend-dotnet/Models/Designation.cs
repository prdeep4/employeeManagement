using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeManagement.Api.Models
{
    [Table("designations")]
    public class Designation
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [Required]
        [Column("designation_name")]
        public string DesignationName { get; set; } = string.Empty;

        [NotMapped]
        public string DesignationCode { get; set; } = string.Empty;

        [Column("description")]
        public string? Description { get; set; }
    }
}
