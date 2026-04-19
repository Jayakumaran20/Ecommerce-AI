using EcommerceAI.Core.Entities;
using EcommerceAI.Core.Interfaces.Repositories;
using EcommerceAI.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace EcommerceAI.Infrastructure.Repositories;

public class ReviewRepository : BaseRepository<Review>, IReviewRepository
{
    public ReviewRepository(AppDbContext context) : base(context) { }

    public async Task<IEnumerable<Review>> GetReviewsByProductIdAsync(int productId)
        => await _dbSet.AsNoTracking()
            .Include(r => r.User)
            .Where(r => r.ProductId == productId)
            .OrderByDescending(r => r.CreatedAt)
            .Take(50)
            .ToListAsync();

    public async Task<Review?> GetUserReviewForProductAsync(int userId, int productId)
        => await _dbSet.FirstOrDefaultAsync(r => r.UserId == userId && r.ProductId == productId);

    public async Task<double> GetAverageRatingForProductAsync(int productId)
        => await _dbSet.Where(r => r.ProductId == productId)
            .AverageAsync(r => (double?)r.Rating) ?? 0;
}
