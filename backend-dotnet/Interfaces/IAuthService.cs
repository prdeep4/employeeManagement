using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Models;

namespace EmployeeManagement.Api.Interfaces
{
    public interface IAuthService
    {
        Task<LoginResponse?> LoginAsync(LoginRequest request);
        Task<Auth> RegisterAsync(Auth auth);
    }
}
