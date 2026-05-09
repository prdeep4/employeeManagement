using EmployeeManagement.Api.DTOs;

namespace EmployeeManagement.Api.Interfaces
{
    public interface ICredentialProvisionService
    {
        Task<bool> ProvisionCredentialsAsync(CredentialProvisionRequest request);
    }
}
