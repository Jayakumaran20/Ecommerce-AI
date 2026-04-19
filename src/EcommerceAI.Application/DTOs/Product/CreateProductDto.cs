using System.ComponentModel.DataAnnotations;

namespace EcommerceAI.Application.DTOs.Product;

public class CreateProductDto
{
    [Required] public string Name { get; set; } = string.Empty;
    [Required] public string Description { get; set; } = string.Empty;
    [Required, Range(0.01, double.MaxValue)] public decimal Price { get; set; }
    public decimal? DiscountedPrice { get; set; }
    [Required, Range(0, int.MaxValue)] public int Stock { get; set; }
    [Required] public int CategoryId { get; set; }
    public string? ImageUrl { get; set; }
    public string? Tags { get; set; }
    public string? Brand { get; set; }
    public string? SKU { get; set; }
    public bool IsFeatured { get; set; } = false;
    public bool GenerateAIDescription { get; set; } = false;
}

public class UpdateProductDto
{
    public string? Name { get; set; }
    public string? Description { get; set; }
    [Range(0.01, double.MaxValue)] public decimal? Price { get; set; }
    public decimal? DiscountedPrice { get; set; }
    [Range(0, int.MaxValue)] public int? Stock { get; set; }
    public int? CategoryId { get; set; }
    public string? ImageUrl { get; set; }
    public string? Tags { get; set; }
    public string? Brand { get; set; }
    public string? SKU { get; set; }
    public bool? IsFeatured { get; set; }
    public bool? IsActive { get; set; }
    public bool RegenerateAIDescription { get; set; } = false;
}

public class ProductQueryDto
{
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 12;
    public string? SearchTerm { get; set; }
    public int? CategoryId { get; set; }
    public decimal? MinPrice { get; set; }
    public decimal? MaxPrice { get; set; }
    public string? SortBy { get; set; }
    public bool SortDescending { get; set; } = false;
}
