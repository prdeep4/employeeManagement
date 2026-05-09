using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeManagement.Api.Models
{
    [Table("employee_reporting")]
    public class EmployeeReporting
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [Column("manager_id")]
        public long? ManagerId { get; set; }

        [ForeignKey("ManagerId")]
        public User? Manager { get; set; }

        [Column("employee_id")]
        public long? EmployeeId { get; set; }

        [ForeignKey("EmployeeId")]
        public User? Employee { get; set; }
    }
}
