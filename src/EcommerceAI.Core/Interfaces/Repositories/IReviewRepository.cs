using EcommerceAI.Core.Entities;

namespace EcommerceAI.Core.Interfaces.Repositories;

public interface IReviewRepository : IRepository<Review>
{
    Task<IEnumerable<Review>> GetReviewsByProductIdAsync(int productId);
    Task<Review?> GetUserReviewForProductAsync(int userId, int productId);
    Task<double> GetAverageRatingForProductAsync(int productId);
}
