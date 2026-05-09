using System.Collections.Generic;

namespace EmployeeManagement.Api.DTOs
{
    public class DepartmentDto
    {
        public long Id { get; set; }
        public string? DepartmentName { get; set; }
        public string? Description { get; set; }
    }

    public class DesignationDto
    {
        public long Id { get; set; }
        public string? DesignationName { get; set; }
        public string? Description { get; set; }
    }

    public class ProjectDto
    {
        public long Id { get; set; }
        public string? ProjectName { get; set; }
        public string? ClientName { get; set; }
        public string? Description { get; set; }
        public string? Status { get; set; }
    }

    public class ReportingMappingDto
    {
        public long ManagerId { get; set; }
        public List<long> EmployeeIds { get; set; } = new List<long>();
    }

    public class ReportingResponseDto
    {
        public long Id { get; set; }
        public long? ManagerId { get; set; }
        public string? ManagerName { get; set; }
        public long? EmployeeId { get; set; }
        public string? EmployeeName { get; set; }
    }
}
