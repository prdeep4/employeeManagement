using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Interfaces;
using System.Net;
using System.Text.Json;

namespace EmployeeManagement.Api.Middlewares
{
    public class ExceptionMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<ExceptionMiddleware> _logger;

        public ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context, IExceptionFileLogService logService)
        {
            try
            {
                await _next(context);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An unhandled exception occurred.");
                logService.LogException(ex);
                await HandleExceptionAsync(context, ex);
            }
        }

        private static Task HandleExceptionAsync(HttpContext context, Exception exception)
        {
            context.Response.ContentType = "application/json";
            context.Response.StatusCode = (int)HttpStatusCode.InternalServerError;

            var response = new ErrorResponse
            {
                StatusCode = context.Response.StatusCode,
                Message = "Internal Server Error from the custom middleware.",
                Details = FormatExceptionDetails(exception)
            };

            var options = new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };
            var json = JsonSerializer.Serialize(response, options);

            return context.Response.WriteAsync(json);
        }

        private static string FormatExceptionDetails(Exception exception)
        {
            var parts = new List<string>();
            for (var ex = exception; ex != null; ex = ex.InnerException)
            {
                if (string.IsNullOrWhiteSpace(ex.Message))
                    continue;
                parts.Add(ex.Message);
            }

            return parts.Count > 0 ? string.Join(" | ", parts) : exception.ToString();
        }
    }
}
