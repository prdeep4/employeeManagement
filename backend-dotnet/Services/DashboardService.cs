using EmployeeManagement.Api.Data;
using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Api.Services
{
    public class DashboardService : IDashboardService
    {
        private readonly AppDbContext _context;

        public DashboardService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<DashboardSummaryDto> GetDashboardSummaryAsync(long userId, int? birthdayMonth, int weekOffset)
        {
            var summary = new DashboardSummaryDto
            {
                // Static for now as requested by user until leave module is built.
                EmployeesOnLeaveToday = 0
            };

            summary.TotalEmployees = await _context.Users.CountAsync();

            var myDetail = await _context.Users
                .Include(u => u.UserType)
                .Where(u => u.Id == userId)
                .GroupJoin(
                    _context.PresentDetails
                        .Include(p => p.Department)
                        .Include(p => p.Designation),
                    u => u.Id,
                    p => p.UserId,
                    (u, pd) => new { User = u, Present = pd.FirstOrDefault() }
                )
                .Select(x => new DashboardEmployeeDetailDto
                {
                    UserId = x.User.Id,
                    Name = $"{x.User.FirstName ?? string.Empty} {x.User.Surname ?? string.Empty}".Trim(),
                    Email = x.User.EmailId,
                    Designation = x.Present != null && x.Present.Designation != null ? x.Present.Designation.DesignationName : null,
                    Department = x.Present != null && x.Present.Department != null ? x.Present.Department.DepartmentName : null,
                    NextAppraisalDate = x.Present != null ? x.Present.NextAppraisalDate : null
                })
                .FirstOrDefaultAsync();
            summary.MyEmployeeDetail = myDetail;

            var birthdayQuery = _context.PersonalDetails
                .Include(p => p.User)
                .Where(p => p.DateOfBirth.HasValue);

            if (birthdayMonth.HasValue && birthdayMonth.Value >= 1 && birthdayMonth.Value <= 12)
            {
                birthdayQuery = birthdayQuery.Where(p => p.DateOfBirth!.Value.Month == birthdayMonth.Value);
            }

            var birthdayItems = await birthdayQuery
                .Select(p => new DashboardBirthdayDto
                {
                    UserId = p.UserId ?? 0,
                    Name = p.User != null ? $"{p.User.FirstName ?? string.Empty} {p.User.Surname ?? string.Empty}".Trim() : "Unknown",
                    DateOfBirth = p.DateOfBirth!.Value
                })
                .ToListAsync();

            var today = DateTime.Today;
            var startOfWeekWindow = today.AddDays(weekOffset * 7);
            var endOfWeekWindow = startOfWeekWindow.AddDays(6);
            summary.Birthdays = birthdayItems
                .Where(b => IsDateInRangeByMonthDay(b.DateOfBirth, startOfWeekWindow, endOfWeekWindow))
                .OrderBy(b => NextOccurrence(b.DateOfBirth, today))
                .ToList();

            var start = today.AddDays(-6);
            var end = today;
            var myDsrs = await _context.DsrSubmissions
                .Where(s => s.UserId == userId && s.DsrDate >= start && s.DsrDate <= end)
                .ToListAsync();

            for (var i = 0; i < 7; i++)
            {
                var day = start.AddDays(i);
                var dsr = myDsrs.FirstOrDefault(s => s.DsrDate.Date == day.Date);
                summary.MyDsrLastWeek.Add(new DashboardMyDsrStatusDto
                {
                    Date = day,
                    Status = dsr?.Status ?? "NOT_FILED"
                });
            }

            return summary;
        }

        private static bool IsDateInRangeByMonthDay(DateTime dob, DateTime start, DateTime end)
        {
            var occ = NextOccurrence(dob, start.AddDays(-1));
            return occ.Date >= start.Date && occ.Date <= end.Date;
        }

        private static DateTime NextOccurrence(DateTime dob, DateTime fromDate)
        {
            var year = fromDate.Year;
            var day = Math.Min(dob.Day, DateTime.DaysInMonth(year, dob.Month));
            var candidate = new DateTime(year, dob.Month, day);
            if (candidate.Date <= fromDate.Date)
            {
                year += 1;
                day = Math.Min(dob.Day, DateTime.DaysInMonth(year, dob.Month));
                candidate = new DateTime(year, dob.Month, day);
            }
            return candidate;
        }
    }
}
