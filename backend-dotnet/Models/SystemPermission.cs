using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeManagement.Api.Models
{
    [Table("system_permissions")]
    public class SystemPermission
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public string? ControllerName { get; set; }
        public string? ActionName { get; set; }
        public string? Permission { get; set; }
    }
}
