using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeManagement.Api.Models
{
    [Table("users")]
    public class User
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [Column("first_name")]
        public string? FirstName { get; set; }
        
        [Column("surname")]
        public string? Surname { get; set; }
        
        [Column("role")]
        public string? Role { get; set; }
        
        [Column("email_id")]
        public string? EmailId { get; set; }

        [NotMapped]
        public string FullName => $"{FirstName} {Surname}";

        [Column("user_type_id")]
        public long? UserTypeId { get; set; }

        [ForeignKey("UserTypeId")]
        public UserType? UserType { get; set; }
    }
}
