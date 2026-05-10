using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeManagement.Api.Models
{
    [Table("holiday_calendar_days")]
    public class HolidayCalendarDay
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [Column("holiday_calendar_id")]
        public long HolidayCalendarId { get; set; }

        [ForeignKey("HolidayCalendarId")]
        public HolidayCalendar? HolidayCalendar { get; set; }

        [Column("holiday_date", TypeName = "date")]
        public DateTime HolidayDate { get; set; }

        [Required]
        [MaxLength(200)]
        [Column("holiday_name")]
        public string HolidayName { get; set; } = string.Empty;

        [MaxLength(500)]
        [Column("description")]
        public string? Description { get; set; }

        [Column("is_active")]
        public bool IsActive { get; set; } = true;
    }
}
