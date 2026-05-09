using EmployeeManagement.Api.DTOs;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace EmployeeManagement.Api.Interfaces
{
    public interface IConfigurationService
    {
        // Department CRUD
        Task<IEnumerable<DepartmentDto>> GetAllDepartmentsAsync();
        Task<DepartmentDto?> GetDepartmentByIdAsync(long id);
        Task<DepartmentDto> CreateDepartmentAsync(DepartmentDto departmentDto);
        Task<bool> UpdateDepartmentAsync(long id, DepartmentDto departmentDto);
        Task<bool> DeleteDepartmentAsync(long id);

        // Designation CRUD
        Task<IEnumerable<DesignationDto>> GetAllDesignationsAsync();
        Task<DesignationDto?> GetDesignationByIdAsync(long id);
        Task<DesignationDto> CreateDesignationAsync(DesignationDto designationDto);
        Task<bool> UpdateDesignationAsync(long id, DesignationDto designationDto);
        Task<bool> DeleteDesignationAsync(long id);

        // Project CRUD
        Task<IEnumerable<ProjectDto>> GetAllProjectsAsync();
        Task<ProjectDto?> GetProjectByIdAsync(long id);
        Task<ProjectDto> CreateProjectAsync(ProjectDto projectDto);
        Task<bool> UpdateProjectAsync(long id, ProjectDto projectDto);
        Task<bool> DeleteProjectAsync(long id);

        // Reporting Mapping
        Task<IEnumerable<ReportingResponseDto>> GetAllReportingMappingsAsync();
        Task<bool> AssignEmployeesToManagerAsync(ReportingMappingDto mappingDto);
        Task<bool> RemoveReportingMappingAsync(long id);
    }
}
