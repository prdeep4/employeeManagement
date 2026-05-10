using EmployeeManagement.Api.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeManagement.Api.Controllers
{
    [Route("api/dashboard")]
    [ApiController]
    [Authorize]
    public class DashboardController : ControllerBase
    {
        private readonly IDashboardService _dashboardService;

        public DashboardController(IDashboardService dashboardService)
        {
            _dashboardService = dashboardService;
        }

        [HttpGet("summary")]
        public async Task<IActionResult> GetSummary([FromQuery] int? birthdayMonth, [FromQuery] int weekOffset = 0)
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();

            var result = await _dashboardService.GetDashboardSummaryAsync(userId.Value, birthdayMonth, weekOffset);
            return Ok(result);
        }

        private long? GetCurrentUserId()
        {
            var claim = User.FindFirst("userId")?.Value;
            return long.TryParse(claim, out var id) ? id : null;
        }
    }
}
