using EcommerceAI.Core.Entities;
using EcommerceAI.Core.Interfaces.Repositories;
using EcommerceAI.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace EcommerceAI.Infrastructure.Repositories;

public class ProductRepository : BaseRepository<Product>, IProductRepository
{
    public ProductRepository(AppDbContext context) : base(context) { }

    public async Task<Product?> GetProductWithDetailsAsync(int id)
        => await _dbSet
            .Include(p => p.Category)
            .Include(p => p.Reviews).ThenInclude(r => r.User)
            .Include(p => p.Embedding)
            .FirstOrDefaultAsync(p => p.Id == id);

    public async Task<(IEnumerable<Product> Products, int TotalCount)> GetPagedProductsAsync(
        int page, int pageSize, string? searchTerm = null,
        int? categoryId = null, decimal? minPrice = null, decimal? maxPrice = null,
        string? sortBy = null, bool sortDescending = false)
    {
        var query = _dbSet.AsNoTracking().Include(p => p.Category).Where(p => p.IsActive);

        if (!string.IsNullOrWhiteSpace(searchTerm))
            query = query.Where(p => p.Name.Contains(searchTerm) ||
                                     p.Description.Contains(searchTerm) ||
                                     (p.Tags != null && p.Tags.Contains(searchTerm)) ||
                                     (p.Brand != null && p.Brand.Contains(searchTerm)));

        if (categoryId.HasValue)
            query = query.Where(p => p.CategoryId == categoryId.Value);

        if (minPrice.HasValue)
            query = query.Where(p => p.Price >= minPrice.Value);

        if (maxPrice.HasValue)
            query = query.Where(p => p.Price <= maxPrice.Value);

        var totalCount = await query.CountAsync();

        query = sortBy?.ToLower() switch
        {
            "price" => sortDescending ? query.OrderByDescending(p => p.Price) : query.OrderBy(p => p.Price),
            "name" => sortDescending ? query.OrderByDescending(p => p.Name) : query.OrderBy(p => p.Name),
            "rating" => sortDescending ? query.OrderByDescending(p => p.AverageRating) : query.OrderBy(p => p.AverageRating),
            "date" => sortDescending ? query.OrderByDescending(p => p.CreatedAt) : query.OrderBy(p => p.CreatedAt),
            _ => query.OrderByDescending(p => p.IsFeatured).ThenByDescending(p => p.CreatedAt)
        };

        var products = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();
        return (products, totalCount);
    }

    public async Task<IEnumerable<Product>> GetFeaturedProductsAsync(int count = 10)
        => await _dbSet.AsNoTracking()
            .Include(p => p.Category)
            .Where(p => p.IsActive && p.IsFeatured)
            .OrderByDescending(p => p.AverageRating)
            .Take(count).ToListAsync();

    public async Task<IEnumerable<Product>> GetProductsByCategoryAsync(int categoryId)
        => await _dbSet.AsNoTracking()
            .Include(p => p.Category)
            .Where(p => p.CategoryId == categoryId && p.IsActive)
            .OrderByDescending(p => p.CreatedAt).ToListAsync();

    public async Task<IEnumerable<Product>> GetProductsByIdsAsync(IEnumerable<int> ids)
        => await _dbSet.AsNoTracking()
            .Include(p => p.Category)
            .Where(p => ids.Contains(p.Id) && p.IsActive).ToListAsync();

    public async Task<IEnumerable<Product>> GetAllProductsWithEmbeddingsAsync()
        => await _dbSet.AsNoTracking()
            .Include(p => p.Embedding).Where(p => p.IsActive).ToListAsync();
}
