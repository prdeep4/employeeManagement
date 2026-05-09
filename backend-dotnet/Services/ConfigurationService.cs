using EmployeeManagement.Api.Data;
using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Interfaces;
using EmployeeManagement.Api.Models;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace EmployeeManagement.Api.Services
{
    public class ConfigurationService : IConfigurationService
    {
        private readonly AppDbContext _context;

        public ConfigurationService(AppDbContext context)
        {
            _context = context;
        }

        // Departments
        public async Task<IEnumerable<DepartmentDto>> GetAllDepartmentsAsync()
        {
            return await _context.Departments
                .Select(d => new DepartmentDto
                {
                    Id = d.Id,
                    DepartmentName = d.DepartmentName,
                    Description = d.Description
                }).ToListAsync();
        }

        public async Task<DepartmentDto?> GetDepartmentByIdAsync(long id)
        {
            var dept = await _context.Departments.FindAsync(id);
            if (dept == null) return null;
            return new DepartmentDto
            {
                Id = dept.Id,
                DepartmentName = dept.DepartmentName,
                Description = dept.Description
            };
        }

        public async Task<DepartmentDto> CreateDepartmentAsync(DepartmentDto departmentDto)
        {
            var dept = new Department { DepartmentName = departmentDto.DepartmentName, Description = departmentDto.Description };
            _context.Departments.Add(dept);
            await _context.SaveChangesAsync();
            departmentDto.Id = dept.Id;
            return departmentDto;
        }

        public async Task<bool> UpdateDepartmentAsync(long id, DepartmentDto departmentDto)
        {
            var dept = await _context.Departments.FindAsync(id);
            if (dept == null) return false;
            dept.DepartmentName = departmentDto.DepartmentName;
            dept.Description = departmentDto.Description;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteDepartmentAsync(long id)
        {
            var dept = await _context.Departments.FindAsync(id);
            if (dept == null) return false;
            _context.Departments.Remove(dept);
            await _context.SaveChangesAsync();
            return true;
        }

        // Designations
        public async Task<IEnumerable<DesignationDto>> GetAllDesignationsAsync()
        {
            return await _context.Designations
                .Select(d => new DesignationDto
                {
                    Id = d.Id,
                    DesignationName = d.DesignationName,
                    Description = d.Description
                }).ToListAsync();
        }

        public async Task<DesignationDto?> GetDesignationByIdAsync(long id)
        {
            var desig = await _context.Designations.FindAsync(id);
            if (desig == null) return null;
            return new DesignationDto
            {
                Id = desig.Id,
                DesignationName = desig.DesignationName,
                Description = desig.Description
            };
        }

        public async Task<DesignationDto> CreateDesignationAsync(DesignationDto designationDto)
        {
            var desig = new Designation { DesignationName = designationDto.DesignationName, Description = designationDto.Description };
            _context.Designations.Add(desig);
            await _context.SaveChangesAsync();
            designationDto.Id = desig.Id;
            return designationDto;
        }

        public async Task<bool> UpdateDesignationAsync(long id, DesignationDto designationDto)
        {
            var desig = await _context.Designations.FindAsync(id);
            if (desig == null) return false;
            desig.DesignationName = designationDto.DesignationName;
            desig.Description = designationDto.Description;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteDesignationAsync(long id)
        {
            var desig = await _context.Designations.FindAsync(id);
            if (desig == null) return false;
            _context.Designations.Remove(desig);
            await _context.SaveChangesAsync();
            return true;
        }

        // Projects
        public async Task<IEnumerable<ProjectDto>> GetAllProjectsAsync()
        {
            return await _context.Projects
                .Select(p => new ProjectDto
                {
                    Id = p.Id,
                    ProjectName = p.ProjectName,
                    ClientName = p.ClientName,
                    Description = p.Description,
                    Status = p.Status
                }).ToListAsync();
        }

        public async Task<ProjectDto?> GetProjectByIdAsync(long id)
        {
            var proj = await _context.Projects.FindAsync(id);
            if (proj == null) return null;
            return new ProjectDto
            {
                Id = proj.Id,
                ProjectName = proj.ProjectName,
                ClientName = proj.ClientName,
                Description = proj.Description,
                Status = proj.Status
            };
        }

        public async Task<ProjectDto> CreateProjectAsync(ProjectDto projectDto)
        {
            var proj = new Project
            {
                ProjectName = projectDto.ProjectName,
                ClientName = projectDto.ClientName,
                Description = projectDto.Description,
                Status = projectDto.Status
            };
            _context.Projects.Add(proj);
            await _context.SaveChangesAsync();
            projectDto.Id = proj.Id;
            return projectDto;
        }

        public async Task<bool> UpdateProjectAsync(long id, ProjectDto projectDto)
        {
            var proj = await _context.Projects.FindAsync(id);
            if (proj == null) return false;
            proj.ProjectName = projectDto.ProjectName;
            proj.ClientName = projectDto.ClientName;
            proj.Description = projectDto.Description;
            proj.Status = projectDto.Status;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteProjectAsync(long id)
        {
            var proj = await _context.Projects.FindAsync(id);
            if (proj == null) return false;
            _context.Projects.Remove(proj);
            await _context.SaveChangesAsync();
            return true;
        }

        // Reporting Mapping
        public async Task<IEnumerable<ReportingResponseDto>> GetAllReportingMappingsAsync()
        {
            return await _context.EmployeeReportings
                .Include(r => r.Manager)
                .Include(r => r.Employee)
                .Select(r => new ReportingResponseDto
                {
                    Id = r.Id,
                    ManagerId = r.ManagerId,
                    ManagerName = r.Manager != null ? (r.Manager.FirstName + " " + r.Manager.Surname) : "N/A",
                    EmployeeId = r.EmployeeId,
                    EmployeeName = r.Employee != null ? (r.Employee.FirstName + " " + r.Employee.Surname) : "N/A"
                }).ToListAsync();
        }

        public async Task<bool> AssignEmployeesToManagerAsync(ReportingMappingDto mappingDto)
        {
            // 1. Remove existing mappings for these employees if any
            var existingMappings = _context.EmployeeReportings.Where(r => mappingDto.EmployeeIds.Contains(r.EmployeeId ?? 0));
            _context.EmployeeReportings.RemoveRange(existingMappings);

            // 2. Add new mappings to employee_reporting table
            foreach (var empId in mappingDto.EmployeeIds)
            {
                _context.EmployeeReportings.Add(new EmployeeReporting
                {
                    ManagerId = mappingDto.ManagerId,
                    EmployeeId = empId
                });

                // 3. Update present_details table for consistency
                var presentDetail = await _context.PresentDetails.FirstOrDefaultAsync(p => p.UserId == empId);
                if (presentDetail != null)
                {
                    presentDetail.ReportingManagerId = mappingDto.ManagerId;
                }
            }

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> RemoveReportingMappingAsync(long id)
        {
            var mapping = await _context.EmployeeReportings.FindAsync(id);
            if (mapping == null) return false;

            // Update present details too
            var presentDetail = await _context.PresentDetails.FirstOrDefaultAsync(p => p.UserId == mapping.EmployeeId);
            if (presentDetail != null && presentDetail.ReportingManagerId == mapping.ManagerId)
            {
                presentDetail.ReportingManagerId = null;
            }

            _context.EmployeeReportings.Remove(mapping);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
