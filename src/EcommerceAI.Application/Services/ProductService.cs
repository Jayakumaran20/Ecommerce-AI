using AutoMapper;
using EcommerceAI.Application.DTOs.Product;
using EcommerceAI.Core.Entities;
using EcommerceAI.Core.Interfaces.Repositories;
using EcommerceAI.Core.Interfaces.Services;

namespace EcommerceAI.Application.Services;

public class ProductService
{
    private readonly IProductRepository _productRepository;
    private readonly ICategoryRepository _categoryRepository;
    private readonly ICacheService _cacheService;
    private readonly IAIService _aiService;
    private readonly IMapper _mapper;
    private const string ProductsCachePattern = "products:*";

    public ProductService(
        IProductRepository productRepository,
        ICategoryRepository categoryRepository,
        ICacheService cacheService,
        IAIService aiService,
        IMapper mapper)
    {
        _productRepository = productRepository;
        _categoryRepository = categoryRepository;
        _cacheService = cacheService;
        _aiService = aiService;
        _mapper = mapper;
    }

    public async Task<ProductListDto> GetProductsAsync(ProductQueryDto query)
    {
        var cacheKey = $"products:list:{query.Page}:{query.PageSize}:{query.SearchTerm}:{query.CategoryId}:{query.MinPrice}:{query.MaxPrice}:{query.SortBy}:{query.SortDescending}";
        var cached = await _cacheService.GetAsync<ProductListDto>(cacheKey);
        if (cached != null) return cached;

        var (products, totalCount) = await _productRepository.GetPagedProductsAsync(
            query.Page, query.PageSize, query.SearchTerm, query.CategoryId,
            query.MinPrice, query.MaxPrice, query.SortBy, query.SortDescending);

        var result = new ProductListDto
        {
            Products = _mapper.Map<IEnumerable<ProductDto>>(products),
            TotalCount = totalCount,
            Page = query.Page,
            PageSize = query.PageSize
        };

        await _cacheService.SetAsync(cacheKey, result, TimeSpan.FromMinutes(10));
        return result;
    }

    public async Task<ProductDto?> GetProductByIdAsync(int id)
    {
        var cacheKey = $"products:detail:{id}";
        var cached = await _cacheService.GetAsync<ProductDto>(cacheKey);
        if (cached != null) return cached;

        var product = await _productRepository.GetProductWithDetailsAsync(id);
        if (product == null) return null;

        var dto = _mapper.Map<ProductDto>(product);
        await _cacheService.SetAsync(cacheKey, dto, TimeSpan.FromMinutes(15));
        return dto;
    }

    public async Task<IEnumerable<ProductDto>> GetFeaturedProductsAsync(int count = 10)
    {
        var cacheKey = $"products:featured:{count}";
        var cached = await _cacheService.GetAsync<IEnumerable<ProductDto>>(cacheKey);
        if (cached != null) return cached;

        var products = await _productRepository.GetFeaturedProductsAsync(count);
        var dtos = _mapper.Map<IEnumerable<ProductDto>>(products);
        await _cacheService.SetAsync(cacheKey, dtos, TimeSpan.FromMinutes(20));
        return dtos;
    }

    public async Task<ProductDto> CreateProductAsync(CreateProductDto dto)
    {
        var category = await _categoryRepository.GetByIdAsync(dto.CategoryId)
            ?? throw new KeyNotFoundException($"Category {dto.CategoryId} not found.");

        var product = new Product
        {
            Name = dto.Name,
            Description = dto.Description,
            Price = dto.Price,
            DiscountedPrice = dto.DiscountedPrice,
            Stock = dto.Stock,
            CategoryId = dto.CategoryId,
            ImageUrl = dto.ImageUrl,
            Tags = dto.Tags,
            Brand = dto.Brand,
            SKU = dto.SKU,
            IsFeatured = dto.IsFeatured,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        if (dto.GenerateAIDescription)
            product.AIGeneratedDescription = await _aiService.GenerateProductDescriptionAsync(dto.Name, category.Name, dto.Description);

        await _productRepository.AddAsync(product);
        await _productRepository.SaveChangesAsync();

        var embeddingText = $"{product.Name} {product.Description} {category.Name} {product.Tags} {product.Brand}";
        _ = _aiService.GenerateAndStoreEmbeddingAsync(product.Id, embeddingText);

        await _cacheService.RemoveByPatternAsync(ProductsCachePattern);
        return _mapper.Map<ProductDto>(await _productRepository.GetProductWithDetailsAsync(product.Id));
    }

    public async Task<ProductDto> UpdateProductAsync(int id, UpdateProductDto dto)
    {
        var product = await _productRepository.GetProductWithDetailsAsync(id)
            ?? throw new KeyNotFoundException($"Product {id} not found.");

        if (dto.Name != null) product.Name = dto.Name;
        if (dto.Description != null) product.Description = dto.Description;
        if (dto.Price.HasValue) product.Price = dto.Price.Value;
        if (dto.DiscountedPrice.HasValue) product.DiscountedPrice = dto.DiscountedPrice;
        if (dto.Stock.HasValue) product.Stock = dto.Stock.Value;
        if (dto.CategoryId.HasValue) product.CategoryId = dto.CategoryId.Value;
        if (dto.ImageUrl != null) product.ImageUrl = dto.ImageUrl;
        if (dto.Tags != null) product.Tags = dto.Tags;
        if (dto.Brand != null) product.Brand = dto.Brand;
        if (dto.SKU != null) product.SKU = dto.SKU;
        if (dto.IsFeatured.HasValue) product.IsFeatured = dto.IsFeatured.Value;
        if (dto.IsActive.HasValue) product.IsActive = dto.IsActive.Value;
        product.UpdatedAt = DateTime.UtcNow;

        if (dto.RegenerateAIDescription)
        {
            var categoryName = product.Category?.Name ?? "General";
            product.AIGeneratedDescription = await _aiService.GenerateProductDescriptionAsync(
                product.Name, categoryName, product.Description);
        }

        _productRepository.Update(product);
        await _productRepository.SaveChangesAsync();

        await _cacheService.RemoveAsync($"products:detail:{id}");
        await _cacheService.RemoveByPatternAsync(ProductsCachePattern);

        return _mapper.Map<ProductDto>(await _productRepository.GetProductWithDetailsAsync(id));
    }

    public async Task<bool> DeleteProductAsync(int id)
    {
        var product = await _productRepository.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"Product {id} not found.");

        product.IsActive = false;
        product.UpdatedAt = DateTime.UtcNow;
        _productRepository.Update(product);
        await _productRepository.SaveChangesAsync();

        await _cacheService.RemoveAsync($"products:detail:{id}");
        await _cacheService.RemoveByPatternAsync(ProductsCachePattern);
        return true;
    }
}
