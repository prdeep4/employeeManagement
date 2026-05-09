namespace EmployeeManagement.Api.DTOs
{
    public class PermissionResponse
    {
        public string? ControllerName { get; set; }
        public string? ActionName { get; set; }
        public string? Permission { get; set; }
    }
}
