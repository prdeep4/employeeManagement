using EmployeeManagement.Api.DTOs;

namespace EmployeeManagement.Api.Interfaces
{
    public interface IHolidayService
    {
        Task<bool> HasPermissionAsync(long userTypeId, string permission);

        Task<IEnumerable<HolidayCalendarDto>> GetCalendarsAsync();
        Task<HolidayCalendarDto?> GetCalendarByIdAsync(long id);
        Task<HolidayCalendarDto> CreateCalendarAsync(CreateHolidayCalendarDto dto);
        Task<HolidayCalendarDto?> UpdateCalendarAsync(long id, CreateHolidayCalendarDto dto);
        Task<bool> DeleteCalendarAsync(long id);

        Task<IEnumerable<HolidayCalendarDayDto>> GetDaysByCalendarAsync(long calendarId);
        Task<HolidayCalendarDayDto> CreateDayAsync(long calendarId, CreateHolidayCalendarDayDto dto);
        Task<HolidayCalendarDayDto?> UpdateDayAsync(long calendarId, long dayId, CreateHolidayCalendarDayDto dto);
        Task<bool> DeleteDayAsync(long calendarId, long dayId);

        Task<IEnumerable<ShiftDto>> GetShiftsAsync();
        Task<ShiftDto?> GetShiftByIdAsync(long id);
        Task<ShiftDto> CreateShiftAsync(CreateShiftDto dto);
        Task<ShiftDto?> UpdateShiftAsync(long id, CreateShiftDto dto);
        Task<bool> DeleteShiftAsync(long id);

        Task<MyHolidayCalendarDto> GetMyCalendarAsync(long userId);
    }
}
