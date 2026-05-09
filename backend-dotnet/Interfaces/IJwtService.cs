using EmployeeManagement.Api.Models;

namespace EmployeeManagement.Api.Interfaces
{
    public interface IJwtService
    {
        string GenerateToken(string email, long userId, long userTypeId);
    }
}
