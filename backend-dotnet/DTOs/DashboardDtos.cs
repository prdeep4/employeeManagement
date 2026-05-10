using System;
using System.Collections.Generic;

namespace EmployeeManagement.Api.DTOs
{
    public class DashboardEmployeeDetailDto
    {
        public long UserId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Email { get; set; }
        public string? Designation { get; set; }
        public string? Department { get; set; }
        public DateTime? NextAppraisalDate { get; set; }
    }

    public class DashboardBirthdayDto
    {
        public long UserId { get; set; }
        public string Name { get; set; } = string.Empty;
        public DateTime DateOfBirth { get; set; }
    }

    public class DashboardMyDsrStatusDto
    {
        public DateTime Date { get; set; }
        public string Status { get; set; } = "NOT_FILED";
    }

    public class DashboardSummaryDto
    {
        public int TotalEmployees { get; set; }
        public int EmployeesOnLeaveToday { get; set; }
        /// <summary>Profile fields for the authenticated user only.</summary>
        public DashboardEmployeeDetailDto? MyEmployeeDetail { get; set; }
        public List<DashboardBirthdayDto> Birthdays { get; set; } = new();
        public List<DashboardMyDsrStatusDto> MyDsrLastWeek { get; set; } = new();
    }
}
