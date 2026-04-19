using EcommerceAI.Core.Entities;

namespace EcommerceAI.Core.Interfaces.Services;

public interface IAuthService
{
    Task<(string AccessToken, string RefreshToken, User User)> LoginAsync(string email, string password);
    Task<User> RegisterAsync(string firstName, string lastName, string email, string password, string? phone = null);
    Task<(string AccessToken, string RefreshToken)> RefreshTokenAsync(string refreshToken);
    Task RevokeTokenAsync(int userId);
    Task<bool> ChangePasswordAsync(int userId, string currentPassword, string newPassword);
}
