using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeManagement.Api.Models
{
    [Table("system_permissions")]
    public class SystemPermission
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        [Column("id")]
        public long Id { get; set; }

        [Column("controller_name")]
        public string? ControllerName { get; set; }

        [Column("action_name")]
        public string? ActionName { get; set; }

        [Column("permission")]
        public string? Permission { get; set; }
    }
}
