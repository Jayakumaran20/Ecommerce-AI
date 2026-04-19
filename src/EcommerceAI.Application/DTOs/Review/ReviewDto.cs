using System.ComponentModel.DataAnnotations;

namespace EcommerceAI.Application.DTOs.Review;

public class ReviewDto
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string UserName { get; set; } = string.Empty;
    public int ProductId { get; set; }
    public int Rating { get; set; }
    public string Comment { get; set; } = string.Empty;
    public double? SentimentScore { get; set; }
    public string? SentimentLabel { get; set; }
    public bool IsVerifiedPurchase { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateReviewDto
{
    [Required] public int ProductId { get; set; }
    [Required, Range(1, 5)] public int Rating { get; set; }
    [Required, MinLength(10)] public string Comment { get; set; } = string.Empty;
}
