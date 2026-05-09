using EmployeeManagement.Api.Models;

namespace EmployeeManagement.Api.DTOs
{
    public class ProfileDto
    {
        public long UserId { get; set; }
        public PersonalDetail? PersonalDetail { get; set; }
        public PresentDetail? PresentDetail { get; set; }
        public List<EducationDetail> EducationDetails { get; set; } = new List<EducationDetail>();
        public List<PreviousWorkExperience> Experiences { get; set; } = new List<PreviousWorkExperience>();
    }
}
