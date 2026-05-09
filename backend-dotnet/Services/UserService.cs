using EmployeeManagement.Api.Data;
using EmployeeManagement.Api.Interfaces;
using EmployeeManagement.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Api.Services
{
    public class UserService : IUserService
    {
        private readonly AppDbContext _context;

        public UserService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<object> GetAllUsersAsync(int? page = null, string? search = null)
        {
            var query = _context.Users.Include(u => u.UserType).AsQueryable();

            if (!string.IsNullOrEmpty(search))
            {
                var lowerSearch = search.ToLower();
                query = query.Where(u => 
                    (u.FirstName != null && u.FirstName.ToLower().Contains(lowerSearch)) || 
                    (u.Surname != null && u.Surname.ToLower().Contains(lowerSearch)) || 
                    (u.EmailId != null && u.EmailId.ToLower().Contains(lowerSearch)));
            }

            if (page.HasValue && page.Value > 0)
            {
                int pageSize = 10;
                int totalCount = await query.CountAsync();
                int totalPages = (int)Math.Ceiling((double)totalCount / pageSize);

                var users = await query.Skip((page.Value - 1) * pageSize).Take(pageSize).ToListAsync();

                return new { data = users, totalPages = totalPages };
            }

            return await query.ToListAsync();
        }

        public async Task<User?> GetUserByIdAsync(long id)
        {
            return await _context.Users
                .Include(u => u.UserType)
                .FirstOrDefaultAsync(u => u.Id == id);
        }

        public async Task<User> CreateUserAsync(User user)
        {
            _context.Users.Add(user);
            await _context.SaveChangesAsync();
            return user;
        }

        public async Task<User?> UpdateUserAsync(long id, User user)
        {
            var existingUser = await _context.Users.FindAsync(id);
            if (existingUser == null) return null;

            existingUser.FirstName = user.FirstName;
            existingUser.Surname = user.Surname;
            existingUser.Role = user.Role;
            existingUser.EmailId = user.EmailId;
            existingUser.UserTypeId = user.UserTypeId;

            await _context.SaveChangesAsync();
            return existingUser;
        }

        public async Task<bool> DeleteUserAsync(long id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null) return false;

            // Delete child records manually to prevent FK constraint violations
            var auths = await _context.Auths.Where(a => a.UserId == id).ToListAsync();
            _context.Auths.RemoveRange(auths);

            var personal = await _context.PersonalDetails.Where(p => p.UserId == id).ToListAsync();
            _context.PersonalDetails.RemoveRange(personal);

            var present = await _context.PresentDetails.Where(p => p.UserId == id).ToListAsync();
            _context.PresentDetails.RemoveRange(present);

            var education = await _context.EducationDetails.Where(e => e.UserId == id).ToListAsync();
            _context.EducationDetails.RemoveRange(education);

            var experience = await _context.PreviousWorkExperiences.Where(e => e.UserId == id).ToListAsync();
            _context.PreviousWorkExperiences.RemoveRange(experience);

            var dsrSubmissions = await _context.DsrSubmissions.Where(d => d.UserId == id).ToListAsync();
            _context.DsrSubmissions.RemoveRange(dsrSubmissions);

            var reportings = await _context.EmployeeReportings.Where(e => e.EmployeeId == id || e.ManagerId == id).ToListAsync();
            _context.EmployeeReportings.RemoveRange(reportings);

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<UserType>> GetRolesAsync()
        {
            return await _context.UserTypes.ToListAsync();
        }
    }
}
