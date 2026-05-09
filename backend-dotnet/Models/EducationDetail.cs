using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeManagement.Api.Models
{
    [Table("education_details")]
    public class EducationDetail
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [Column("user_id")]
        public long? UserId { get; set; }

        [ForeignKey("UserId")]
        public User? User { get; set; }

        [Column("qualification")]
        public string? Qualification { get; set; }
        [Column("institute_name")]
        public string? InstituteName { get; set; }
        [Column("board_university")]
        public string? BoardUniversity { get; set; }
        [Column("passing_year")]
        public int? PassingYear { get; set; }
        [Column("percentage_or_cgpa")]
        public string? PercentageOrCgpa { get; set; }
        [Column("specialization")]
        public string? Specialization { get; set; }
    }
}
