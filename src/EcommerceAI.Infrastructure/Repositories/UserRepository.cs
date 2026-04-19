using EcommerceAI.Core.Entities;
using EcommerceAI.Core.Interfaces.Repositories;
using EcommerceAI.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace EcommerceAI.Infrastructure.Repositories;

public class UserRepository : BaseRepository<User>, IUserRepository
{
    public UserRepository(AppDbContext context) : base(context) { }

    public async Task<User?> GetByEmailAsync(string email)
        => await _dbSet.FirstOrDefaultAsync(u => u.Email.ToLower() == email.ToLower());

    public async Task<User?> GetByRefreshTokenAsync(string refreshToken)
        => await _dbSet.FirstOrDefaultAsync(u => u.RefreshToken == refreshToken && u.RefreshTokenExpiry > DateTime.UtcNow);

    public async Task<IEnumerable<User>> GetAllUsersWithDetailsAsync()
        => await _dbSet.Include(u => u.Orders).ToListAsync();
}
