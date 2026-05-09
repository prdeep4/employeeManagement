using EmployeeManagement.Api.Interfaces;
using System.Text;

namespace EmployeeManagement.Api.Services
{
    public class ExceptionFileLogService : IExceptionFileLogService
    {
        private readonly string _logDirectory = "logs";
        private readonly string _logFile = "application-exceptions.txt";

        public ExceptionFileLogService()
        {
            if (!Directory.Exists(_logDirectory))
            {
                Directory.CreateDirectory(_logDirectory);
            }
        }

        public void LogException(Exception ex)
        {
            var path = Path.Combine(_logDirectory, _logFile);
            var sb = new StringBuilder();
            sb.AppendLine("--------------------------------------------------");
            sb.AppendLine($"Date: {DateTime.UtcNow}");
            sb.AppendLine($"Message: {ex.Message}");
            sb.AppendLine($"StackTrace: {ex.StackTrace}");
            sb.AppendLine("--------------------------------------------------");

            File.AppendAllText(path, sb.ToString());
        }
    }
}
