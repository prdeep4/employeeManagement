using EmployeeManagement.Api.Data;
using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Interfaces;
using EmployeeManagement.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Api.Services
{
    public class HolidayService : IHolidayService
    {
        private readonly AppDbContext _context;

        public HolidayService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<bool> HasPermissionAsync(long userTypeId, string permission)
        {
            return await _context.UserTypePermissionMappings
                .Include(m => m.Permission)
                .AnyAsync(m => m.UserTypeId == userTypeId
                            && m.Permission != null
                            && m.Permission.Permission == permission);
        }

        public async Task<IEnumerable<HolidayCalendarDto>> GetCalendarsAsync()
        {
            var list = await _context.HolidayCalendars
                .OrderBy(c => c.CalendarName)
                .ToListAsync();
            return list.Select(MapCalendar).ToList();
        }

        public async Task<HolidayCalendarDto?> GetCalendarByIdAsync(long id)
        {
            var c = await _context.HolidayCalendars.FindAsync(id);
            return c == null ? null : MapCalendar(c);
        }

        public async Task<HolidayCalendarDto> CreateCalendarAsync(CreateHolidayCalendarDto dto)
        {
            var name = (dto.CalendarName ?? string.Empty).Trim();
            if (string.IsNullOrEmpty(name))
                throw new InvalidOperationException("Calendar name is required.");

            var entity = new HolidayCalendar
            {
                CalendarName = name,
                Description = dto.Description,
                IsActive = dto.IsActive,
                CreatedAt = DateTime.UtcNow
            };
            _context.HolidayCalendars.Add(entity);
            await _context.SaveChangesAsync();
            return MapCalendar(entity);
        }

        public async Task<HolidayCalendarDto?> UpdateCalendarAsync(long id, CreateHolidayCalendarDto dto)
        {
            var entity = await _context.HolidayCalendars.FindAsync(id);
            if (entity == null) return null;

            var name = (dto.CalendarName ?? string.Empty).Trim();
            if (string.IsNullOrEmpty(name))
                throw new InvalidOperationException("Calendar name is required.");

            entity.CalendarName = name;
            entity.Description = dto.Description;
            entity.IsActive = dto.IsActive;
            entity.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return MapCalendar(entity);
        }

        public async Task<bool> DeleteCalendarAsync(long id)
        {
            var entity = await _context.HolidayCalendars
                .Include(c => c.Days)
                .FirstOrDefaultAsync(c => c.Id == id);
            if (entity == null) return false;

            var usedByShift = await _context.Shifts.AnyAsync(s => s.HolidayCalendarId == id);
            if (usedByShift)
                throw new InvalidOperationException("This calendar is assigned to one or more shifts and cannot be removed.");

            foreach (var d in entity.Days)
                d.IsActive = false;

            entity.IsActive = false;
            entity.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<HolidayCalendarDayDto>> GetDaysByCalendarAsync(long calendarId)
        {
            var exists = await _context.HolidayCalendars.AnyAsync(c => c.Id == calendarId);
            if (!exists) throw new InvalidOperationException("Holiday calendar not found.");

            var days = await _context.HolidayCalendarDays
                .Where(d => d.HolidayCalendarId == calendarId)
                .OrderBy(d => d.HolidayDate)
                .ToListAsync();

            return days.Select(MapDay).ToList();
        }

        public async Task<HolidayCalendarDayDto> CreateDayAsync(long calendarId, CreateHolidayCalendarDayDto dto)
        {
            await EnsureCalendarExistsAsync(calendarId);

            var date = dto.HolidayDate.Date;
            var name = (dto.HolidayName ?? string.Empty).Trim();
            if (string.IsNullOrEmpty(name))
                throw new InvalidOperationException("Holiday name is required.");

            await EnsureNoDuplicateActiveDateAsync(calendarId, date, null);

            var entity = new HolidayCalendarDay
            {
                HolidayCalendarId = calendarId,
                HolidayDate = date,
                HolidayName = name,
                Description = dto.Description,
                IsActive = dto.IsActive
            };

            try
            {
                _context.HolidayCalendarDays.Add(entity);
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException ex) when (ex.InnerException?.Message.Contains("UX_hol_day_active_calendar_date") == true ||
                                               ex.InnerException?.Message.Contains("duplicate") == true ||
                                               ex.InnerException?.Message.Contains("UNIQUE KEY") == true)
            {
                throw new InvalidOperationException("A holiday on this date already exists for this calendar.");
            }

            return MapDay(entity);
        }

        public async Task<HolidayCalendarDayDto?> UpdateDayAsync(long calendarId, long dayId, CreateHolidayCalendarDayDto dto)
        {
            var entity = await _context.HolidayCalendarDays.FirstOrDefaultAsync(d => d.Id == dayId && d.HolidayCalendarId == calendarId);
            if (entity == null) return null;

            var date = dto.HolidayDate.Date;
            var name = (dto.HolidayName ?? string.Empty).Trim();
            if (string.IsNullOrEmpty(name))
                throw new InvalidOperationException("Holiday name is required.");

            if (dto.IsActive)
                await EnsureNoDuplicateActiveDateAsync(calendarId, date, dayId);

            entity.HolidayDate = date;
            entity.HolidayName = name;
            entity.Description = dto.Description;
            entity.IsActive = dto.IsActive;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException ex) when (ex.InnerException?.Message.Contains("UX_hol_day_active_calendar_date") == true ||
                                               ex.InnerException?.Message.Contains("duplicate") == true ||
                                               ex.InnerException?.Message.Contains("UNIQUE KEY") == true)
            {
                throw new InvalidOperationException("A holiday on this date already exists for this calendar.");
            }

            return MapDay(entity);
        }

        public async Task<bool> DeleteDayAsync(long calendarId, long dayId)
        {
            var entity = await _context.HolidayCalendarDays.FirstOrDefaultAsync(d => d.Id == dayId && d.HolidayCalendarId == calendarId);
            if (entity == null) return false;

            entity.IsActive = false;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<ShiftDto>> GetShiftsAsync()
        {
            var list = await _context.Shifts
                .Include(s => s.HolidayCalendar)
                .OrderBy(s => s.ShiftName)
                .ToListAsync();
            return list.Select(MapShift).ToList();
        }

        public async Task<ShiftDto?> GetShiftByIdAsync(long id)
        {
            var s = await _context.Shifts
                .Include(x => x.HolidayCalendar)
                .FirstOrDefaultAsync(x => x.Id == id);
            return s == null ? null : MapShift(s);
        }

        public async Task<ShiftDto> CreateShiftAsync(CreateShiftDto dto)
        {
            var cal = await _context.HolidayCalendars.FindAsync(dto.HolidayCalendarId);
            if (cal == null) throw new InvalidOperationException("Holiday calendar not found.");
            if (!cal.IsActive)
                throw new InvalidOperationException("Holiday calendar must be active.");

            var shiftName = (dto.ShiftName ?? string.Empty).Trim();
            if (string.IsNullOrEmpty(shiftName))
                throw new InvalidOperationException("Shift name is required.");

            var entity = new Shift
            {
                HolidayCalendarId = dto.HolidayCalendarId,
                ShiftName = shiftName,
                StartTime = dto.StartTime,
                EndTime = dto.EndTime,
                Description = dto.Description,
                IsActive = dto.IsActive
            };

            _context.Shifts.Add(entity);
            await _context.SaveChangesAsync();

            var reload = await _context.Shifts
                .Include(s => s.HolidayCalendar)
                .FirstAsync(s => s.Id == entity.Id);
            return MapShift(reload);
        }

        public async Task<ShiftDto?> UpdateShiftAsync(long id, CreateShiftDto dto)
        {
            var entity = await _context.Shifts.FindAsync(id);
            if (entity == null) return null;

            var cal = await _context.HolidayCalendars.FindAsync(dto.HolidayCalendarId);
            if (cal == null) throw new InvalidOperationException("Holiday calendar not found.");
            if (!cal.IsActive)
                throw new InvalidOperationException("Holiday calendar must be active.");

            var shiftName = (dto.ShiftName ?? string.Empty).Trim();
            if (string.IsNullOrEmpty(shiftName))
                throw new InvalidOperationException("Shift name is required.");

            entity.HolidayCalendarId = dto.HolidayCalendarId;
            entity.ShiftName = shiftName;
            entity.StartTime = dto.StartTime;
            entity.EndTime = dto.EndTime;
            entity.Description = dto.Description;
            entity.IsActive = dto.IsActive;
            await _context.SaveChangesAsync();

            entity = await _context.Shifts
                .Include(s => s.HolidayCalendar)
                .FirstAsync(s => s.Id == id);
            return MapShift(entity);
        }

        public async Task<bool> DeleteShiftAsync(long id)
        {
            var entity = await _context.Shifts.FindAsync(id);
            if (entity == null) return false;

            var assigned = await _context.PresentDetails.AnyAsync(p => p.ShiftId == id);
            if (assigned)
                throw new InvalidOperationException("This shift is assigned to one or more employees and cannot be removed.");

            entity.IsActive = false;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<MyHolidayCalendarDto> GetMyCalendarAsync(long userId)
        {
            var present = await _context.PresentDetails
                .Include(p => p.Shift!)
                    .ThenInclude(s => s!.HolidayCalendar)
                .FirstOrDefaultAsync(p => p.UserId == userId);

            if (present?.ShiftId == null || present.Shift == null)
            {
                return new MyHolidayCalendarDto
                {
                    Message = "No shift assigned. Please contact HR if you expect to see holidays here."
                };
            }

            var shiftDto = MapShift(present.Shift);
            var cal = present.Shift.HolidayCalendar;
            if (cal == null || !cal.IsActive)
            {
                return new MyHolidayCalendarDto
                {
                    Shift = shiftDto,
                    Message = "No active holiday calendar is linked to your shift."
                };
            }

            var calendarDto = MapCalendar(cal);
            var holidays = await _context.HolidayCalendarDays
                .Where(d => d.HolidayCalendarId == cal.Id && d.IsActive)
                .OrderBy(d => d.HolidayDate)
                .ToListAsync();

            var upcomingYear = DateTime.UtcNow.Date.Year;
            var filtered = holidays
                .Where(h => h.HolidayDate.Year >= upcomingYear - 1)
                .Select(MapDay)
                .ToList();

            return new MyHolidayCalendarDto
            {
                Shift = shiftDto,
                Calendar = calendarDto,
                Holidays = filtered,
                Message = filtered.Count == 0 ? "No holidays are defined yet for your calendar." : null
            };
        }

        private async Task EnsureCalendarExistsAsync(long calendarId)
        {
            if (!await _context.HolidayCalendars.AnyAsync(c => c.Id == calendarId))
                throw new InvalidOperationException("Holiday calendar not found.");
        }

        private async Task EnsureNoDuplicateActiveDateAsync(long calendarId, DateTime date, long? excludeDayId)
        {
            var q = _context.HolidayCalendarDays
                .Where(d => d.HolidayCalendarId == calendarId && d.IsActive && d.HolidayDate.Date == date);
            if (excludeDayId.HasValue)
                q = q.Where(d => d.Id != excludeDayId.Value);

            if (await q.AnyAsync())
                throw new InvalidOperationException("A holiday on this date already exists for this calendar.");
        }

        private static HolidayCalendarDto MapCalendar(HolidayCalendar c) => new()
        {
            Id = c.Id,
            CalendarName = c.CalendarName,
            Description = c.Description,
            IsActive = c.IsActive
        };

        private static HolidayCalendarDayDto MapDay(HolidayCalendarDay d) => new()
        {
            Id = d.Id,
            HolidayCalendarId = d.HolidayCalendarId,
            HolidayDate = d.HolidayDate,
            HolidayName = d.HolidayName,
            Description = d.Description,
            IsActive = d.IsActive
        };

        private static ShiftDto MapShift(Shift s) => new()
        {
            Id = s.Id,
            HolidayCalendarId = s.HolidayCalendarId,
            HolidayCalendarName = s.HolidayCalendar?.CalendarName,
            ShiftName = s.ShiftName,
            StartTime = s.StartTime,
            EndTime = s.EndTime,
            Description = s.Description,
            IsActive = s.IsActive
        };
    }
}
