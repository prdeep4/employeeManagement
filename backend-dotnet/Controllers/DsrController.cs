using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeManagement.Api.Controllers
{
    [Route("api/dsr")]
    [ApiController]
    [Authorize]
    public class DsrController : ControllerBase
    {
        private readonly IDsrService _dsrService;

        public DsrController(IDsrService dsrService)
        {
            _dsrService = dsrService;
        }

        // ── Employee endpoints ──────────────────────────────────────────────────

        [HttpGet("my")]
        public async Task<IActionResult> GetMySubmissions()
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();
            var result = await _dsrService.GetMySubmissionsAsync(userId.Value);
            return Ok(result);
        }

        [HttpPost("my")]
        public async Task<IActionResult> CreateSubmission([FromBody] CreateDsrSubmissionDto dto)
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();
            try
            {
                var result = await _dsrService.CreateSubmissionAsync(userId.Value, dto);
                return CreatedAtAction(nameof(GetMySubmissions), result);
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }

        [HttpPut("my/{id}")]
        public async Task<IActionResult> UpdateSubmission(long id, [FromBody] CreateDsrSubmissionDto dto)
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();
            try
            {
                var result = await _dsrService.UpdateSubmissionAsync(userId.Value, id, dto);
                if (result == null) return NotFound();
                return Ok(result);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPost("my/{id}/submit")]
        public async Task<IActionResult> SubmitForApproval(long id)
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();
            try
            {
                var result = await _dsrService.SubmitForApprovalAsync(userId.Value, id);
                if (result == null) return NotFound();
                return Ok(result);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("my/{id}")]
        public async Task<IActionResult> DeleteSubmission(long id)
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();
            try
            {
                var deleted = await _dsrService.DeleteSubmissionAsync(userId.Value, id);
                if (!deleted) return NotFound();
                return NoContent();
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // ── Manager endpoints ───────────────────────────────────────────────────

        [HttpGet("review")]
        public async Task<IActionResult> GetReviewQueue()
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();

            var userTypeId = GetCurrentUserTypeId();
            if (userTypeId == null) return Unauthorized();

            var hasPermission = await _dsrService.HasPermissionAsync(userTypeId.Value, "MENU_DSR_REVIEW");
            if (!hasPermission) return Forbid();

            var result = await _dsrService.GetReviewQueueAsync(userId.Value);
            return Ok(result);
        }

        [HttpPut("review/{id}")]
        public async Task<IActionResult> ReviewSubmission(long id, [FromBody] ReviewDsrDto dto)
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();

            var userTypeId = GetCurrentUserTypeId();
            if (userTypeId == null) return Unauthorized();

            var hasPermission = await _dsrService.HasPermissionAsync(userTypeId.Value, "MENU_DSR_REVIEW");
            if (!hasPermission) return Forbid();

            try
            {
                var result = await _dsrService.ReviewSubmissionAsync(userId.Value, id, dto);
                if (result == null) return NotFound(new { message = "Submission not found or not in your team." });
                return Ok(result);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // ── Admin endpoint ──────────────────────────────────────────────────────

        [HttpGet("admin")]
        public async Task<IActionResult> GetAllSubmissions(
            [FromQuery] long? userId,
            [FromQuery] DateTime? date,
            [FromQuery] string? status)
        {
            var userTypeId = GetCurrentUserTypeId();
            if (userTypeId == null) return Unauthorized();

            var hasPermission = await _dsrService.HasPermissionAsync(userTypeId.Value, "DSR_VIEW_ALL");
            if (!hasPermission) return Forbid();

            var result = await _dsrService.GetAllSubmissionsAsync(userId, date, status);
            return Ok(result);
        }

        [HttpPut("admin/review/{id}")]
        public async Task<IActionResult> ReviewSubmissionAsAdmin(long id, [FromBody] ReviewDsrDto dto)
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();

            var userTypeId = GetCurrentUserTypeId();
            if (userTypeId == null) return Unauthorized();

            var hasPermission = await _dsrService.HasPermissionAsync(userTypeId.Value, "DSR_VIEW_ALL");
            if (!hasPermission) return Forbid();

            try
            {
                var result = await _dsrService.ReviewSubmissionAsAdminAsync(userId.Value, id, dto);
                if (result == null) return NotFound(new { message = "Submission not found." });
                return Ok(result);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // ── Shared endpoint ─────────────────────────────────────────────────────

        [HttpGet("projects")]
        public async Task<IActionResult> GetProjects()
        {
            var result = await _dsrService.GetProjectsAsync();
            return Ok(result);
        }

        // ── Helper ──────────────────────────────────────────────────────────────

        private long? GetCurrentUserId()
        {
            var claim = User.FindFirst("userId")?.Value;
            return long.TryParse(claim, out var id) ? id : null;
        }

        private long? GetCurrentUserTypeId()
        {
            var claim = User.FindFirst("userTypeId")?.Value;
            return long.TryParse(claim, out var id) ? id : null;
        }
    }
}
