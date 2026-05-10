using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeManagement.Api.Controllers
{
    [Route("api/leaves")]
    [ApiController]
    [Authorize]
    public class LeavesController : ControllerBase
    {
        private const string ReviewPermission = "MENU_LEAVE_REVIEW";
        private const string ViewAllPermission = "LEAVE_VIEW_ALL";
        private const string ConfigPermission = "LEAVE_CONFIG_MANAGE";

        private readonly ILeaveService _leaveService;

        public LeavesController(ILeaveService leaveService)
        {
            _leaveService = leaveService;
        }

        [HttpGet("my")]
        public async Task<IActionResult> GetMyRequests()
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();

            return Ok(await _leaveService.GetMyRequestsAsync(userId.Value));
        }

        [HttpPost("my")]
        public async Task<IActionResult> CreateMyRequest([FromBody] CreateLeaveRequestDto dto)
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();

            try
            {
                var created = await _leaveService.CreateMyRequestAsync(userId.Value, dto);
                return Ok(created);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("my/{id:long}")]
        public async Task<IActionResult> UpdateMyRequest(long id, [FromBody] CreateLeaveRequestDto dto)
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();

            try
            {
                var updated = await _leaveService.UpdateMyRequestAsync(userId.Value, id, dto);
                if (updated == null) return NotFound();
                return Ok(updated);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("my/{id:long}")]
        public async Task<IActionResult> CancelMyRequest(long id)
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();

            try
            {
                var cancelled = await _leaveService.CancelMyRequestAsync(userId.Value, id);
                if (!cancelled) return NotFound();
                return Ok(new { cancelled = true });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("my-balances")]
        public async Task<IActionResult> GetMyBalances([FromQuery] int? year)
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();

            return Ok(await _leaveService.GetMyBalancesAsync(userId.Value, year));
        }

        [HttpGet("review")]
        public async Task<IActionResult> GetReviewQueue()
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();

            var guard = await RequirePermissionAsync(ReviewPermission);
            if (guard != null) return guard;

            return Ok(await _leaveService.GetReviewQueueAsync(userId.Value));
        }

        [HttpPut("review/{id:long}")]
        public async Task<IActionResult> ReviewRequest(long id, [FromBody] ReviewLeaveRequestDto dto)
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();

            var guard = await RequirePermissionAsync(ReviewPermission);
            if (guard != null) return guard;

            try
            {
                var reviewed = await _leaveService.ReviewRequestAsync(userId.Value, id, dto);
                if (reviewed == null) return NotFound(new { message = "Leave request not found or not in your team." });
                return Ok(reviewed);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("admin")]
        public async Task<IActionResult> GetAllRequests(
            [FromQuery] string? status,
            [FromQuery] string? employee,
            [FromQuery] long? leaveTypeId,
            [FromQuery] DateTime? fromDate,
            [FromQuery] DateTime? toDate)
        {
            var guard = await RequirePermissionAsync(ViewAllPermission);
            if (guard != null) return guard;

            return Ok(await _leaveService.GetAllRequestsAsync(status, employee, leaveTypeId, fromDate, toDate));
        }

        [HttpGet("types")]
        public async Task<IActionResult> GetLeaveTypes([FromQuery] bool includeInactive = false)
        {
            if (includeInactive)
            {
                var guard = await RequirePermissionAsync(ConfigPermission);
                if (guard != null) return guard;
            }

            return Ok(await _leaveService.GetLeaveTypesAsync(includeInactive));
        }

        [HttpGet("types/{id:long}")]
        public async Task<IActionResult> GetLeaveType(long id)
        {
            var type = await _leaveService.GetLeaveTypeByIdAsync(id);
            if (type == null) return NotFound();

            if (!type.IsActive)
            {
                var guard = await RequirePermissionAsync(ConfigPermission);
                if (guard != null) return guard;
            }

            return Ok(type);
        }

        [HttpPost("types")]
        public async Task<IActionResult> CreateLeaveType([FromBody] CreateLeaveTypeDto dto)
        {
            var guard = await RequirePermissionAsync(ConfigPermission);
            if (guard != null) return guard;

            try
            {
                return Ok(await _leaveService.CreateLeaveTypeAsync(dto));
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("types/{id:long}")]
        public async Task<IActionResult> UpdateLeaveType(long id, [FromBody] CreateLeaveTypeDto dto)
        {
            var guard = await RequirePermissionAsync(ConfigPermission);
            if (guard != null) return guard;

            try
            {
                var updated = await _leaveService.UpdateLeaveTypeAsync(id, dto);
                if (updated == null) return NotFound();
                return Ok(updated);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("types/{id:long}")]
        public async Task<IActionResult> DeleteLeaveType(long id)
        {
            var guard = await RequirePermissionAsync(ConfigPermission);
            if (guard != null) return guard;

            var deleted = await _leaveService.DeleteLeaveTypeAsync(id);
            if (!deleted) return NotFound();
            return Ok(new { deleted = true });
        }

        [HttpGet("balances")]
        public async Task<IActionResult> GetLeaveBalances(
            [FromQuery] long? userId,
            [FromQuery] long? leaveTypeId,
            [FromQuery] int? year)
        {
            var guard = await RequirePermissionAsync(ConfigPermission);
            if (guard != null) return guard;

            return Ok(await _leaveService.GetLeaveBalancesAsync(userId, leaveTypeId, year));
        }

        [HttpPost("balances")]
        public async Task<IActionResult> UpsertLeaveBalance([FromBody] UpsertLeaveBalanceDto dto)
        {
            var guard = await RequirePermissionAsync(ConfigPermission);
            if (guard != null) return guard;

            try
            {
                return Ok(await _leaveService.UpsertLeaveBalanceAsync(dto));
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("balances/{id:long}")]
        public async Task<IActionResult> UpdateLeaveBalance(long id, [FromBody] UpsertLeaveBalanceDto dto)
        {
            var guard = await RequirePermissionAsync(ConfigPermission);
            if (guard != null) return guard;

            try
            {
                var updated = await _leaveService.UpdateLeaveBalanceAsync(id, dto);
                if (updated == null) return NotFound();
                return Ok(updated);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        private async Task<IActionResult?> RequirePermissionAsync(string permission)
        {
            var userTypeId = GetCurrentUserTypeId();
            if (userTypeId == null) return Unauthorized();

            var hasPermission = await _leaveService.HasPermissionAsync(userTypeId.Value, permission);
            if (!hasPermission) return Forbid();

            return null;
        }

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
