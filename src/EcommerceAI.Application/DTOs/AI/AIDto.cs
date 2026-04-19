using System.ComponentModel.DataAnnotations;

namespace EcommerceAI.Application.DTOs.AI;

public class ChatRequestDto
{
    [Required] public string Message { get; set; } = string.Empty;
    public string? SessionId { get; set; }
}

public class ChatResponseDto
{
    public string Response { get; set; } = string.Empty;
    public string SessionId { get; set; } = string.Empty;
    public List<ProductSuggestionDto> ProductSuggestions { get; set; } = new();
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}

public class ProductSuggestionDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public string? ImageUrl { get; set; }
    public double AverageRating { get; set; }
}

public class RecommendationResponseDto
{
    public List<ProductSuggestionDto> Recommendations { get; set; } = new();
    public string RecommendationReason { get; set; } = string.Empty;
}

public class GenerateDescriptionDto
{
    [Required] public string ProductName { get; set; } = string.Empty;
    [Required] public string Category { get; set; } = string.Empty;
    public string? ExistingDescription { get; set; }
}

public class SemanticSearchDto
{
    [Required] public string Query { get; set; } = string.Empty;
    public int TopK { get; set; } = 10;
}

public class PriceSuggestionDto
{
    [Required] public string ProductName { get; set; } = string.Empty;
    [Required] public string Category { get; set; } = string.Empty;
    [Required] public decimal CurrentPrice { get; set; }
}

public class PriceSuggestionResponseDto
{
    public decimal SuggestedPrice { get; set; }
    public string Reasoning { get; set; } = string.Empty;
    public decimal MinPrice { get; set; }
    public decimal MaxPrice { get; set; }
}
