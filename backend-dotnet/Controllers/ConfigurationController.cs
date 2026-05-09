using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;

namespace EmployeeManagement.Api.Controllers
{
    [Route("api/configurations")]
    [ApiController]
    [Authorize] // Basic auth, we can add role check if roles are implemented
    public class ConfigurationController : ControllerBase
    {
        private readonly IConfigurationService _configService;

        public ConfigurationController(IConfigurationService configService)
        {
            _configService = configService;
        }

        // Departments
        [HttpGet("departments")]
        public async Task<IActionResult> GetDepartments() => Ok(await _configService.GetAllDepartmentsAsync());

        [HttpPost("departments")]
        public async Task<IActionResult> CreateDepartment([FromBody] DepartmentDto dto) => Ok(await _configService.CreateDepartmentAsync(dto));

        [HttpPut("departments/{id}")]
        public async Task<IActionResult> UpdateDepartment(long id, [FromBody] DepartmentDto dto) => Ok(await _configService.UpdateDepartmentAsync(id, dto));

        [HttpDelete("departments/{id}")]
        public async Task<IActionResult> DeleteDepartment(long id) => Ok(await _configService.DeleteDepartmentAsync(id));

        // Designations
        [HttpGet("designations")]
        public async Task<IActionResult> GetDesignations() => Ok(await _configService.GetAllDesignationsAsync());

        [HttpPost("designations")]
        public async Task<IActionResult> CreateDesignation([FromBody] DesignationDto dto) => Ok(await _configService.CreateDesignationAsync(dto));

        [HttpPut("designations/{id}")]
        public async Task<IActionResult> UpdateDesignation(long id, [FromBody] DesignationDto dto) => Ok(await _configService.UpdateDesignationAsync(id, dto));

        [HttpDelete("designations/{id}")]
        public async Task<IActionResult> DeleteDesignation(long id) => Ok(await _configService.DeleteDesignationAsync(id));

        // Projects
        [HttpGet("projects")]
        public async Task<IActionResult> GetProjects() => Ok(await _configService.GetAllProjectsAsync());

        [HttpPost("projects")]
        public async Task<IActionResult> CreateProject([FromBody] ProjectDto dto) => Ok(await _configService.CreateProjectAsync(dto));

        [HttpPut("projects/{id}")]
        public async Task<IActionResult> UpdateProject(long id, [FromBody] ProjectDto dto) => Ok(await _configService.UpdateProjectAsync(id, dto));

        [HttpDelete("projects/{id}")]
        public async Task<IActionResult> DeleteProject(long id) => Ok(await _configService.DeleteProjectAsync(id));

        // Reporting Mapping
        [HttpGet("reporting")]
        public async Task<IActionResult> GetReportingMappings() => Ok(await _configService.GetAllReportingMappingsAsync());

        [HttpPost("reporting/assign")]
        public async Task<IActionResult> AssignEmployees([FromBody] ReportingMappingDto dto) => Ok(await _configService.AssignEmployeesToManagerAsync(dto));

        [HttpDelete("reporting/{id}")]
        public async Task<IActionResult> DeleteReportingMapping(long id) => Ok(await _configService.RemoveReportingMappingAsync(id));
    }
}
