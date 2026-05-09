using EmployeeManagement.Api.Models;

namespace EmployeeManagement.Api.Interfaces
{
    public interface IUserService
    {
        Task<object> GetAllUsersAsync(int? page = null, string? search = null);
        Task<User?> GetUserByIdAsync(long id);
        Task<User> CreateUserAsync(User user);
        Task<User?> UpdateUserAsync(long id, User user);
        Task<bool> DeleteUserAsync(long id);
        Task<IEnumerable<UserType>> GetRolesAsync();
    }
}
