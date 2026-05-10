using System.ComponentModel.DataAnnotations;

namespace EmployeeManagement.Api.DTOs
{
    public class HolidayCalendarDto
    {
        public long Id { get; set; }
        public string CalendarName { get; set; } = string.Empty;
        public string? Description { get; set; }
        public bool IsActive { get; set; }
    }

    public class CreateHolidayCalendarDto
    {
        [Required]
        [MaxLength(200)]
        public string CalendarName { get; set; } = string.Empty;

        [MaxLength(500)]
        public string? Description { get; set; }

        public bool IsActive { get; set; } = true;
    }

    public class HolidayCalendarDayDto
    {
        public long Id { get; set; }
        public long HolidayCalendarId { get; set; }
        public DateTime HolidayDate { get; set; }
        public string HolidayName { get; set; } = string.Empty;
        public string? Description { get; set; }
        public bool IsActive { get; set; }
    }

    public class CreateHolidayCalendarDayDto
    {
        [Required]
        public DateTime HolidayDate { get; set; }

        [Required]
        [MaxLength(200)]
        public string HolidayName { get; set; } = string.Empty;

        [MaxLength(500)]
        public string? Description { get; set; }

        public bool IsActive { get; set; } = true;
    }

    public class ShiftDto
    {
        public long Id { get; set; }
        public long HolidayCalendarId { get; set; }
        public string? HolidayCalendarName { get; set; }
        public string ShiftName { get; set; } = string.Empty;
        public TimeSpan? StartTime { get; set; }
        public TimeSpan? EndTime { get; set; }
        public string? Description { get; set; }
        public bool IsActive { get; set; }
    }

    public class CreateShiftDto
    {
        [Range(1, long.MaxValue)]
        public long HolidayCalendarId { get; set; }

        [Required]
        [MaxLength(200)]
        public string ShiftName { get; set; } = string.Empty;

        public TimeSpan? StartTime { get; set; }
        public TimeSpan? EndTime { get; set; }

        [MaxLength(500)]
        public string? Description { get; set; }

        public bool IsActive { get; set; } = true;
    }

    public class MyHolidayCalendarDto
    {
        public ShiftDto? Shift { get; set; }
        public HolidayCalendarDto? Calendar { get; set; }
        public IList<HolidayCalendarDayDto> Holidays { get; set; } = new List<HolidayCalendarDayDto>();
        public string? Message { get; set; }
    }
}
