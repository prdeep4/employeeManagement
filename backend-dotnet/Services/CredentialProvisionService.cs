using EmployeeManagement.Api.Data;
using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Interfaces;
using EmployeeManagement.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Api.Services
{
    public class CredentialProvisionService : ICredentialProvisionService
    {
        private readonly AppDbContext _context;

        public CredentialProvisionService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<bool> ProvisionCredentialsAsync(CredentialProvisionRequest request)
        {
            var user = await _context.Users.FindAsync(request.UserId);
            if (user == null) return false;

            string hashedPassword = BCrypt.Net.BCrypt.HashPassword(request.Password);

            var existingAuth = await _context.Auths.FirstOrDefaultAsync(a => a.UserId == request.UserId);
            if (existingAuth != null)
            {
                existingAuth.Email = user.EmailId;
                existingAuth.Password = hashedPassword;
                existingAuth.UserTypeId = user.UserTypeId;
            }
            else
            {
                var auth = new Auth
                {
                    UserId = user.Id,
                    Email = user.EmailId,
                    Password = hashedPassword,
                    UserTypeId = user.UserTypeId
                };
                _context.Auths.Add(auth);
            }

            await _context.SaveChangesAsync();
            return true;
        }
    }
}
