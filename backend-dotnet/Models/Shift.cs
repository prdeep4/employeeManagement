using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeManagement.Api.Models
{
    [Table("shifts")]
    public class Shift
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [Column("holiday_calendar_id")]
        public long HolidayCalendarId { get; set; }

        [ForeignKey("HolidayCalendarId")]
        public HolidayCalendar? HolidayCalendar { get; set; }

        [Required]
        [MaxLength(200)]
        [Column("shift_name")]
        public string ShiftName { get; set; } = string.Empty;

        [Column("start_time", TypeName = "time")]
        public TimeSpan? StartTime { get; set; }

        [Column("end_time", TypeName = "time")]
        public TimeSpan? EndTime { get; set; }

        [MaxLength(500)]
        [Column("description")]
        public string? Description { get; set; }

        [Column("is_active")]
        public bool IsActive { get; set; } = true;
    }
}
