using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeManagement.Api.Models
{
    [Table("user_type_permission_mapping")]
    public class UserTypePermissionMapping
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [Column("user_type_id")]
        public long? UserTypeId { get; set; }

        [ForeignKey("UserTypeId")]
        public UserType? UserType { get; set; }

        [Column("permission_id")]
        public long? PermissionId { get; set; }

        [ForeignKey("PermissionId")]
        public SystemPermission? Permission { get; set; }
    }
}
