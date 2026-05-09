using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Interfaces;
using EmployeeManagement.Api.Models;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeManagement.Api.Controllers
{
    [Route("api/profile")]
    [ApiController]
    public class ProfileController : ControllerBase
    {
        private readonly IProfileService _profileService;

        public ProfileController(IProfileService profileService)
        {
            _profileService = profileService;
        }

        [HttpGet("{userId}")]
        public async Task<IActionResult> GetProfile(long userId)
        {
            var profile = await _profileService.GetProfileAsync(userId);
            if (profile == null) return NotFound();
            return Ok(profile);
        }

        [HttpPut("{userId}/personal")]
        public async Task<IActionResult> UpdatePersonalDetail(long userId, [FromBody] PersonalDetail detail)
        {
            var result = await _profileService.UpsertPersonalDetailAsync(userId, detail);
            return Ok(result);
        }

        [HttpPut("{userId}/present")]
        public async Task<IActionResult> UpdatePresentDetail(long userId, [FromBody] PresentDetail detail)
        {
            var result = await _profileService.UpsertPresentDetailAsync(userId, detail);
            return Ok(result);
        }

        [HttpPut("{userId}/education")]
        public async Task<IActionResult> UpdateEducationDetails(long userId, [FromBody] List<EducationDetail> details)
        {
            var result = await _profileService.UpdateEducationDetailsAsync(userId, details);
            return Ok(result);
        }

        [HttpPut("{userId}/experience")]
        public async Task<IActionResult> UpdateExperienceDetails(long userId, [FromBody] List<PreviousWorkExperience> details)
        {
            var result = await _profileService.UpdateExperienceDetailsAsync(userId, details);
            return Ok(result);
        }
    }
}
