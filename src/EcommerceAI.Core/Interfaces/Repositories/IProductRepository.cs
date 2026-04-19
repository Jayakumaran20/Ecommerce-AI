using EcommerceAI.Core.Entities;

namespace EcommerceAI.Core.Interfaces.Repositories;

public interface IProductRepository : IRepository<Product>
{
    Task<Product?> GetProductWithDetailsAsync(int id);
    Task<(IEnumerable<Product> Products, int TotalCount)> GetPagedProductsAsync(
        int page, int pageSize, string? searchTerm = null,
        int? categoryId = null, decimal? minPrice = null, decimal? maxPrice = null,
        string? sortBy = null, bool sortDescending = false);
    Task<IEnumerable<Product>> GetFeaturedProductsAsync(int count = 10);
    Task<IEnumerable<Product>> GetProductsByCategoryAsync(int categoryId);
    Task<IEnumerable<Product>> GetProductsByIdsAsync(IEnumerable<int> ids);
    Task<IEnumerable<Product>> GetAllProductsWithEmbeddingsAsync();
}
