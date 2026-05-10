using EmployeeManagement.Api.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

// Setup CORS
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins("http://localhost:5173", "http://127.0.0.1:5173")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// Setup DbContext
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(connectionString));

// Setup Authentication
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"] ?? string.Empty)),
            ValidateIssuer = false, // Setting false as per typical local setup, can be enabled
            ValidateAudience = false
        };
    });

// Register Services
builder.Services.AddScoped<EmployeeManagement.Api.Interfaces.IUserService, EmployeeManagement.Api.Services.UserService>();
builder.Services.AddScoped<EmployeeManagement.Api.Interfaces.IAuthService, EmployeeManagement.Api.Services.AuthService>();
builder.Services.AddScoped<EmployeeManagement.Api.Interfaces.IJwtService, EmployeeManagement.Api.Services.JwtService>();
builder.Services.AddScoped<EmployeeManagement.Api.Interfaces.ICredentialProvisionService, EmployeeManagement.Api.Services.CredentialProvisionService>();
builder.Services.AddScoped<EmployeeManagement.Api.Interfaces.IProfileService, EmployeeManagement.Api.Services.ProfileService>();
builder.Services.AddScoped<EmployeeManagement.Api.Interfaces.IConfigurationService, EmployeeManagement.Api.Services.ConfigurationService>();
builder.Services.AddScoped<EmployeeManagement.Api.Interfaces.IDashboardService, EmployeeManagement.Api.Services.DashboardService>();
builder.Services.AddSingleton<EmployeeManagement.Api.Interfaces.IExceptionFileLogService, EmployeeManagement.Api.Services.ExceptionFileLogService>();
builder.Services.AddScoped<EmployeeManagement.Api.Interfaces.IDsrService, EmployeeManagement.Api.Services.DsrService>();
builder.Services.AddScoped<EmployeeManagement.Api.Interfaces.IHolidayService, EmployeeManagement.Api.Services.HolidayService>();
builder.Services.AddScoped<EmployeeManagement.Api.Interfaces.ILeaveService, EmployeeManagement.Api.Services.LeaveService>();

builder.Services.AddControllers(options =>
{
    // Global Authorization Filter
    var policy = new Microsoft.AspNetCore.Authorization.AuthorizationPolicyBuilder()
                     .RequireAuthenticatedUser()
                     .Build();
    options.Filters.Add(new Microsoft.AspNetCore.Mvc.Authorization.AuthorizeFilter(policy));
}).AddJsonOptions(options =>
{
    options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
});
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Custom Exception Middleware
app.UseMiddleware<EmployeeManagement.Api.Middlewares.ExceptionMiddleware>();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseCors();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
