using EmployeeManagement.Api.Data;
using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Interfaces;
using EmployeeManagement.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Api.Services
{
    public class AuthService : IAuthService
    {
        private readonly AppDbContext _context;
        private readonly IJwtService _jwtService;

        public AuthService(AppDbContext context, IJwtService jwtService)
        {
            _context = context;
            _jwtService = jwtService;
        }

        public async Task<LoginResponse?> LoginAsync(LoginRequest request)
        {
            var auth = await _context.Auths
                .Include(a => a.User)
                .FirstOrDefaultAsync(a => a.Email == request.Email);

            if (auth == null || string.IsNullOrEmpty(auth.Password) || !BCrypt.Net.BCrypt.Verify(request.Password, auth.Password)) 
                return null;

            var jwtToken = _jwtService.GenerateToken(auth.Email ?? string.Empty, auth.UserId ?? 0, auth.UserTypeId ?? 0);

            var permissions = await _context.UserTypePermissionMappings
                .Include(m => m.Permission)
                .Where(m => m.UserTypeId == auth.UserTypeId)
                .Select(m => m.Permission!.Permission ?? string.Empty)
                .ToListAsync();

            return new LoginResponse 
            { 
                UserId = auth.UserId ?? 0, 
                FirstName = auth.User?.FirstName ?? string.Empty, 
                Role = auth.User?.Role ?? string.Empty, 
                Token = jwtToken,
                Permissions = permissions
            };
        }

        public async Task<Auth> RegisterAsync(Auth auth)
        {
            if (!string.IsNullOrEmpty(auth.Password))
            {
                auth.Password = BCrypt.Net.BCrypt.HashPassword(auth.Password);
            }
            _context.Auths.Add(auth);
            await _context.SaveChangesAsync();
            return auth;
        }
    }
}
