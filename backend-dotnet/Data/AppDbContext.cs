using EmployeeManagement.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Api.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<User> Users { get; set; }
        public DbSet<UserType> UserTypes { get; set; }
        public DbSet<Auth> Auths { get; set; }
        public DbSet<Department> Departments { get; set; }
        public DbSet<Designation> Designations { get; set; }
        public DbSet<Project> Projects { get; set; }
        public DbSet<DsrSubmission> DsrSubmissions { get; set; }
        public DbSet<DsrTask> DsrTasks { get; set; }
        public DbSet<EmployeeReporting> EmployeeReportings { get; set; }
        public DbSet<PersonalDetail> PersonalDetails { get; set; }
        public DbSet<PresentDetail> PresentDetails { get; set; }
        public DbSet<EducationDetail> EducationDetails { get; set; }
        public DbSet<PreviousWorkExperience> PreviousWorkExperiences { get; set; }
        public DbSet<SystemPermission> SystemPermissions { get; set; }
        public DbSet<UserTypePermissionMapping> UserTypePermissionMappings { get; set; }
        public DbSet<HolidayCalendar> HolidayCalendars { get; set; }
        public DbSet<HolidayCalendarDay> HolidayCalendarDays { get; set; }
        public DbSet<Shift> Shifts { get; set; }
        public DbSet<LeaveType> LeaveTypes { get; set; }
        public DbSet<EmployeeLeaveBalance> EmployeeLeaveBalances { get; set; }
        public DbSet<LeaveRequest> LeaveRequests { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<LeaveRequest>()
                .Property(x => x.CreatedAt)
                .HasDefaultValueSql("GETDATE()");
            
            // Any specific fluent API configurations can go here
        }
    }
}
