using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Models;

namespace EmployeeManagement.Api.Interfaces
{
    public interface IProfileService
    {
        Task<ProfileDto?> GetProfileAsync(long userId);
        Task<PersonalDetail> UpsertPersonalDetailAsync(long userId, PersonalDetail detail);
        Task<PresentDetail> UpsertPresentDetailAsync(long userId, PresentDetail detail);
        Task<IEnumerable<EducationDetail>> UpdateEducationDetailsAsync(long userId, List<EducationDetail> details);
        Task<IEnumerable<PreviousWorkExperience>> UpdateExperienceDetailsAsync(long userId, List<PreviousWorkExperience> details);
    }
}
