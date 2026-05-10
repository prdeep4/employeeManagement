using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeManagement.Api.Controllers
{
    [Route("api/holidays")]
    [ApiController]
    [Authorize]
    public class HolidaysController : ControllerBase
    {
        public const string ConfigPermission = "HOLIDAY_CONFIG_MANAGE";

        private readonly IHolidayService _holidayService;

        public HolidaysController(IHolidayService holidayService)
        {
            _holidayService = holidayService;
        }

        private long? GetCurrentUserId()
        {
            var claim = User.FindFirst("userId")?.Value;
            return long.TryParse(claim, out var id) ? id : null;
        }

        private async Task<long?> GetCurrentUserTypeIdAsync()
        {
            var claim = User.FindFirst("userTypeId")?.Value;
            if (!long.TryParse(claim, out var id)) return null;
            return await Task.FromResult(id);
        }

        private async Task<IActionResult?> RequireHolidayConfigAsync()
        {
            var typeId = await GetCurrentUserTypeIdAsync();
            if (typeId == null) return Unauthorized();
            var ok = await _holidayService.HasPermissionAsync(typeId.Value, ConfigPermission);
            if (!ok) return Forbid();
            return null;
        }

        [HttpGet("my-calendar")]
        public async Task<IActionResult> GetMyCalendar()
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();

            var result = await _holidayService.GetMyCalendarAsync(userId.Value);
            return Ok(result);
        }

        [HttpGet("calendars")]
        public async Task<IActionResult> GetCalendars()
        {
            var guard = await RequireHolidayConfigAsync();
            if (guard != null) return guard;

            return Ok(await _holidayService.GetCalendarsAsync());
        }

        [HttpGet("calendars/{id:long}")]
        public async Task<IActionResult> GetCalendar(long id)
        {
            var guard = await RequireHolidayConfigAsync();
            if (guard != null) return guard;

            var c = await _holidayService.GetCalendarByIdAsync(id);
            if (c == null) return NotFound();
            return Ok(c);
        }

        [HttpPost("calendars")]
        public async Task<IActionResult> CreateCalendar([FromBody] CreateHolidayCalendarDto dto)
        {
            var guard = await RequireHolidayConfigAsync();
            if (guard != null) return guard;

            try
            {
                var created = await _holidayService.CreateCalendarAsync(dto);
                return Ok(created);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("calendars/{id:long}")]
        public async Task<IActionResult> UpdateCalendar(long id, [FromBody] CreateHolidayCalendarDto dto)
        {
            var guard = await RequireHolidayConfigAsync();
            if (guard != null) return guard;

            try
            {
                var updated = await _holidayService.UpdateCalendarAsync(id, dto);
                if (updated == null) return NotFound();
                return Ok(updated);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("calendars/{id:long}")]
        public async Task<IActionResult> DeleteCalendar(long id)
        {
            var guard = await RequireHolidayConfigAsync();
            if (guard != null) return guard;

            try
            {
                var ok = await _holidayService.DeleteCalendarAsync(id);
                if (!ok) return NotFound();
                return Ok(new { deleted = true });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("calendars/{calendarId:long}/days")]
        public async Task<IActionResult> GetDays(long calendarId)
        {
            var guard = await RequireHolidayConfigAsync();
            if (guard != null) return guard;

            try
            {
                return Ok(await _holidayService.GetDaysByCalendarAsync(calendarId));
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPost("calendars/{calendarId:long}/days")]
        public async Task<IActionResult> CreateDay(long calendarId, [FromBody] CreateHolidayCalendarDayDto dto)
        {
            var guard = await RequireHolidayConfigAsync();
            if (guard != null) return guard;

            try
            {
                var created = await _holidayService.CreateDayAsync(calendarId, dto);
                return Ok(created);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("calendars/{calendarId:long}/days/{dayId:long}")]
        public async Task<IActionResult> UpdateDay(long calendarId, long dayId, [FromBody] CreateHolidayCalendarDayDto dto)
        {
            var guard = await RequireHolidayConfigAsync();
            if (guard != null) return guard;

            try
            {
                var updated = await _holidayService.UpdateDayAsync(calendarId, dayId, dto);
                if (updated == null) return NotFound();
                return Ok(updated);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("calendars/{calendarId:long}/days/{dayId:long}")]
        public async Task<IActionResult> DeleteDay(long calendarId, long dayId)
        {
            var guard = await RequireHolidayConfigAsync();
            if (guard != null) return guard;

            var ok = await _holidayService.DeleteDayAsync(calendarId, dayId);
            if (!ok) return NotFound();
            return Ok(new { deleted = true });
        }

        [HttpGet("shifts")]
        public async Task<IActionResult> GetShifts()
        {
            var guard = await RequireHolidayConfigAsync();
            if (guard != null) return guard;

            return Ok(await _holidayService.GetShiftsAsync());
        }

        [HttpGet("shifts/{id:long}")]
        public async Task<IActionResult> GetShift(long id)
        {
            var guard = await RequireHolidayConfigAsync();
            if (guard != null) return guard;

            var s = await _holidayService.GetShiftByIdAsync(id);
            if (s == null) return NotFound();
            return Ok(s);
        }

        [HttpPost("shifts")]
        public async Task<IActionResult> CreateShift([FromBody] CreateShiftDto dto)
        {
            var guard = await RequireHolidayConfigAsync();
            if (guard != null) return guard;

            try
            {
                var created = await _holidayService.CreateShiftAsync(dto);
                return Ok(created);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("shifts/{id:long}")]
        public async Task<IActionResult> UpdateShift(long id, [FromBody] CreateShiftDto dto)
        {
            var guard = await RequireHolidayConfigAsync();
            if (guard != null) return guard;

            try
            {
                var updated = await _holidayService.UpdateShiftAsync(id, dto);
                if (updated == null) return NotFound();
                return Ok(updated);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("shifts/{id:long}")]
        public async Task<IActionResult> DeleteShift(long id)
        {
            var guard = await RequireHolidayConfigAsync();
            if (guard != null) return guard;

            try
            {
                var ok = await _holidayService.DeleteShiftAsync(id);
                if (!ok) return NotFound();
                return Ok(new { deleted = true });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>Active shifts for profile assignment (authenticated users).</summary>
        [HttpGet("shifts/for-profile")]
        public async Task<IActionResult> GetShiftsForProfile()
        {
            var list = await _holidayService.GetShiftsAsync();
            var activeOnly = list.Where(s => s.IsActive).OrderBy(s => s.ShiftName).ToList();
            return Ok(activeOnly);
        }
    }
}
