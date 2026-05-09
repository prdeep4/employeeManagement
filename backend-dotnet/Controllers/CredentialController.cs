using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeManagement.Api.Controllers
{
    [Route("api/credentials")]
    [ApiController]
    public class CredentialController : ControllerBase
    {
        private readonly ICredentialProvisionService _service;

        public CredentialController(ICredentialProvisionService service)
        {
            _service = service;
        }

        [HttpPost("provision")]
        public async Task<IActionResult> Provision([FromBody] CredentialProvisionRequest request)
        {
            var success = await _service.ProvisionCredentialsAsync(request);
            if (!success) return BadRequest("User not found or operation failed");

            return Ok(new { Message = "Credentials provisioned successfully." });
        }
    }
}
