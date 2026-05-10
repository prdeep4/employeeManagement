using EmployeeManagement.Api.Data;
using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Interfaces;
using EmployeeManagement.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Api.Services
{
    public class ProfileService : IProfileService
    {
        private readonly AppDbContext _context;

        public ProfileService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<ProfileDto?> GetProfileAsync(long userId)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null) return null;

            var personal = await _context.PersonalDetails.FirstOrDefaultAsync(p => p.UserId == userId);
            var present = await _context.PresentDetails
                .Include(p => p.Shift!)
                    .ThenInclude(s => s!.HolidayCalendar)
                .FirstOrDefaultAsync(p => p.UserId == userId);
            var education = await _context.EducationDetails.Where(e => e.UserId == userId).ToListAsync();
            var experience = await _context.PreviousWorkExperiences.Where(e => e.UserId == userId).ToListAsync();

            return new ProfileDto
            {
                UserId = userId,
                PersonalDetail = personal,
                PresentDetail = present,
                EducationDetails = education,
                Experiences = experience
            };
        }

        public async Task<PersonalDetail> UpsertPersonalDetailAsync(long userId, PersonalDetail detail)
        {
            var existing = await _context.PersonalDetails.FirstOrDefaultAsync(p => p.UserId == userId);
            if (existing != null)
            {
                existing.DateOfBirth = detail.DateOfBirth;
                existing.Gender = detail.Gender;
                existing.MaritalStatus = detail.MaritalStatus;
                existing.BloodGroup = detail.BloodGroup;
                existing.PhoneNumber = detail.PhoneNumber;
                existing.AlternatePhone = detail.AlternatePhone;
                existing.Address = detail.Address;
                existing.City = detail.City;
                existing.State = detail.State;
                existing.Country = detail.Country;
                existing.Pincode = detail.Pincode;
                existing.EmergencyContactName = detail.EmergencyContactName;
                existing.EmergencyContactNumber = detail.EmergencyContactNumber;
            }
            else
            {
                detail.UserId = userId;
                _context.PersonalDetails.Add(detail);
                existing = detail;
            }
            await _context.SaveChangesAsync();
            return existing;
        }

        public async Task<PresentDetail> UpsertPresentDetailAsync(long userId, PresentDetail detail)
        {
            var existing = await _context.PresentDetails.FirstOrDefaultAsync(p => p.UserId == userId);
            bool managerChanged = false;
            long? newManagerId = detail.ReportingManagerId;

            if (existing != null)
            {
                if (existing.ReportingManagerId != newManagerId) managerChanged = true;

                existing.EmployeeCode = detail.EmployeeCode;
                existing.JoiningDate = detail.JoiningDate;
                existing.DepartmentId = detail.DepartmentId;
                existing.DesignationId = detail.DesignationId;
                existing.ProjectId = detail.ProjectId;
                existing.WorkLocation = detail.WorkLocation;
                existing.EmploymentType = detail.EmploymentType;
                existing.ReportingManagerId = detail.ReportingManagerId;
                existing.OfficialEmail = detail.OfficialEmail;
                existing.OfficialPhone = detail.OfficialPhone;
                existing.Status = detail.Status;
                existing.AppraisalDate = detail.AppraisalDate;
                existing.NextAppraisalDate = detail.NextAppraisalDate;
                existing.ShiftId = detail.ShiftId;
            }
            else
            {
                managerChanged = newManagerId != null;
                detail.UserId = userId;
                _context.PresentDetails.Add(detail);
                existing = detail;
            }

            if (managerChanged)
            {
                var existingMapping = await _context.EmployeeReportings.FirstOrDefaultAsync(r => r.EmployeeId == userId);
                if (existingMapping != null)
                {
                    if (newManagerId == null)
                    {
                        _context.EmployeeReportings.Remove(existingMapping);
                    }
                    else
                    {
                        existingMapping.ManagerId = newManagerId;
                    }
                }
                else if (newManagerId != null)
                {
                    _context.EmployeeReportings.Add(new EmployeeReporting
                    {
                        EmployeeId = userId,
                        ManagerId = newManagerId
                    });
                }
            }

            await _context.SaveChangesAsync();
            return existing;
        }

        public async Task<IEnumerable<EducationDetail>> UpdateEducationDetailsAsync(long userId, List<EducationDetail> details)
        {
            var existing = await _context.EducationDetails.Where(e => e.UserId == userId).ToListAsync();
            _context.EducationDetails.RemoveRange(existing);

            foreach (var d in details)
            {
                d.Id = 0; // Ensure new insertion
                d.UserId = userId;
                _context.EducationDetails.Add(d);
            }
            
            await _context.SaveChangesAsync();
            return details;
        }

        public async Task<IEnumerable<PreviousWorkExperience>> UpdateExperienceDetailsAsync(long userId, List<PreviousWorkExperience> details)
        {
            var existing = await _context.PreviousWorkExperiences.Where(e => e.UserId == userId).ToListAsync();
            _context.PreviousWorkExperiences.RemoveRange(existing);

            foreach (var d in details)
            {
                d.Id = 0; // Ensure new insertion
                d.UserId = userId;
                _context.PreviousWorkExperiences.Add(d);
            }
            
            await _context.SaveChangesAsync();
            return details;
        }
    }
}
